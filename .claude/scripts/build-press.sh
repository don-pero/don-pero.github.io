#!/usr/bin/env bash
# Rigenera lo ZIP "scarica tutto" del press kit da assets/press/ (escluso lo zip stesso e logo/rider zip separati)
# e aggiorna la dimensione nel pulsante di press.html (<span class="press-zip-size">).
# Uso: bash .claude/scripts/build-press.sh
cd "$(dirname "$0")/../.." || exit 1
OUT=assets/press/DONPERO-press-kit.zip
rm -f "$OUT"
files=()
for f in assets/press/*; do
  case "$f" in "$OUT"|assets/press/DONPERO-logo.zip) continue;; esac
  [ -f "$f" ] && files+=("$f")
done
[ ${#files[@]} -eq 0 ] && { echo "Nessun file in assets/press/"; exit 1; }
zip -X -j -q "$OUT" "${files[@]}" || exit 1
bytes=$(wc -c < "$OUT" | tr -d ' ')
size=$(awk -v b="$bytes" 'BEGIN{ if (b>=1048576) printf "%.1f MB", b/1048576; else printf "%d KB", b/1024 }' | sed 's/\./,/')
sed -i '' -E "s#(<span class=\"press-zip-size\">)[^<]*(</span>)#\1${size}\2#" press.html
echo "Creato $OUT: ${#files[@]} file, $size"
