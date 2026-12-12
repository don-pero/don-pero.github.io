#!/usr/bin/env bash
# Sincronizza i blocchi condivisi (header, menu mobile, footer) da partials/ nelle pagine HTML della root.
# Il contenuto tra <!-- PARTIAL:nome --> e <!-- /PARTIAL:nome --> è GENERATO: non modificarlo a mano.
# Uso: bash .claude/scripts/build-partials.sh           → riscrive le pagine
#      bash .claude/scripts/build-partials.sh --check   → non scrive; esce con codice 1 se qualche pagina è fuori sincrono
#
# Token nei partial:
#   {{root}}           prefisso dei percorsi ("" o "/" in 404.html)
#   {{header_class}}   classi extra sull'header (" m-0" in 404.html)
#   {{active:X}}       " active" se la pagina corrente è X (home|video|bio|press|galleria)
#   {{current:X}}      ' aria-current="page"' se la pagina corrente è X
#   {{dismiss:X}}      ' data-bs-dismiss="offcanvas"' se la pagina corrente è X (nel menu mobile chiude il menu invece di ricaricare)
#   {{! ... }}         commento solo-sorgente, non finisce nelle pagine
# Pagina nuova: aggiungerla a PAGES qui sotto e mettere i marcatori nell'HTML.
cd "$(dirname "$0")/../.." || exit 1
exec python3 -I - "$@" <<'PY'
import re, sys

# Configurazione per pagina: root = prefisso percorsi, current = voce di menu attiva (None = nessuna), header_class = classi extra
PAGES = {
    "index.html": {"root": "",  "current": "home",  "header_class": ""},
    "video.html": {"root": "",  "current": "video", "header_class": ""},
    "bio.html":   {"root": "",  "current": "bio",   "header_class": ""},
    "press.html": {"root": "",  "current": "press", "header_class": ""},
    "galleria.html": {"root": "", "current": "galleria", "header_class": " m-0"},
    "404.html":   {"root": "/", "current": None,    "header_class": " m-0"},
}
PARTIALS = ["header", "mobile-menu", "footer"]
ITEMS = ("home", "video", "bio", "press", "galleria")
check = "--check" in sys.argv[1:]

def render(src, cfg):
    src = re.sub(r"\{\{!.*?\}\}\n?", "", src, flags=re.S)
    cur = cfg["current"]
    def sub(m):
        t = m.group(1)
        if t == "root": return cfg["root"]
        if t == "header_class": return cfg["header_class"]
        kind, _, item = t.partition(":")
        if item not in ITEMS: raise SystemExit("token sconosciuto: {{%s}}" % t)
        on = item == cur
        if kind == "active": return " active" if on else ""
        if kind == "current": return ' aria-current="page"' if on else ""
        if kind == "dismiss": return ' data-bs-dismiss="offcanvas"' if on else ""
        raise SystemExit("token sconosciuto: {{%s}}" % t)
    out = re.sub(r"\{\{([^}]+)\}\}", sub, src)
    return out if out.endswith("\n") else out + "\n"

sources = {p: open("partials/%s.html" % p, encoding="utf-8").read() for p in PARTIALS}
bad = []
for page, cfg in PAGES.items():
    html = open(page, encoding="utf-8").read()
    new = html
    for p in PARTIALS:
        pat = re.compile(r"(^[ \t]*<!-- PARTIAL:%s -->\n)(.*?)(^[ \t]*<!-- /PARTIAL:%s -->)" % (re.escape(p), re.escape(p)), re.S | re.M)
        if not pat.search(new):
            print("ERRORE: marcatori PARTIAL:%s mancanti in %s" % (p, page)); sys.exit(2)
        body = render(sources[p], cfg)
        new = pat.sub(lambda m: m.group(1) + body + m.group(3), new, count=1)
    if new != html:
        bad.append(page)
        if not check:
            open(page, "w", encoding="utf-8").write(new)
if check:
    if bad:
        print("FUORI SINCRONO (blocchi condivisi modificati a mano): " + ", ".join(bad))
        sys.exit(1)
    print("OK: blocchi condivisi sincronizzati")
else:
    print("Aggiornate: " + (", ".join(bad) if bad else "nessuna (già sincronizzate)"))
PY
