#!/usr/bin/env bash
# Aggiunge ai link di CSS/JS propri un codice di versione (?v=hash del file) in tutte le pagine,
# così il browser scarica sempre il file aggiornato dopo una pubblicazione (GitHub Pages lo tiene in cache 10 min).
# Uso: bash .claude/scripts/version-assets.sh          (aggiorna le pagine)
#      bash .claude/scripts/version-assets.sh --check  (segnala versioni non aggiornate, non scrive)
# Lanciato in automatico da build-css.sh; check-site.sh lo usa con --check.
cd "$(dirname "$0")/../.." || exit 1
exec python3 -I - "$@" <<'PY'
import glob, hashlib, re, sys
ASSETS = ["assets/css/styles.css", "assets/fonts/fonts.css", "assets/js/gsapAnimation.js", "assets/js/main.js",
          "assets/js/press.js", "assets/js/galleria.js", "assets/js/galleria-data.js", "assets/js/videos.js", "assets/js/videos-data.js", "assets/js/interviste.js", "assets/js/interviste-data.js", "assets/js/disco.js", "assets/js/menu.js", "assets/js/archivio-home.js"]
check = "--check" in sys.argv[1:]
ver = {a: hashlib.md5(open(a, "rb").read()).hexdigest()[:8] for a in ASSETS}
bad = []
for page in sorted(glob.glob("*.html")):
    html = open(page, encoding="utf-8").read()
    new = html
    for a, v in ver.items():
        # href="assets/..." oppure "/assets/..." (404.html), con o senza ?v= precedente
        new = re.sub(r'((?:src|href)="/?%s)(\?v=[0-9a-f]+)?"' % re.escape(a), r'\1?v=%s"' % v, new)
    if new != html:
        if check: bad.append(page)
        else:
            open(page, "w", encoding="utf-8").write(new); print("Versioni aggiornate:", page)
if check:
    if bad: print("ATTENZIONE: versioni di CSS/JS non aggiornate in " + ", ".join(bad) + " → bash .claude/scripts/version-assets.sh"); sys.exit(1)
    print("OK: versioni di CSS/JS aggiornate")
PY
