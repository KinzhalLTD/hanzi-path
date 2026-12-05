#!/usr/bin/env bash
# Prepare a working copy of the ad studio: bash marketing/ads/setup.sh  (Linux / Cloud Shell / Claude workspace)
# Copies src/ to work/ with real paths, unpacks the music, installs fonts (npm) and, with --voices, the fallback voice models.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"; W="$HERE/work"
mkdir -p "$W"; cp -r "$HERE/src/." "$W/"
grep -rlI "__ROOT__\|__REPO__" "$W" | xargs -r sed -i "s#__ROOT__#$W#g; s#__REPO__#$REPO#g"
for m in gz hype phonk; do [ -f "$W/sf/$m.wav" ] || ffmpeg -v error -y -i "$W/sf/$m.flac" "$W/sf/$m.wav"; done
if [ ! -d "$W/shots/node_modules/@fontsource/noto-naskh-arabic" ]; then
  mkdir -p "$W/shots" && (cd "$W/shots" && npm init -y >/dev/null && npm i -s @fontsource/aref-ruqaa @fontsource/ibm-plex-sans-arabic @fontsource/inter @fontsource/ma-shan-zheng @fontsource/noto-serif-sc @fontsource/noto-naskh-arabic >/dev/null)
fi
python3 -c "import playwright" 2>/dev/null || pip install -q playwright
if [ "${1:-}" = "--voices" ]; then   # open-source fallback voices (Kokoro zh, Apache-2.0; Chatterbox multilingual, MIT) + Whisper check
  cd "$W/vo"; pip install -q uv; [ -d venv ] || uv venv -q -p 3.12 venv; . venv/bin/activate
  uv pip install -q "misaki[zh]>=0.9" kokoro-onnx soundfile chatterbox-tts "setuptools<80" faster-whisper
  mkdir -p m; for f in kokoro-v1.1-zh.onnx voices-v1.1-zh.bin; do [ -f m/$f ] || curl -sfL -o m/$f "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/$f"; done
  [ -f m/config.json ] || curl -sfL -o m/config.json https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh/resolve/main/config.json
fi
echo "== ad studio ready in $W"
