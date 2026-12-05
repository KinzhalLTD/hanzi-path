import numpy as np, os, subprocess, wave, urllib.request
SR=44100; BPM=8/4.3*60; B=60/BPM; TOTAL=34.6; N=int(SR*(TOTAL+0.5))
L=np.zeros(N); R=np.zeros(N)
NAMES=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B']
def nm(m): return f'{NAMES[m%12]}{m//12-1}'
CACHE={}
def sample(inst,m):
    k=(inst,m)
    if k in CACHE: return CACHE[k]
    f=f'cache/{inst}_{nm(m)}.wav'
    if not os.path.exists(f):
        os.makedirs('cache',exist_ok=True); mp=f[:-4]+'.mp3'
        urllib.request.urlretrieve(f'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/{inst}-mp3/{nm(m)}.mp3',mp)
        subprocess.run(['ffmpeg','-v','error','-y','-i',mp,'-ac','2','-ar',str(SR),f],check=True)
    w=wave.open(f); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768.0
    i=np.argmax(np.abs(x).max(1)>0.003); x=x[max(0,i-20):]   # trim decoder delay
    CACHE[k]=x; return x
import json
GZD='/home/claude/cipher-path/art/guzheng'
GZ={}
for e in json.load(open(GZD+'/index.json')):
    GZ.setdefault((e['k'],e['v']),[]).append(e)
GKEYS=sorted({k for k,v in GZ})
GC={}
def gz_raw(e):
    if e['f'] in GC: return GC[e['f']]
    f=f"cache/{e['f'][:-4]}.wav"
    if not os.path.exists(f): subprocess.run(['ffmpeg','-v','error','-y','-i',GZD+'/'+e['f'],'-ac','2','-ar',str(SR),f],check=True)
    w=wave.open(f); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2)/32768.0
    i=np.argmax(np.abs(x).max(1)>0.003); x=x[max(0,i-10):]*10**(-e['db']/20); GC[e['f']]=x; return x
RRC={}
def gzs(m,v=1):
    k=min(GKEYS,key=lambda k:(abs(k-m),k<m))
    lst=GZ.get((k,v)) or GZ.get((k,1)); RRC[(k,v)]=RRC.get((k,v),-1)+1; e=lst[RRC[(k,v)]%len(lst)]
    x=gz_raw(e); cents=(m-k)*100-e['t']
    if abs(cents)<3: return x
    r=2**(cents/1200); n=int(len(x)/r); idx=np.arange(n)*r
    return np.stack([np.interp(idx,np.arange(len(x)),x[:,0]),np.interp(idx,np.arange(len(x)),x[:,1])],1)

import soundfile as sf
BPM=128.0; B=60/BPM; BAR=4*B; TOTAL=17.2; N=int(SR*(TOTAL+1.0))
rng=np.random.default_rng(7)
def bus(): return np.zeros((N,2))
DR,BS,MEL,PAD,FX=bus(),bus(),bus(),bus(),bus()
def put(buf,x,t,g=1.0,pan=0.0,dur=None,fade=.05):
    if x.ndim==1: x=np.stack([x,x],1)
    if dur: n=int(dur*SR); x=x[:n].copy(); fn=min(int(fade*SR),len(x)); x[-fn:]*=np.linspace(1,0,fn)[:,None]
    i=int(t*SR); n=min(len(x),N-i)
    if n<=0: return
    gl,gr=np.sqrt((1-pan)/2)*1.414,np.sqrt((1+pan)/2)*1.414
    buf[i:i+n,0]+=x[:n,0]*g*gl; buf[i:i+n,1]+=x[:n,1]*g*gr
def tt(d): return np.arange(int(d*SR))/SR
# ---------- drums (synth, punchy)
def kick():
    t=tt(.5); f=45+160*np.exp(-t*38); body=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*6.5)
    click=rng.uniform(-1,1,len(t))*np.exp(-t*400)*.5; return np.tanh((body+click)*1.6)
def snare():
    t=tt(.3); tone=np.sin(2*np.pi*190*t)*np.exp(-t*25)*.6; n=rng.uniform(-1,1,len(t)); n=np.diff(n,prepend=0)*np.exp(-t*16)
    return np.tanh((tone+n*.9)*1.3)*.8
def clap():
    t=tt(.35); y=np.zeros(len(t))
    for d in (0,.011,.022,.034): i=int(d*SR); m=len(t)-i; y[i:]+=rng.uniform(-1,1,m)*np.exp(-np.arange(m)/SR*(60 if d<.03 else 14))
    return np.diff(y,prepend=0)*.6
def hat(o=False):
    t=tt(.22 if o else .045); x=np.diff(rng.uniform(-1,1,len(t)),prepend=0); x=np.diff(x,prepend=0)*np.exp(-t*(16 if o else 90)); return x*.35
def doum(): t=tt(.4); return np.sin(2*np.pi*np.cumsum(95+40*np.exp(-t*30))/SR)*np.exp(-t*9)*.9
def tek(): t=tt(.12); return (np.sin(2*np.pi*620*t)*.5+np.diff(rng.uniform(-1,1,len(t)),prepend=0)*.8)*np.exp(-t*45)*.7
def sub808(m,d,glide_from=None):
    t=tt(d); f0=440*2**((m-69)/12); f=f0 if glide_from is None else f0+(440*2**((glide_from-69)/12)-f0)*np.exp(-t*14)
    y=np.sin(2*np.pi*np.cumsum(np.full(len(t),f) if np.isscalar(f) else f)/SR); env=np.minimum(1,t/.005)*np.exp(-t*1.4); return np.tanh(y*env*2.2)*.8
def riser(d,g=.3):
    t=tt(d); n=rng.uniform(-1,1,len(t)); p=t/d; sm=np.convolve(n,np.ones(24)/24,'same'); y=(sm*(1-p)+n*p)*p**2*g
    sw=np.sin(2*np.pi*np.cumsum(200+1800*p**2)/SR)*p**2*g*.35; return y+sw
def impact(g=1):
    t=tt(2.0); boom=np.sin(2*np.pi*np.cumsum(38+70*np.exp(-t*10))/SR)*np.exp(-t*2.2); cr=np.diff(rng.uniform(-1,1,len(t)),prepend=0)*np.exp(-t*2.8)*.5
    return np.tanh((boom+cr)*1.4)*g
TAIKO=None
def taiko(g=1.0):
    global TAIKO
    if TAIKO is None: TAIKO=sample('taiko_drum',36)
    return TAIKO*g
# ---------- scale: D Hijaz (D Eb F# G A Bb C)
HJ=[0,1,4,5,7,8,10]
def hj(deg,base=62): o,i=divmod(deg,7); return base+12*o+HJ[i]
def reverb(x,sec=1.6,mix=.28):
    t=tt(sec); ir=rng.uniform(-1,1,len(t))*np.exp(-t*3.2); ir/=np.sqrt((ir**2).sum())
    import numpy.fft as F
    n=len(x)+len(ir); n2=1<<(n-1).bit_length(); out=np.zeros_like(x)
    for c in range(2): out[:,c]=np.real(F.irfft(F.rfft(x[:,c],n2)*F.rfft(ir,n2),n2))[:len(x)]
    return x*(1-mix)+out*mix*2.2
kicks=[]
def K(t,g=1.0): put(DR,kick(),t,g); kicks.append(t)
# ===== INTRO 0..BAR: shanai hijaz call + taiko
put(DR,taiko(1.2),0.0); put(FX,riser(1.8,.18),0.05)
for m in (50,57,62): put(PAD,sample('string_ensemble_1',m),0.0,g=.25,dur=BAR,fade=.3)
for i,(d,dt) in enumerate([(0,.0),(1,.22),(2,.44),(3,.66),(4,.9),(3,1.25),(2,1.45)]):
    put(MEL,sample('shanai',hj(d)),0.05+dt,g=.95,pan=-.15,dur=.5 if i<6 else .8)
# ===== HIT at BAR ("لا!")
put(FX,impact(1.0),BAR); put(DR,taiko(1.4),BAR); put(BS,sub808(38,1.6),BAR,g=.9)
for i in range(6): put(MEL,gzs(hj(7-i,50)),BAR+.05+i*.05,g=.45,pan=.25-i*.08,dur=1.0)
for s in range(8):
    tm=BAR+s*B/2
    if s in (0,3,4): put(DR,doum(),tm,.7)
    else: put(DR,tek(),tm,.45,pan=.2)
# ===== BUILD 2*BAR..4*BAR
riff=[0,2,4,5,4,2,1,0, 0,2,4,5,7,5,4,2]
for bar in range(2):
    t0=2*BAR+bar*BAR
    for b in range(4): K(t0+b*B,.85)
    for s in range(8):
        tm=t0+s*B/2; put(MEL,gzs(hj(riff[bar*8+s])),tm,g=.6,pan=(-.3 if s%2 else .3),dur=.42)
        if s in (0,3,4): put(DR,doum(),tm,.55)
        else: put(DR,tek(),tm,.4,pan=-.2)
    sub=16 if bar==0 else 32
    for h in range(sub if bar==1 else 16): put(DR,hat(),t0+h*BAR/(sub if bar==1 else 16),.5+ (.4*h/sub if bar==1 else 0),pan=.3)
for i in range(16): put(DR,snare(),3*BAR+i*B/4,.15+.75*(i/16)**1.5)
put(FX,riser(1.75,.32),3*BAR+.1)
for d in range(8): put(PAD,sample('lead_2_sawtooth',hj(d,50)),3*BAR+d*B/2,g=.08+.02*d,dur=B/2,fade=.02)
# ===== DROP 4*BAR..7*BAR
put(FX,impact(1.2),4*BAR); put(DR,taiko(1.5),4*BAR)
hook=[4,4,5,4,2,1,2,0, 4,5,7,8,7,5,4,5, 4,2,1,0,1,2,4,2]
bassp=[(38,0,1.0),(38,1.5,.5),(41,2,1.0),(36,3,.5),(37,3.5,.5)]   # D D F C Eb
for bar in range(3):
    t0=4*BAR+bar*BAR
    if bar>0: put(DR,taiko(.9),t0)
    for b in range(4):
        K(t0+b*B,1.0)
        if b in (1,3): put(DR,clap(),t0+b*B,.8); put(DR,snare(),t0+b*B,.35)
        put(DR,hat(True),t0+b*B+B/2,.4,pan=-.25)
    roll=bar==1
    for h in range(16 if not roll else 24): put(DR,hat(),t0+h*BAR/(16 if not roll else 24),.42,pan=.3)
    for s in range(8):
        tm=t0+s*B/2
        if s in (0,3,4,6): put(DR,doum(),tm,.45)
        else: put(DR,tek(),tm,.35,pan=-.25)
    for (m,beat,ln) in bassp: put(BS,sub808(m,ln*B*.95,glide_from=m+5 if beat==0 else None),t0+beat*B,g=.85)
    for s in range(8):
        m=hj(hook[bar*8+s]); tm=t0+s*B/2
        put(MEL,sample('shanai',m),tm,g=.42,pan=-.1,dur=B/2*.95,fade=.03)
        put(MEL,sample('lead_2_sawtooth',m),tm,g=.16,pan=.1,dur=B/2*.9,fade=.02)
        put(MEL,gzs(m-12),tm+B/4,g=.4,pan=(.4 if s%2 else -.4),dur=.3)
    for m in (50,53,57): put(PAD,sample('string_ensemble_1',m+12),t0,g=.14,dur=BAR,fade=.25)
# ===== OUTRO 7*BAR
put(FX,impact(1.0),7*BAR); put(DR,taiko(1.5),7*BAR); put(BS,sub808(38,2.5),7*BAR,g=.8)
for i,d in enumerate([0,1,2,3,4,5,6,7,8]): put(MEL,gzs(hj(d,50)),7*BAR+.05+i*.05,g=.45,pan=-.4+i*.1,dur=2.6)
put(MEL,sample('shanai',hj(4)),7*BAR+.6,g=.45,dur=2.0,fade=1.0); put(MEL,sample('shanai',hj(0)),7*BAR+1.6,g=.5,dur=2.4,fade=1.5)
for m in (50,57,62,66): put(PAD,sample('string_ensemble_1',m+12),7*BAR,g=.16,dur=3.6,fade=1.6)
# ===== sidechain pump on pad + bass + melody (ducks after each kick)
env=np.ones(N)
for k in kicks:
    i=int(k*SR); n=min(int(.32*SR),N-i); env[i:i+n]=np.minimum(env[i:i+n],1-.65*np.exp(-np.arange(n)/SR*9))
PAD*=env[:,None]; BS*=(1-(1-env)*.6)[:,None]
MEL=reverb(MEL,1.4,.3); PAD=reverb(PAD,2.0,.35)
# intro/build quieter so the drop hits
g=np.ones(N); i1=int(BAR*SR); i2=int(2*BAR*SR); i3=int(4*BAR*SR-.05*SR); g[:i1]=2.2; g[i1:i2]=.9; g[i2:i3]=np.linspace(.65,.9,i3-i2)
mix=(DR*1.0+BS*.9+MEL*.85+PAD*.8+FX*.8)*g[:,None]
mix=mix[:int(TOTAL*SR)]; mix=np.tanh(mix/np.max(np.abs(mix))*1.6)/np.tanh(1.6)*.92
sf.write('hype2_raw.wav',mix.astype(np.float32),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','hype2_raw.wav','-af','acompressor=threshold=-18dB:ratio=2.5:attack=8:release=100,volume=1.4,alimiter=limit=0.85,aresample=48000','hype.wav'],check=True)
print('ok')
