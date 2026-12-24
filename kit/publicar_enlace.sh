#!/bin/bash
# Sube videos/*.mp4 a la rama "videos" (sin historial, se reemplaza cada vez) y muestra los enlaces públicos.
set -e
cd "$(dirname "$0")/.."; R=$(git remote get-url origin); D=$(mktemp -d); cp videos/*.mp4 "$D"; cd "$D"
git init -q -b videos; git add -A; git commit -qm "Vídeos en cola"; git push -qf "$R" videos
S=$(git rev-parse HEAD); P=$(echo "$R" | sed -E 's#.*github.com[/:]##; s#\.git$##')
for f in *.mp4; do echo "https://raw.githubusercontent.com/$P/$S/$f"; done
