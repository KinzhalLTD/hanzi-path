#!/usr/bin/env bash
# One command in Google Cloud Shell: record the ad voice-over (Arabic + Chinese, Google Chirp 3 HD) and push it to GitHub.
#   cd ~/hanzi-path && bash scripts/ad_voice_cloudshell.sh
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only || echo "(git pull skipped)"
PROJECT="${PROJECT:-$(gcloud config get-value project 2>/dev/null)}"
if [ -z "$PROJECT" ]; then echo "Set a project first: gcloud config set project hanzi-path-64170"; exit 1; fi
echo "== Project: $PROJECT"
gcloud services enable texttospeech.googleapis.com --project "$PROJECT"
python3 scripts/ad_voice.py "$PROJECT"
git add content/ads/vo.json
if git diff --cached --quiet; then echo "== Voice-over unchanged"; exit 0; fi
git commit -q -m "Ad voice-over (Arabic + Chinese, Chirp 3 HD)"
if git push -q; then echo "== Done. Tell Claude: \"ad voices pushed\""
else echo "== Recorded and committed, but git push failed. Run: git push"; fi
