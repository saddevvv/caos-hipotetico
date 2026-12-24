#!/bin/bash
# Prepara la voz y las dependencias en /tmp/kit (fuera del repo).
set -e
K=/tmp/kit; mkdir -p $K; cd $K
[ -d v ] || python3 -m venv v
v/bin/pip install -q piper-tts pillow numpy
M=vits-piper-es_ES-davefx-medium
[ -d $M ] || curl -sfL https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/$M.tar.bz2 | tar xj
ls /usr/share/fonts/opentype/inter/Inter-ExtraBold.otf
echo OK
mkdir -p /tmp/kit3d; cd /tmp/kit3d; [ -d node_modules/three ] || { npm init -y >/dev/null; npm i --silent three@0.170; }
