import numpy as np, soundfile as sf, subprocess
SR=44100; BPM=130.0; B=60/BPM; BAR=4*B; TOTAL=18.0; N=int(SR*(TOTAL+1.0)); rng=np.random.default_rng(11)
def tt(d): return np.arange(int(d*SR))/SR
def bus(): return np.zeros(N)
DR,BS,CB,FX=bus(),bus(),bus(),bus()
def put(buf,x,t,g=1.0):
    i=int(t*SR); n=min(len(x),N-i)
    if n>0: buf[i:i+n]+=x[:n]*g
def sq(f,t): return np.sign(np.sin(2*np.pi*f*t))
def cowbell(m,d=.35):
    t=tt(d); f=440*2**((m-69)/12); x=.6*sq(f,t)+.4*sq(f*1.48,t)
    x=x-np.convolve(x,np.ones(12)/12,'same'); return x*np.exp(-t*9)*.5
def kick():
    t=tt(.4); f=50+140*np.exp(-t*40); return np.tanh(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7)*2.2+rng.uniform(-1,1,len(t))*np.exp(-t*500)*.4)
def snare():
    t=tt(.3); n=np.diff(rng.uniform(-1,1,len(t)),prepend=0)*np.exp(-t*14); tone=np.sin(2*np.pi*200*t)*np.exp(-t*30)
    return np.tanh((n+tone*.6)*1.8)*.8
def hat(o=False): t=tt(.15 if o else .04); x=np.diff(np.diff(rng.uniform(-1,1,len(t)),prepend=0),prepend=0)*np.exp(-t*(20 if o else 100)); return x*.3
def b808(m,d,slide=None):
    t=tt(d); f0=440*2**((m-69)/12); f=np.full(len(t),f0)
    if slide is not None: f=f0+(440*2**((slide-69)/12)-f0)*np.clip((t-d*.55)/(d*.35),0,1)
    y=np.sin(2*np.pi*np.cumsum(f)/SR); env=np.minimum(1,t/.004)*np.exp(-t*.9); return np.tanh(y*env*3.2)*.75
def riser(d,g=.3): t=tt(d); p=t/d; n=rng.uniform(-1,1,len(t)); return (n*p**2*.5+np.sin(2*np.pi*np.cumsum(300+2200*p**2)/SR)*p**2*.4)*g
def impact(g=1): t=tt(1.6); return np.tanh((np.sin(2*np.pi*np.cumsum(40+80*np.exp(-t*10))/SR)*np.exp(-t*2.4)+np.diff(rng.uniform(-1,1,len(t)),prepend=0)*np.exp(-t*3)*.6)*1.5)*g
HJ=[0,1,4,5,7,8,10]                         # D Hijaz: D Eb F# G A Bb C
def hj(d,base=74): o,i=divmod(d,7); return base+12*o+HJ[i]
mel=[0,0,3,2, 1,1,0,-1, 4,4,5,4, 3,2,1,0]  # 16 x 8ths = 2 bars
def mel_note(d): return hj(d) if d>=0 else hj(6,62)
kicks=[]
def K(t,g=1): put(DR,kick(),t,g); kicks.append(t)
# intro bar 0: cowbell melody filtered + riser
for s in range(8): put(CB,cowbell(mel_note(mel[s])),s*B/2,.9); put(DR,hat(),s*B/2,.45)
for kt in (0,2*B): put(DR,kick(),kt,.6)
put(FX,riser(BAR,.25),0)
put(FX,impact(.9),BAR)
for bar in range(1,10):
    t0=bar*BAR; drop=bar>=1
    for s in range(8):
        d=mel[((bar-1)%2)*8+s]; put(CB,cowbell(mel_note(d)),t0+s*B/2,.55 if bar<7 else .6)
    # phonk drums: kick on 1, 2.75, 3.5 ; snare on 3 (half-time) ; hats 1/8 with triplet rolls
    for kt in (0,1.75*B,2.5*B): K(t0+kt,1.0)
    put(DR,snare(),t0+2*B,.9)
    if bar%2==0: put(DR,snare(),t0+3.75*B,.35)
    roll = bar in (3,6)
    for h in range(8): put(DR,hat(),t0+h*B/2,.5)
    if roll:
        for h in range(6): put(DR,hat(),t0+3*B+h*B/6,.4)
    # 808: D D Bb C with slides
    put(BS,b808(38,B*1.7),t0)
    put(BS,b808(38,B*0.7,slide=46),t0+1.75*B)
    put(BS,b808(46 if bar%2 else 48,B*1.5,slide=38),t0+2.5*B)
put(FX,riser(BAR*.95,.3),6*BAR+.05); put(FX,impact(1.1),7*BAR); put(FX,impact(.8),8*BAR)
# outro after 8*BAR+BAR: cowbell echo

# sidechain the 808 a touch & cowbell from kick
env=np.ones(N)
for k in kicks:
    i=int(k*SR); n=min(int(.2*SR),N-i); env[i:i+n]=np.minimum(env[i:i+n],1-.45*np.exp(-np.arange(n)/SR*12))
CB*=env
# reverb on cowbell
t=tt(1.2); ir=rng.uniform(-1,1,len(t))*np.exp(-t*4); ir/=np.sqrt((ir**2).sum())
import numpy.fft as F
n2=1<<(N+len(ir)).bit_length(); wet=np.real(F.irfft(F.rfft(CB,n2)*F.rfft(ir,n2),n2))[:N]; CB=CB*.8+wet*.35
mix=DR*1.0+BS*.95+CB*.85+FX*.8
g=np.ones(N); g[:int(BAR*SR)]=1.0; mix*=g
mix=mix[:int(TOTAL*SR)]; mix=np.tanh(mix/np.max(np.abs(mix))*1.8)/np.tanh(1.8)*.92
st=np.stack([mix,mix],1)
# slight stereo width on cowbell via delay
d=int(.012*SR); st[d:,1]=st[d:,1]*.9+st[:-d,1]*.1
sf.write('phonk_raw.wav',st.astype(np.float32),SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','phonk_raw.wav','-af','acompressor=threshold=-18dB:ratio=2.5:attack=8:release=100,volume=1.4,alimiter=limit=0.85,aresample=48000','phonk.wav'],check=True)
print('ok')
