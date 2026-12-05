import sys, warnings; warnings.filterwarnings('ignore')
from faster_whisper import WhisperModel
m=WhisperModel('small', device='cpu', compute_type='int8')
for f in sys.argv[1:]:
    lang='ar' if f.endswith('_ar.wav') or 't_ar' in f else 'zh'
    import subprocess,numpy as np
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    segs,_=m.transcribe(a, language=lang, beam_size=5)
    print(f, '|', ''.join(s.text for s in segs).strip())
