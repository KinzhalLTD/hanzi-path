import os, re, subprocess, warnings, numpy as np, json; warnings.filterwarnings('ignore')
os.chdir('__ROOT__/vo')
from cb import gen
from faster_whisper import WhisperModel
asr=WhisperModel('small',device='cpu',compute_type='int8')
strip=lambda s: re.sub(r'[ً-ْٰـ…،؟!.?\s]','',s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ة','ه').replace('ى','ي')
def lev(a,b):
    d=list(range(len(b)+1))
    for i,ca in enumerate(a,1):
        p,d[0]=d[0],i
        for j,cb_ in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(ca!=cb_))
    return d[-1]
def score(f,target):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    txt=''.join(s.text for s in asr.transcribe(a,language='ar')[0]); t=strip(target); return lev(strip(txt),t)/max(1,len(t)), txt
def main():
  T=json.load(open('ar_targets.json'))
  res={}
  for k,t in T.items():
      best=None
      for n in range(4):
          f=f'cb/{k}_c{n}.wav'; gen(t,f,ref='ref_m.wav'); s,txt=score(f,t); print(k,n,round(s,2),txt,flush=True)
          if best is None or s<best[0]: best=(s,f)
          if s<=0.08: break
      res[k]=best; subprocess.run(['cp',best[1],f'lines/{k}.wav'])
  print(json.dumps({k:round(v[0],2) for k,v in res.items()}))

if __name__=='__main__': main()
