#!/usr/bin/env bash
# Compila assets/scss/app.scss → assets/css/styles.css (file GENERATO: non modificarlo a mano).
# Richiede Dart Sass (`brew install sass/sass/sass` oppure `npm i -g sass`).
# Uso: bash .claude/scripts/build-css.sh        (compila una volta)
#      bash .claude/scripts/build-css.sh --watch (ricompila a ogni modifica)
set -euo pipefail
cd "$(dirname "$0")/../.."

if ! command -v sass >/dev/null 2>&1; then
  echo "ERRORE: 'sass' non installato. Installa con: brew install sass/sass/sass  (oppure npm i -g sass)" >&2
  exit 1
fi

sass assets/scss/app.scss assets/css/styles.css "$@"
[ "${1:-}" = "--watch" ] || echo "Creato assets/css/styles.css ($(wc -l < assets/css/styles.css | tr -d ' ') righe)"
[ "${1:-}" = "--watch" ] || bash .claude/scripts/version-assets.sh
