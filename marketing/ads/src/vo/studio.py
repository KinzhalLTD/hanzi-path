"""Studio voice-over: decode the Google Chirp 3 HD clips in content/ads/vo.json (recorded in Cloud Shell by
scripts/ad_voice_cloudshell.sh) into vo/trim/<id>.wav, trimmed the same way as the other clips.
Returns the set of line ids that now come from the studio recording."""
import base64, json, os, subprocess
REPO='__REPO__'
TRIM="silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.04:stop_periods=-1:stop_duration=0.3:stop_silence=0.18:stop_threshold=-48dB,highpass=f=70,aresample=48000"
def load(here):
    p=os.path.join(REPO,'content','ads','vo.json')
    if not os.path.exists(p): return set()
    data=json.load(open(p,encoding='utf-8')).get('lines',{}); os.makedirs(os.path.join(here,'trim'),exist_ok=True); got=set()
    for k,v in data.items():
        mp3=os.path.join(here,'trim',f'{k}.studio.mp3'); open(mp3,'wb').write(base64.b64decode(v['mp3']))
        subprocess.run(['ffmpeg','-v','error','-y','-i',mp3,'-af',TRIM,'-ac','1',os.path.join(here,'trim',f'{k}.wav')],check=True); got.add(k)
    return got
