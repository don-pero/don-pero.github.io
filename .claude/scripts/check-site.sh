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

# Validazione elenco video (assets/js/videos-data.js): sintassi, titolo, link YouTube/Instagram
if [ -f assets/js/videos-data.js ] && command -v node >/dev/null 2>&1; then
  node -e '
const fs=require("fs"),vm=require("vm");
const {parseVideoLink}=require("./assets/js/videos.js");
const ctx={};vm.createContext(ctx);
try{vm.runInContext(fs.readFileSync("assets/js/videos-data.js","utf8")+";this.V=VIDEO;",ctx);}catch(e){console.log("ERRORE videos-data.js: "+e.message);process.exit(0);}
let bad=0;
(ctx.V||[]).forEach((v,i)=>{
  if(!v.titolo){console.log("VIDEO #"+(i+1)+": titolo mancante");bad=1;}
  const L=v.link||v.youtube;if(L&&!parseVideoLink(L)){console.log("VIDEO #"+(i+1)+" ("+v.titolo+"): link non valido (YouTube o Instagram)");bad=1;}
  var FILTRI=(require("fs").readFileSync("video.html","utf8").match(/data-filter="([^"]+)"/g)||[]).map(function(x){return x.slice(13,-1);}); if(v.tipo&&FILTRI.indexOf(v.tipo)<0){console.log("VIDEO #"+(i+1)+": tipo \""+v.tipo+"\" senza pulsante filtro in video.html");bad=1;}
  const P=L&&parseVideoLink(L);if(P&&P.source==="file"&&!fs.existsSync(P.src)){console.log("VIDEO #"+(i+1)+" ("+v.titolo+"): file non trovato ("+P.src+")");bad=1;}
  if(v.scaletta&&(!Array.isArray(v.scaletta)||v.scaletta.some(function(t){return !t||!t.brano;}))){console.log("VIDEO #"+(i+1)+" ("+v.titolo+"): scaletta non valida (serve un elenco di { artista, brano })");bad=1;}
  if(v.copertina&&!fs.existsSync(v.copertina)){console.log("VIDEO #"+(i+1)+" ("+v.titolo+"): copertina non trovata ("+v.copertina+")");bad=1;}
});
if(!bad)console.log("OK: videos-data.js valido ("+(ctx.V||[]).length+" video)");
'
fi
# Blocchi condivisi (header, menu mobile, footer) allineati a partials/
bash "$(dirname "$0")/build-partials.sh" --check || echo "ATTENZIONE: blocchi condivisi modificati a mano: modifica partials/ e lancia build-partials.sh"

# Codici di versione di CSS/JS (?v=) allineati ai file
bash "$(dirname "$0")/version-assets.sh" --check || true

exit 0

