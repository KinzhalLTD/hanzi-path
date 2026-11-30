"""Record studio Arabic clips (Google Chirp 3 HD, ar-XA) for the Arabic-course preview.
Runs in Google Cloud Shell with the Python standard library and gcloud (see scripts/ar_voice_preview.sh).

  input   content/voice/ar_preview_lines.json   [{k: clip key, t: fully vowelled text, ipa: {word: IPA}}]; 'full:' keys are read
                                                with every ending (kitābun), the rest as natural speech. IPA overrides go to Chirp as
                                                custom pronunciations (lone syllables, tanwin endings, the dagger alif in هٰذَا).
  output  ~/ar-voice-audition.zip               (every Arabic Chirp 3 HD voice reads one sentence + a listening page)
          content/voice/ar_preview.json         {"voices": {"m": name, "f": name}, "clips": {"m": {text: base64 mp3}, "f": {...}}}

Usage: python3 scripts/ar_voice_preview.py --project ID [--male NAME] [--female NAME] [--rate 0.9]
"""
import argparse, base64, json, os, subprocess, sys, urllib.request, urllib.error, zipfile, time, html
API = 'https://texttospeech.googleapis.com/v1'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAMPLE = 'مَرْحَبًا، أَنَا عَلِيٌّ. السَّلَامُ عَلَيْكُمْ، صَبَاحُ الْخَيْرِ! هٰذَا كِتَابٌ، وَهٰذِهِ سَيَّارَةٌ.'
MALE_PREF = ['Charon', 'Orus', 'Fenrir', 'Iapetus', 'Algenib', 'Alnilam', 'Puck']
FEMALE_PREF = ['Kore', 'Aoede', 'Leda', 'Sulafat', 'Despina', 'Zephyr', 'Gacrux']

def token():
    return subprocess.check_output(['gcloud', 'auth', 'print-access-token'], text=True).strip()

class PronError(Exception): pass

def call(project, method, path, body=None, soft=False):
    for attempt in range(4):
        req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                     headers={'Authorization': 'Bearer ' + token(), 'x-goog-user-project': project, 'Content-Type': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=90) as r: return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors='replace')[:300]
            if e.code in (429, 500, 503) and attempt < 3: time.sleep(2 + attempt * 3); continue
            if soft and e.code == 400: raise PronError(msg)
            sys.exit(f'Text-to-Speech error {e.code}: {msg}')

PRON_OK = [True]
def synth(project, text, voice, rate, ipa=None):
    inp = {'text': text}
    if ipa and PRON_OK[0]:
        inp['customPronunciations'] = {'pronunciations': [{'phrase': w, 'phoneticEncoding': 'PHONETIC_ENCODING_IPA', 'pronunciation': v} for w, v in ipa.items()]}
    body = {'input': inp, 'voice': {'languageCode': 'ar-XA', 'name': voice},
            'audioConfig': {'audioEncoding': 'MP3', 'sampleRateHertz': 24000, 'speakingRate': rate}}
    try:
        return base64.b64decode(call(project, 'POST', '/text:synthesize', body, soft=bool(ipa))['audioContent'])
    except PronError as e:
        PRON_OK[0] = False
        print('   ! custom pronunciations refused for Arabic, recording without them:', str(e)[:160])
        return synth(project, text, voice, rate)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--project', required=True); ap.add_argument('--male'); ap.add_argument('--female')
    ap.add_argument('--rate', type=float, default=0.9); a = ap.parse_args()
    voices = [v for v in call(a.project, 'GET', '/voices?languageCode=ar-XA').get('voices', []) if 'Chirp3-HD' in v['name']]
    if not voices: sys.exit('No Arabic Chirp 3 HD voices returned for this project.')
    byg = lambda g: [v['name'] for v in voices if v.get('ssmlGender') == g]
    def choose(forced, pref, names):
        if forced:
            hit = [n for n in names + [v['name'] for v in voices] if n.endswith(forced) or n == forced]
            return hit[0] if hit else sys.exit(f'voice {forced} not found')
        for p in pref:
            for n in names:
                if n.endswith('-' + p): return n
        return names[0]
    male, female = choose(a.male, MALE_PREF, byg('MALE')), choose(a.female, FEMALE_PREF, byg('FEMALE'))
    print(f'== {len(voices)} Arabic studio voices. Preview voices: male {male}, female {female}')

    # 1. audition: every voice reads the sample sentence
    out = os.path.expanduser('~/ar-voice-audition'); os.makedirs(out, exist_ok=True); rows = []
    for v in sorted(voices, key=lambda v: (v.get('ssmlGender', ''), v['name'])):
        f = v['name'] + '.mp3'; open(os.path.join(out, f), 'wb').write(synth(a.project, SAMPLE, v['name'], a.rate))
        mark = ' ★ preview' if v['name'] in (male, female) else ''
        rows.append(f'<tr><td>{html.escape(v["name"].split("-")[-1])}{mark}</td><td>{v.get("ssmlGender","").lower()}</td><td><audio controls preload="none" src="{f}"></audio></td></tr>')
        print('   audition', v['name'])
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(
        '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Arabic voice audition</title>'
        '<style>body{font:16px system-ui;margin:20px;background:#140b09;color:#f3e9df}td{padding:6px 10px}p{font-size:22px;direction:rtl}</style>'
        f'<h1>Arabic studio voices (Chirp 3 HD)</h1><p>{html.escape(SAMPLE)}</p><table>{"".join(rows)}</table>')
    z = os.path.expanduser('~/ar-voice-audition.zip')
    with zipfile.ZipFile(z, 'w') as zf:
        for n in os.listdir(out): zf.write(os.path.join(out, n), n)
    print('== Audition page:', z)

    # 2. preview clips with the two chosen voices
    lines = json.load(open(os.path.join(ROOT, 'content/voice/ar_preview_lines.json'), encoding='utf-8'))
    clips = {'m': {}, 'f': {}}
    for key, voice in (('m', male), ('f', female)):
        for i, e in enumerate(lines):
            e = e if isinstance(e, dict) else {'k': e, 't': e}
            clips[key][e['k']] = base64.b64encode(synth(a.project, e['t'], voice, a.rate, e.get('ipa'))).decode()
            if i % 12 == 0: print(f'   {key} {i + 1}/{len(lines)}')
    res = {'voices': {'m': male, 'f': female}, 'rate': a.rate, 'custom_pronunciations': PRON_OK[0], 'clips': clips}
    json.dump(res, open(os.path.join(ROOT, 'content/voice/ar_preview.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(f'== Recorded {len(lines)} lines x 2 voices into content/voice/ar_preview.json')

if __name__ == '__main__':
    main()
