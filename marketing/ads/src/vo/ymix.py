"""Youth ads v2 (make9): phonk bed + UI sound design (notification, glitch hits, send swoosh, reply ping, pops, impact)."""
import numpy as np, soundfile as sf, subprocess, sys, os
from qmix import whoosh, bell, tick, SR
HERE=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(HERE); os.chdir(HERE)
B=60/130; BAR=4*B
def ping(a=.4): t=np.arange(int(.4*SR))/SR; return a*(np.sin(2*np.pi*1320*t)*np.exp(-t*14)+.6*(t>.07)*np.sin(2*np.pi*1980*np.maximum(t-.07,0))*np.exp(-np.maximum(t-.07,0)*14))
def bpop(a=.4): t=np.arange(int(.12*SR))/SR; f=380+1200*t/.12; return a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*25)
def glitch(a=.35): r=np.random.default_rng(9); t=np.arange(int(.16*SR))/SR; n=r.standard_normal(len(t)); sq=np.sign(np.sin(2*np.pi*(90+600*r.random())*t)); return a*(.6*n+.5*sq)*(np.floor(t*90)%2)*np.exp(-t*12)
def impact(a=.7): t=np.arange(int(1.2*SR))/SR; f=110*np.exp(-t*6)+38; n=np.random.default_rng(1).standard_normal(len(t)); return a*(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.2)+.25*n*np.exp(-t*18))
def send(a=.35): t=np.arange(int(.3*SR))/SR; f=500+2200*(t/.3)**2; return a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/.3)
def run(ad,T=18.46):
    fx=np.zeros(int(T*SR)+SR)
    def put(x,t):
        i=int(t*SR); fx[i:i+len(x)]+=x[:len(fx)-i]
    put(ping(.5),.05); put(whoosh(.45,.35),.3); [put(bpop(.3),1.1+i*.12) for i in range(3)]
    for c in (BAR,2*BAR,4*BAR,6*BAR): put(glitch(),c)
    put(bpop(.45),BAR+1.25)
    put(whoosh(.5,.3),2*BAR-.25); put(bell(.35),2*BAR+2.05); put(bpop(.4),2*BAR+2.55)
    put(send(),4*BAR+.05); [put(tick(900,.04,.18),4*BAR+.6+i*.28) for i in range(3)]; put(ping(.45),4*BAR+1.45); put(impact(.45),4*BAR+1.6); put(bpop(.5),4*BAR+2.2)
    for i in range(8): put(whoosh(.22,.28),6*BAR+i*B-.08); put(tick(2400,.03,.25),6*BAR+i*B)
    put(impact(.8),8*BAR); put(bell(.3),8*BAR+.2); put(bpop(.5),8*BAR+.75)
    fx=fx[:int(T*SR)]
    sf.write(f'sfx_{ad}.wav',fx.astype(np.float32),SR)
    src=f'{S}/hanzi-path-story-{ad}.mp4'; out=f'{S}/hanzi-path-{ad}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-i',f'sfx_{ad}.wav','-filter_complex','[0:a]aresample=48000,volume=0.8[a];[1:a]aresample=48000,aformat=channel_layouts=stereo[b];[a][b]amix=inputs=2:normalize=0,alimiter=limit=0.95[out]','-map','0:v','-map','[out]','-c:v','libx264','-crf','20','-preset','veryfast','-c:a','aac','-b:a','192k','-movflags','+faststart',out],check=True)
    print('done',out)
if __name__=='__main__':
    for ad in sys.argv[1:]: run(ad)
