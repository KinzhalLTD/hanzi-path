"""Short cut-downs (10-15 s) of the finished ads: picks the hook, the key idea, the app scene and the end card,
re-lays a continuous guzheng bed under the cut voice track (ducked), and writes hanzi-path-<ad>-short.mp4."""
import subprocess, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(HERE); os.chdir(HERE)
CUTS={'brush':[(0.0,4.6),(6.4,9.4),(13.5,16.75),(17.5,21.3)],
 'names':[(0.2,3.2),(4.5,8.4),(13.5,16.0),(17.5,21.3)],
 'moon':[(0.4,4.0),(6.5,9.5),(13.5,16.1),(17.5,21.3)],
 'p28':[(0.8,4.1),(5.0,8.0),(13.0,15.1),(16.7,20.5)],
 'rtl':[(1.4,3.8),(6.2,8.7),(13.0,14.9),(16.7,20.5)],
 'light':[(0.2,3.2),(4.6,8.3),(13.0,15.2),(16.5,20.3)],
 'daily':[(0.2,2.8),(4.9,7.25),(8.9,11.9),(14.0,16.6),(17.2,21.0)],
 'biz':[(0.3,3.7),(4.6,8.7),(13.0,15.2),(16.8,20.6)],
 'tones':[(0.4,3.8),(4.3,9.3),(11.2,13.4),(13.9,15.9),(16.8,19.6)],
 'eq':[(0.8,4.0),(4.6,8.4),(8.7,12.6),(13.0,15.0),(16.2,19.0)]}
def run(ad, voiced):
    segs=CUTS[ad]; src=f'{S}/hanzi-path-story-{ad}.mp4'; L=sum(b-a for a,b in segs)
    fl=[]; 
    for i,(a,b) in enumerate(segs): fl.append(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}]')
    fl.append(''.join(f'[v{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=1:a=0[v]')
    inputs=['-i',src,'-i',f'{S}/sf/gz.wav']
    fl.append(f'[1:a]atrim={34.6-L:.2f}:34.6,asetpts=PTS-STARTPTS,aresample=48000,volume=0.75,afade=t=out:st={L-0.6:.2f}:d=0.6[mu]')
    if voiced:
        inputs+=['-i',f'vo_{ad}.wav']
        for i,(a,b) in enumerate(segs): fl.append(f'[2:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={b-a-0.05:.2f}:d=0.05[a{i}]')
        fl.append(''.join(f'[a{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=0:a=1,aresample=48000,asplit[vo][sc]')
        fl.append('[mu][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350:makeup=1[duck];[duck][vo]amix=inputs=2:normalize=0,alimiter=limit=0.95,aresample=48000[out]')
    else: fl.append('[mu]anull[out]')
    out=f'{S}/hanzi-path-{ad}-short.mp4'
    subprocess.run(['ffmpeg','-v','error','-y']+inputs+['-filter_complex',';'.join(fl),'-map','[v]','-map','[out]','-c:v','libx264','-crf','20','-preset','veryfast','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',out],check=True)
    print(ad, round(L,1),'s ->',out)
if __name__=='__main__':
    for ad in sys.argv[1:]: run(ad, ad not in ('tones','eq'))
