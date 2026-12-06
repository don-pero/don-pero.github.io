#!/usr/bin/env bash
# Verifica rapida del sito: riferimenti locali mancanti (src/href/data-bg/url())
# nelle pagine HTML della root e nei CSS del progetto, più il conteggio dei link segnaposto href="#".
# Uso: bash .claude/scripts/check-site.sh  → stampa solo i problemi, oppure "OK".
cd "$(dirname "$0")/../.." || exit 1

refs() {
  # HTML senza commenti <!-- ... --> (contenuti disattivati ed esempi non contano)
  for f in ./*.html; do
    perl -0pe 's/<!--.*?-->//gs' "$f" \
      | grep -oE '(src|href|poster|data-bg|data-background)="[^"]+"|url\(['\''"]?[^)'\''"]+' \
      | sed -E "s/^[a-z-]+=\"(.*)\"$/\1/; s/^url\(['\"]?//; s#^#$f:#"
  done
  # url() nei CSS del progetto (relativi alla cartella del file CSS)
  for c in assets/css/styles.css assets/fonts/fonts.css assets/icon/icomoon/style.css; do
    [ -f "$c" ] && grep -HoE "url\(['\"]?[^)'\"]+" "$c" | sed -E "s/^([^:]+):url\(['\"]?/\1:/"
  done
}

missing=0
while IFS= read -r line; do
  file=${line%%:*}
  ref=${line#*:}
  ref=${ref%%[?#]*}
  [ -z "$ref" ] && continue
  case $ref in /*) ref=${ref#/}; [ -z "$ref" ] && continue;; esac
  if [ -e "$(dirname "$file")/$ref" ] || [ -e "$ref" ]; then continue; fi
  echo "MANCANTE: $ref  (in ${file#./})"
  missing=1
done < <(refs | grep -vE ':(https?:|mailto:|tel:|#|javascript:|data:|//)|\$\(|:[[:space:]]|:[^a-zA-Z0-9./_-]' | sort -u)

[ "$missing" -eq 0 ] && echo "OK: nessun riferimento locale mancante"

# Link segnaposto ancora da sostituire
segnaposto=$(grep -c 'href="#"' ./*.html | grep -v ':0$' | sed 's#^\./##' | tr '\n' ' ')
[ -n "$segnaposto" ] && echo "INFO: link segnaposto href=\"#\" → $segnaposto"

# Residui del template demo
demo=$(grep -l -iE 'davies@gmail\.com|Personal Portfolio HTML Template' ./*.html 2>/dev/null | sed 's#^\./##' | tr '\n' ' ')
[ -n "$demo" ] && echo "INFO: testi demo del template ancora presenti in → $demo"

# Validazione elenco video (assets/js/videos-data.js): sintassi, titolo, link YouTube
if [ -f assets/js/videos-data.js ] && command -v node >/dev/null 2>&1; then
  node -e '
const fs=require("fs"),vm=require("vm");
const {extractYouTubeId}=require("./assets/js/videos.js");
const ctx={};vm.createContext(ctx);
try{vm.runInContext(fs.readFileSync("assets/js/videos-data.js","utf8")+";this.V=VIDEO;",ctx);}catch(e){console.log("ERRORE videos-data.js: "+e.message);process.exit(0);}
let bad=0;
(ctx.V||[]).forEach((v,i)=>{
  if(!v.titolo){console.log("VIDEO #"+(i+1)+": titolo mancante");bad=1;}
  if(v.youtube&&!extractYouTubeId(v.youtube)){console.log("VIDEO #"+(i+1)+" ("+v.titolo+"): link YouTube non valido");bad=1;}
  if(v.tipo&&!["Videoclip","Live","Studio session"].includes(v.tipo)){console.log("VIDEO #"+(i+1)+": tipo non valido ("+v.tipo+")");bad=1;}
});
if(!bad)console.log("OK: videos-data.js valido ("+(ctx.V||[]).length+" video)");
'
fi
exit 0
