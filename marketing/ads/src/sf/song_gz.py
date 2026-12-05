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
def put(x,t,g=1.0,pan=0.0,dur=None,fade=0.08):
    if dur: n=int(dur*SR); x=x[:n].copy(); fn=min(int(fade*SR),len(x)); x[-fn:]*=np.linspace(1,0,fn)[:,None]
    i=int(t*SR); n=min(len(x),N-i)
    if n<=0: return
    pan=max(-1.0,min(1.0,pan)); gl,gr=np.sqrt((1-pan)/2)*1.414,np.sqrt((1+pan)/2)*1.414
    L[i:i+n]+=x[:n,0]*g*gl; R[i:i+n]+=x[:n,1]*g*gr
def note(inst,m,t,g=1,pan=0,dur=None,fade=.08): put(sample(inst,m),t,g,pan,dur,fade)
# synth kick / hat / clap (layered under real drums)
def kick():
    t=np.arange(int(.45*SR))/SR; f=48+90*np.exp(-t*30); ph=2*np.pi*np.cumsum(f)/SR; s=np.sin(ph)*np.exp(-t*7)
    return np.stack([s,s],1)
rng=np.random.default_rng(1)
def hat(o=False):
    n=int((.18 if o else .05)*SR); x=rng.uniform(-1,1,n); x=np.diff(x,prepend=0)*np.exp(-np.arange(n)/SR*(18 if o else 70)); return np.stack([x,x],1)*.6
D=[50,52,53,55,57,58,60,62,64,65,67,69,70,72,74,76,77,79,81]   # D natural minor from D3
# chords per 4 beats: Dm Bb F C (i VI III VII)
CH=[[50,57,62,65],[46,53,58,62],[53,57,60,65],[48,55,60,64]]
ROOT=[38,34,41,36]
T0=3.2; END=T0+6*4.3   # 29.0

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
def gz(m,t,g=1,pan=0,v=1,dur=None,fade=.15): put(gzs(m,v),t,g,pan,dur,fade)
PENT=[38,41,43,45,48,50,53,55,57,60,62,65,67,69,72,74,77,79,81,84,86]
def gliss(a,b,t,step=.045,g=.5,pan0=-.5,up=True):
    ns=[m for m in PENT if a<=m<=b]; ns=ns if up else ns[::-1]
    for i,m in enumerate(ns): gz(m,t+i*step,g=g*(.7+.3*i/len(ns)),pan=pan0*(1-2*i/len(ns)),v=1)
    return t+len(ns)*step
def trem(m,t,d,g=.5,pan=0):
    k=0
    while k*0.07<d: gz(m,t+k*0.07,g=g*(1-.35*k*0.07/d)*(1 if k%2==0 else .8),pan=pan,dur=.35); k+=1
def grace(m,t,g=.6,pan=0):
    lower=max(x for x in PENT if x<m); gz(lower,t-.06,g=g*.45,pan=pan,dur=.15); gz(m,t,g=g,pan=pan)

CH=[[50,57,62,65],[53,57,60,65],[48,55,60,64],[45,57,62,64]]   # Dm F C Am(sus)
ROOT=[38,41,36,45]
T0=3.2; END=T0+6*4.3
# HOOK: big guzheng sweep up, taiko, then a sweep down into the beat
e=gliss(50,86,0.05,step=.05,g=.6,pan0=-.6)
note('taiko_drum',38,1.15,g=.9); note('timpani',38,1.15,g=.45); gz(38,1.15,g=.9,v=2 if (38,2) in GZ else 1)
trem(74,1.3,1.3,g=.45,pan=.3)
note('string_ensemble_1',50,1.1,g=.22,dur=2.2,fade=.8); note('string_ensemble_1',57,1.1,g=.18,dur=2.2,fade=.8)
gliss(62,86,T0-0.62,step=.048,g=.45,pan0=.5,up=False)
for k in range(3): note('taiko_drum',45 if k<2 else 50,T0-3*B/2+k*B/2,g=.35+.15*k)
melA=[(0,74,1),(1,72,.5),(1.5,69,.5),(2,67,1),(3,69,1),(4,72,.5),(4.5,74,.5),(5,77,1),(6,74,2)]
melB=[(0,79,.5),(.5,77,.5),(1,74,1),(2,72,.5),(2.5,69,.5),(3,67,1),(4,65,.5),(4.5,67,.5),(5,69,1),(6,62,2)]
for s in range(6):
    t=T0+s*4.3; full=s>=3
    note('taiko_drum',38,t,g=.85); note('timpani',38,t,g=.3); gz(38,t,g=.8)
    for half in range(2):
        c=CH[(s*2+half)%4]; r=ROOT[(s*2+half)%4]; th=t+half*4*B
        for m in c[1:]: note('string_ensemble_1',m,th,g=.11 if not full else .17,dur=4*B+.1,fade=.4,pan=(m%3-1)*.3)
        for bt,mm in [(0,r+12 if r<40 else r),(2,r+12 if r<40 else r)]: gz(mm,th+bt*B,g=.55,pan=-.2)
        note('acoustic_bass',r,th,g=.35,dur=2*B); note('acoustic_bass',r,th+2*B,g=.3,dur=2*B)
        arp=[c[0]+12,c[1]+12 if c[1]+12<=74 else c[1],c[2],c[1]+12 if c[1]+12<=74 else c[1]]
        for e8 in range(8): gz(arp[e8%4],th+e8*B/2,g=.26 if e8%2 else .32,pan=-.45,dur=.9)
        for bt in range(4):
            put(kick(),th+bt*B,g=.45 if bt in (0,2) else (.25 if full else 0))
            if bt in (1,3): note('taiko_drum',50,th+bt*B,g=.3,pan=.1)
            if full: put(hat(),th+bt*B+B/2,g=.09,pan=-.2)
    mel=melA if s%2==0 else melB
    for bt,m,d in mel:
        if full and d>=2: trem(m,t+bt*B,d*B*.95,g=.55,pan=.35)
        elif d>=1 and bt>0: grace(m,t+bt*B,g=.7,pan=.35)
        else: gz(m,t+bt*B,g=.7,pan=.35)
        if full and d<2: gz(m-12,t+bt*B,g=.25,pan=.1,dur=.8)
    if s in (2,5): gliss(62,86,t+4.3-0.6,step=.05,g=.42,pan0=.5,up=False)
# END: sweep, big hit, ringing chord
gliss(50,86,END,step=.04,g=.55,pan0=-.6)
note('taiko_drum',38,END,g=1.0); note('timpani',38,END,g=.6); put(kick(),END,g=.6); gz(38,END,g=.9)
for m in [50,57,62,65,69]: note('string_ensemble_1',m,END,g=.2,dur=5.2,fade=2.2)
note('choir_aahs',62,END+.1,g=.2,dur=5.0,fade=2.2)
trem(74,END+1.1,1.6,g=.4,pan=.2); gz(62,END+2.9,g=.6,pan=-.2); gz(50,END+2.9,g=.6)
note('tubular_bells',74,END+.05,g=.3)
# ---------- reverb (stereo convolution) ----------
irn=int(1.8*SR); t=np.arange(irn)/SR
def ir(): x=rng.normal(0,1,irn)*np.exp(-t*3.2); x[:int(.012*SR)]=0; return x/np.sqrt((x**2).sum())
from numpy.fft import rfft, irfft
def conv(x,h):
    n=1<<int(np.ceil(np.log2(len(x)+len(h)))); return irfft(rfft(x,n)*rfft(h,n),n)[:len(x)]
# lowpass the reverb send a bit
wl,wr=conv(L,ir()),conv(R,ir())
L2,R2=L+.30*wl,R+.30*wr
out=np.stack([L2,R2],1)[:int(TOTAL*SR)]
fn=int(1.2*SR); out[-fn:]*=np.linspace(1,0,fn)[:,None]
out/=np.abs(out).max()/0.9
w=wave.open('gz_raw.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print('ok BPM',round(BPM,2))
