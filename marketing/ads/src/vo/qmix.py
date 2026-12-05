"""Quiz/event ads: music + interaction SFX (countdown ticks, reveal bell, firework pops) + optional narration."""
import numpy as np, soundfile as sf, subprocess, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(HERE); os.chdir(HERE); SR=48000
def tick(f=1600,d=.05,a=.5): t=np.arange(int(d*SR))/SR; return a*np.sin(2*np.pi*f*t)*np.exp(-t*90)
def bell(a=.45): t=np.arange(int(1.2*SR))/SR; return a*(np.sin(2*np.pi*880*t)+.6*np.sin(2*np.pi*1320*t)+.3*np.sin(2*np.pi*1760*t))*np.exp(-t*4)/1.9
def pop(a=.35): t=np.arange(int(.25*SR))/SR; n=np.random.default_rng(3).standard_normal(len(t)); return a*n*np.exp(-t*30)
def whoosh(d=.5,a=.25): t=np.arange(int(d*SR))/SR; n=np.random.default_rng(5).standard_normal(len(t)); env=np.sin(np.pi*t/d)**2; return a*np.convolve(n,np.ones(40)/40,'same')*env
P={'quiz_ar':dict(r0=3.0,rl=4.4,n=3,T=24.0,lines=[]),
   'quiz_zh':dict(r0=3.0,rl=4.4,n=3,T=24.0,lines=[('qz_intro_zh',0.3),('qz_a1_zh',6.05),('qz_a2_zh',10.45),('qz_a3_zh',14.85),('qz_score_zh',16.3),('x_end2_zh',21.4)])}
def run(ad):
    c=P[ad]; T=c['T']; fx=np.zeros(int(T*SR))
    def put(x,t):
        i=int(t*SR); j=min(len(fx),i+len(x)); fx[i:j]+=x[:j-i]
    put(whoosh(),c['r0']-.35)
    for r in range(c['n']):
        s0=c['r0']+r*c['rl']
        for a in (.8,1.533,2.267): put(tick(1700 if a<2 else 2100),s0+a)
        put(bell(),s0+3.0); put(pop(),s0+3.05); put(pop(.25),s0+3.25)
        put(whoosh(.4,.18),s0+c['rl']-.3)
    for a in (.2,.6,1.1): put(pop(.3),a)
    sf.write(f'sfx_{ad}.wav',fx.astype(np.float32),SR)
    src=f'{S}/hanzi-path-story-{ad}.mp4'; inp=['-i',src,'-i',f'{S}/sf/gz.wav','-i',f'sfx_{ad}.wav']
    fl=[f'[1:a]atrim={34.6-T:.2f}:34.6,asetpts=PTS-STARTPTS,aresample=48000,volume=0.7,afade=t=out:st={T-0.8:.2f}:d=0.8[mu]','[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=1.0[fx]']
    if c['lines']:
        for j,(k,t0) in enumerate(c['lines']):
            inp+=['-i',f'trim/{k}.wav']; fl.append(f'[{j+3}:a]acompressor=threshold=-20dB:ratio=3:attack=5:release=80,adelay={int(t0*1000)}|{int(t0*1000)}[l{j}]')
        fl.append(''.join(f'[l{j}]' for j in range(len(c['lines'])))+f'amix=inputs={len(c["lines"])}:normalize=0,aformat=channel_layouts=stereo,aresample=48000,loudnorm=I=-14:TP=-1.5,aresample=48000,asplit[vo][sc]')
        fl.append('[mu][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350:makeup=1[duck];[duck][fx][vo]amix=inputs=3:normalize=0,alimiter=limit=0.95,aresample=48000[out]')
    else: fl.append('[mu][fx]amix=inputs=2:normalize=0,alimiter=limit=0.95,aresample=48000[out]')
    out=f'{S}/hanzi-path-{ad}-event.mp4'
    subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fl),'-map','0:v','-map','[out]','-t',str(T),'-c:v','libx264','-crf','21','-preset','veryfast','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',out],check=True)
    print('done',out)
if __name__=='__main__':
    for ad in sys.argv[1:]: run(ad)
