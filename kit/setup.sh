#!/bin/bash
# Prepara dependencias en /tmp/kit y /tmp/kit3d (fuera del repo).
set -e
mkdir -p /tmp/kit /tmp/kit3d
(cd /tmp/kit; [ -d v ] || python3 -m venv v; v/bin/pip install -q pillow numpy supertonic faster-whisper) &
(cd /tmp/kit3d; [ -d node_modules/three ] || { npm init -y >/dev/null; npm i --silent three@0.170; }) &
wait
ls /usr/share/fonts/opentype/inter/Inter-ExtraBold.otf /tmp/kit3d/node_modules/three/build/three.module.js
echo OK
