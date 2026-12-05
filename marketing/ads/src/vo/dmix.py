"""Duo story ads: music + SFX (app chime when a phone pops up, bubble pops, whooshes at cuts, sparkle on the payoff)."""
import numpy as np, soundfile as sf, subprocess, sys, os
from qmix import tick, bell, pop, whoosh, SR
HERE=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(HERE); os.chdir(HERE)
def chime(a=.35): t=np.arange(int(.6*SR))/SR; return a*(np.sin(2*np.pi*1046*t)*np.exp(-t*7)+np.sin(2*np.pi*1568*np.maximum(t-.09,0))*np.exp(-np.maximum(t-.09,0)*7)*(t>.09))
def bpop(a=.4): t=np.arange(int(.12*SR))/SR; f=500+900*t/.12; return a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*25)
EV={'cities':dict(T=24.0,cuts=[3.8,9.4,10.8,16.4,19.4],chime=[5.7,12.5],bub=[4.2,7.4,11.2,14.4],spark=[8.8,15.7,19.7]),
    'partners':dict(T=24.0,cuts=[3.8,9.6,13.6,16.4,19.4],chime=[4.1,6.4],bub=[5.7,7.9],spark=[9.8,11.3,14.3,19.7])}
def run(ad):
    c=EV[ad]; T=c['T']; fx=np.zeros(int(T*SR))
    def put(x,t):
        i=int(t*SR); j=min(len(fx),i+len(x)); fx[i:j]+=x[:j-i]
    for t in c['cuts']: put(whoosh(.5,.22),t-.35)
    for t in c['chime']: put(chime(),t)
    for t in c['bub']: put(bpop(),t)
    for t in c['spark']: put(bell(.25),t)
    sf.write(f'sfx_{ad}.wav',fx.astype(np.float32),SR)
    src=f'{S}/hanzi-path-story-{ad}.mp4'
    fl=[f'[1:a]atrim={34.6-T:.2f}:34.6,asetpts=PTS-STARTPTS,aresample=48000,volume=0.75,afade=t=out:st={T-0.8:.2f}:d=0.8[mu]','[2:a]aresample=48000,aformat=channel_layouts=stereo[fx]','[mu][fx]amix=inputs=2:normalize=0,alimiter=limit=0.95,aresample=48000[out]']
    out=f'{S}/hanzi-path-{ad}-duo.mp4'
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-i',f'{S}/sf/gz.wav','-i',f'sfx_{ad}.wav','-filter_complex',';'.join(fl),'-map','0:v','-map','[out]','-t',str(T),'-c:v','libx264','-crf','21','-preset','veryfast','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',out],check=True)
    print('done',out)
if __name__=='__main__':
    for ad in sys.argv[1:]: run(ad)
