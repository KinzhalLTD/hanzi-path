"""Chat ads: phonk bed (already muxed in the story video) + message pings, send swoosh, sticker pops, emoji rain sparkle."""
import numpy as np, soundfile as sf, subprocess, sys, os
from qmix import whoosh, SR
HERE=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(HERE); os.chdir(HERE)
def ping(a=.45): t=np.arange(int(.35*SR))/SR; return a*(np.sin(2*np.pi*1320*t)*np.exp(-t*14)+.6*np.sin(2*np.pi*1980*np.maximum(t-.06,0))*np.exp(-np.maximum(t-.06,0)*14)*(t>.06))
def bpop(a=.45): t=np.arange(int(.12*SR))/SR; f=400+1100*t/.12; return a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*25)
def run(ad,T=18.0,C0=1.846):
    fx=np.zeros(int(T*SR))
    def put(x,t):
        i=int(t*SR); j=min(len(fx),i+len(x)); fx[i:j]+=x[:j-i]
    for m in (.3,5.9,8.4): put(ping(),C0+m)
    put(whoosh(.35,.3),C0+4.45); put(bpop(),C0+2.2)
    for st in (1.0,7.0,9.2): put(bpop(.5),C0+st)
    put(bpop(.5),1.2)
    r=np.random.default_rng(4)
    for i in range(10): put(bpop(.18),C0+6.2+i*.18+r.uniform(0,.06))
    sf.write(f'sfx_{ad}.wav',fx.astype(np.float32),SR)
    src=f'{S}/hanzi-path-story-{ad}.mp4'; out=f'{S}/hanzi-path-{ad}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-i',f'sfx_{ad}.wav','-filter_complex','[0:a]aresample=48000,volume=0.85[a];[1:a]aresample=48000,aformat=channel_layouts=stereo[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.95[out]','-map','0:v','-map','[out]','-c:v','libx264','-crf','21','-preset','veryfast','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
    print('done',out)
if __name__=='__main__':
    for ad in sys.argv[1:]: run(ad)
