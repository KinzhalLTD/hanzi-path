"""Record the ad voice-over lines (content/ads/vo_lines.json) with Google Chirp 3 HD into content/ads/vo.json.
Runs in Google Cloud Shell with the Python standard library and gcloud (see scripts/ad_voice_cloudshell.sh).
NARRATOR = the app's Chinese narrator chosen by voice_cloudshell.sh --audition (~/.hanzi-voice/choice.json), else Charon.
Output: {"lines": {id: {"voice": full name, "mp3": base64}}}; re-runs keep finished lines unless the text, voice or rate changed."""
import base64, json, os, subprocess, sys, time, urllib.request, urllib.error
API = 'https://texttospeech.googleapis.com/v1'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC, OUT = os.path.join(ROOT, 'content/ads/vo_lines.json'), os.path.join(ROOT, 'content/ads/vo.json')
def token(): return subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip()
def call(project, body):
    for attempt in range(5):
        req = urllib.request.Request(API + '/text:synthesize', method='POST', data=json.dumps(body).encode(),
              headers={'Authorization': 'Bearer ' + token(), 'x-goog-user-project': project, 'Content-Type': 'application/json; charset=utf-8'})
        try:
            with urllib.request.urlopen(req, timeout=90) as r: return base64.b64decode(json.loads(r.read())['audioContent'])
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:300]
            if e.code in (429, 500, 503) and attempt < 4: time.sleep(2 + attempt * 3); continue
            sys.exit(f'Text-to-Speech error {e.code}: {msg}')
def main():
    project = sys.argv[1]
    narr = 'Charon'
    ch = os.path.expanduser('~/.hanzi-voice/choice.json')
    if os.path.exists(ch):
        n = json.load(open(ch)).get('narrator') or ''
        if n: narr = n.split('-')[-1]
    lines = json.load(open(SRC, encoding='utf-8'))['lines']
    out = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {'lines': {}}
    for i, L in enumerate(lines, 1):
        short = narr if L['voice'] == 'NARRATOR' else L['voice']
        name = f"{L['lang']}-Chirp3-HD-{short}"
        old = out['lines'].get(L['id'])
        if old and old.get('voice') == name and old.get('t') == L['t'] and old.get('rate') == L['rate']: continue
        print(f"  [{i}/{len(lines)}] {L['id']:12} {name}")
        mp3 = call(project, {'input': {'text': L['t']}, 'voice': {'languageCode': L['lang'], 'name': name},
                             'audioConfig': {'audioEncoding': 'MP3', 'sampleRateHertz': 24000, 'speakingRate': L['rate']}})
        out['lines'][L['id']] = {'voice': name, 't': L['t'], 'rate': L['rate'], 'mp3': base64.b64encode(mp3).decode()}
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(f'== {len(out["lines"])} lines in content/ads/vo.json')
if __name__ == '__main__': main()
