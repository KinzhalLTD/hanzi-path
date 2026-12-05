"""Light 'five words' ads: music + card whooshes + reveal pops (+ narration for the Chinese version)."""
import numpy as np, soundfile as sf, subprocess, sys, os
from qmix import pop, whoosh, bell, SR
HERE=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(HERE); os.chdir(HERE)
def bpop(a=.4): t=np.arange(int(.12*SR))/SR; f=500+900*t/.12; return a*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*25)
P={'words_ar':[],'words_zh':[('wz_hook_zh',0.9),('x_end2_zh',20.0)]}
def run(ad,T=23.6,H0=3.6,WL=2.6,n=5):
    fx=np.zeros(int(T*SR))
    def put(x,t):
        i=int(t*SR); j=min(len(fx),i+len(x)); fx[i:j]+=x[:j-i]
    put(bell(.3),0.15)
    for i in range(n): put(whoosh(.45,.2),H0+i*WL-.3); put(bpop(),H0+i*WL+.35)
    put(whoosh(.5,.22),H0+n*WL-.3); put(bell(.3),H0+n*WL+1.6); put(whoosh(.5,.22),19.4-.3)
    sf.write(f'sfx_{ad}.wav',fx.astype(np.float32),SR)
    lines=P[ad]; inp=['-i',f'{S}/hanzi-path-story-{ad}.mp4','-i',f'{S}/sf/gz.wav','-i',f'sfx_{ad}.wav']
    fl=[f'[1:a]atrim={34.6-T:.2f}:34.6,asetpts=PTS-STARTPTS,aresample=48000,volume=0.72,afade=t=out:st={T-0.8:.2f}:d=0.8[mu]','[2:a]aresample=48000,aformat=channel_layouts=stereo[fx]']
    if lines:
        for j,(k,t0) in enumerate(lines): inp+=['-i',f'trim/{k}.wav']; fl.append(f'[{j+3}:a]acompressor=threshold=-20dB:ratio=3,adelay={int(t0*1000)}|{int(t0*1000)}[l{j}]')
        fl.append(''.join(f'[l{j}]' for j in range(len(lines)))+f'amix=inputs={len(lines)}:normalize=0,aformat=channel_layouts=stereo,aresample=48000,loudnorm=I=-14:TP=-1.5,aresample=48000,asplit[vo][sc]')
        fl.append('[mu][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350:makeup=1[duck];[duck][fx][vo]amix=inputs=3:normalize=0,alimiter=limit=0.95,aresample=48000[out]')
    else: fl.append('[mu][fx]amix=inputs=2:normalize=0,alimiter=limit=0.95,aresample=48000[out]')
    out=f'{S}/hanzi-path-{ad}-light.mp4'
    subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fl),'-map','0:v','-map','[out]','-t',str(T),'-c:v','libx264','-crf','21','-preset','veryfast','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',out],check=True)
    print('done',out)
if __name__=='__main__':
    for ad in sys.argv[1:]: run(ad)
