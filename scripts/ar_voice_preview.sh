#!/usr/bin/env bash
# One command in Google Cloud Shell: record studio Arabic clips for the Arabic-course preview and push them to GitHub.
#   cd ~/hanzi-path && bash scripts/ar_voice_preview.sh                       (default voices)
#   cd ~/hanzi-path && bash scripts/ar_voice_preview.sh --male Orus --female Aoede   (after listening to the audition)
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only || echo "(git pull skipped)"
PROJECT="${PROJECT:-$(gcloud config get-value project 2>/dev/null)}"
if [ -z "$PROJECT" ]; then echo "Set a project first: gcloud config set project hanzi-path-64170"; exit 1; fi
echo "== Project: $PROJECT"
gcloud services enable texttospeech.googleapis.com --project "$PROJECT"
python3 scripts/ar_voice_preview.py --project "$PROJECT" "$@"
git add content/voice/ar_preview.json
if git diff --cached --quiet; then echo "== Clips unchanged"; exit 0; fi
git commit -q -m "Arabic studio voice clips for the Arabic-course preview (Chirp 3 HD)"
if git push -q; then echo "== Done. Tell Claude: \"Arabic clips pushed\". To hear every voice: cloudshell download ~/ar-voice-audition.zip"
else echo "== Recorded and committed, but git push failed. Run: git push   (or download content/voice/ar_preview.json and send it)"; fi
