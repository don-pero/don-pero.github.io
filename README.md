# DONPERØ – sito ufficiale

Sito statico (HTML/CSS/JS, nessun build per le pagine) pubblicato su **GitHub Pages**.

## Pubblicazione
- Ogni push sul branch `main` avvia il workflow `.github/workflows/pages.yml`, che pubblica solo
  le pagine `*.html` e la cartella `assets/` (senza sorgenti SCSS, `.claude/`, `CLAUDE.md`).
- Impostazione una tantum su GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
- Il sito è online dopo ~1 minuto; l'avanzamento si vede nella scheda **Actions**.

## Lavorare in locale
- Anteprima: `python3 -m http.server 8000` dalla cartella del progetto → http://localhost:8000
- Stile: modificare i file in `assets/scss/`, poi `bash .claude/scripts/build-css.sh`
  (richiede Dart Sass: `npm i -g sass`). `assets/css/styles.css` è generato.
- Controllo link e file mancanti: `bash .claude/scripts/check-site.sh`
- Video della pagina Video: `assets/js/videos-data.js` (istruzioni in testa al file).
