"""Tight cut-downs (10-12 s) with the voice rebuilt on the new timeline: (segments on the source video, lines placed on the cut)."""
import subprocess, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); S=os.path.dirname(HERE); os.chdir(HERE)
C={'rtl':([(1.4,3.8),(5.7,8.15),(13.0,14.9),(16.6,19.4)],[('t_n1_zh',0.1),('t_n2_zh',2.45),('t_n4_zh',4.95),('x_end2_zh',7.1)]),
 'light':([(0.2,3.2),(4.6,8.3),(13.0,15.2),(16.6,19.4)],[('l_n1_zh',0.1),('l_n2_zh',3.1),('l_n4_zh',6.8),('x_end2_zh',9.25)]),
 'biz':([(0.3,3.7),(4.6,8.7),(13.0,15.2),(16.6,19.4)],[('b2_n1_zh',0.1),('b2_n2_zh',4.6),('b2_n4_zh',7.6),('x_end2_zh',10.05)]),
 'daily':([(0.2,2.8),(8.6,10.95),(13.4,16.2),(17.2,20.0)],[('d_n1_zh',0.1),('d_n3s_zh',2.65),('d_n5_zh',5.05),('x_end2_zh',8.1)])}
def run(ad):
    segs,lines=C[ad]; L=sum(b-a for a,b in segs); src=f'{S}/hanzi-path-story-{ad}.mp4'
    inp=['-i',src,'-i',f'{S}/sf/gz.wav']+sum((['-i',f'trim/{k}.wav'] for k,_ in lines),[])
    fl=[f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}]' for i,(a,b) in enumerate(segs)]
    fl.append(''.join(f'[v{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=1:a=0[v]')
    for j,(k,t0) in enumerate(lines):
        fl.append(f'[{j+2}:a]acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3000:t=q:w=1:g=2,adelay={int(t0*1000)}|{int(t0*1000)}[l{j}]')
    fl.append(''.join(f'[l{j}]' for j in range(len(lines)))+f'amix=inputs={len(lines)}:normalize=0,aformat=channel_layouts=stereo,aresample=48000,loudnorm=I=-14:TP=-1.5,aresample=48000,asplit[vo][sc]')
    fl.append(f'[1:a]atrim={34.6-L:.2f}:34.6,asetpts=PTS-STARTPTS,aresample=48000,volume=0.75,afade=t=out:st={L-0.6:.2f}:d=0.6[mu]')
    fl.append('[mu][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350:makeup=1[duck];[duck][vo]amix=inputs=2:normalize=0,alimiter=limit=0.95,aresample=48000[out]')
    out=f'{S}/hanzi-path-{ad}-short.mp4'
    subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fl),'-map','[v]','-map','[out]','-t',f'{L:.2f}','-c:v','libx264','-crf','20','-preset','veryfast','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart',out],check=True)
    print(ad, round(L,2),'s', out)
if __name__=='__main__':
    for ad in sys.argv[1:]: run(ad)
