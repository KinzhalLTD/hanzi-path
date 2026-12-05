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

BPM=128.0; B=60/BPM; BAR=4*B; TOTAL=17.2; N=int(SR*(TOTAL+0.5)); L=np.zeros(N); R=np.zeros(N)
PENT=[50,53,55,57,60,62,65,67,69,72,74,77,79,81]   # D minor pentatonic
def noise_riser(t0,dur,g=.25):
    n=int(dur*SR); x=rng.uniform(-1,1,n); env=np.linspace(0,1,n)**2.2
    # brighten over time: mix raw with smoothed
    k=np.convolve(x,np.ones(30)/30,'same'); y=(k*(1-np.linspace(0,1,n))+x*np.linspace(0,1,n))*env*g
    put(np.stack([y,y],1),t0)
def impact(t0,g=1.0):
    n=int(1.6*SR); t=np.arange(n)/SR; boom=np.sin(2*np.pi*np.cumsum(40+60*np.exp(-t*12))/SR)*np.exp(-t*2.5)
    cr=rng.uniform(-1,1,n)*np.exp(-t*3.5)*.35
    y=(boom*.9+cr)*g; put(np.stack([y,y*0.97],1),t0)
def clap():
    n=int(.2*SR); x=rng.uniform(-1,1,n); env=np.exp(-np.arange(n)/SR*30); env[:int(.01*SR)]*=1.5
    y=np.convolve(x,[1,-.6],'same')*env*.5; return np.stack([y,y],1)
K=kick()
# --- intro (0..2 bars): guzheng glisses + riser; impact on "no!"
for i,m in enumerate([50,53,55,57,60,62,65,67,69,72]): gz(m,0.05+i*0.045,g=.55,pan=-.3+i*.06,dur=1.2)
impact(1.875,0.9)
for i,m in enumerate([72,69,67,65,62]): gz(m,2.0+i*0.06,g=.45,pan=.2,dur=1.0)
noise_riser(0.2,3.55,.12)
# --- build (bars 2-3): riff + kick, snare roll
riff=[62,65,67,69,72,69,67,65]
for bar in range(2):
    for s in range(8): gz(riff[s]+(0 if bar==0 else 0),3.75+bar*BAR+s*B/2,g=.6,pan=(-.25 if s%2 else .25),dur=.4)
    for b in range(4): put(K,3.75+bar*BAR+b*B,g=.8)
for i in range(16): put(clap(),3.75+BAR+i*B/4,g=.25+.6*i/16)
noise_riser(5.6,1.9,.22)
# --- drop at 7.5: 3 bars full
impact(7.5,1.1)
bass=[38,38,34,34,41,41,36,36]
hook=[74,72,69,67,69,72,74,77, 74,72,69,72,67,65,62,65, 69,72,74,72,69,67,65,62]
for bar in range(3):
    t0=7.5+bar*BAR
    for b in range(4):
        put(K,t0+b*B,g=1.0); put(hat(True),t0+b*B+B/2,g=.35)
        if b%2==1: put(clap(),t0+b*B,g=.7)
        for h8 in range(2): put(hat(),t0+b*B+h8*B/2+B/4,g=.25)
    for e in range(8):
        note('synth_bass_1',bass[(e+bar*2)%8],t0+e*B/2,g=.55,dur=B/2*.9,fade=.03)
        gz(hook[bar*8+e],t0+e*B/2,g=.7,pan=(-.2 if e%2 else .2),dur=.5)
    for m in CH[bar%4]: note('string_ensemble_1',m+12,t0,g=.12,dur=BAR,fade=.3)
# --- outro hit at 13.125 + gliss + tail
impact(13.125,1.0)
for m in [50,57,62,65]: note('string_ensemble_1',m+12,13.125,g=.18,dur=3.4,fade=1.2)
for i,m in enumerate([62,65,67,69,72,74,77,79]): gz(m,13.2+i*0.05,g=.5,pan=-.3+i*.08,dur=2.5)
gz(50,14.6,g=.6,dur=2.4); gz(62,14.6,g=.5,dur=2.4)
g=np.ones(N); i1=int(3.75*SR); i2=int(7.45*SR); g[:i1]=0.55; g[i1:i2]=np.linspace(.6,.85,i2-i1)
L*=g; R*=g
y=np.stack([L,R],1)[:int(TOTAL*SR)]
y=y/np.max(np.abs(y))*0.9
import soundfile as sf
sf.write('hype_raw.wav',y.astype(np.float32),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','hype_raw.wav','-af','acompressor=threshold=-16dB:ratio=3:attack=10:release=120,volume=2.2,alimiter=limit=0.89,aresample=48000','hype.wav'],check=True)
print('ok')
