import subprocess, sys
S='__ROOT__'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# (line, start, latest end)
P={  # (line, earliest start); lines play in order, never overlapping
 'speak':(f'{S}/hanzi-path-you-speak-chinese.mp4',[('s_hook_ar',0.12),('s_hook_zh',2.5),('s_tea_ar',4.3),('s_tea_zh',4.75),
   ('s_kf_ar',6.55),('s_kf_zh',7.2),('s_yy_ar',8.45),('s_yy_zh',9.2),('s_rest_ar',10.5),('end_zh',14.0),('soon_ar',15.6)],18.0),
 'beijing':(f'{S}/hanzi-path-story-beijing.mp4',[('b_hook_ar',0.12),('b_q_zh',4.85),('b_c1s_ar',6.5),('b_teach_zh',8.6),
   ('b_a_zh',11.15),('b_r_zh',13.0),('end_zh',15.6),('end2_ar',16.9)],20.4),
 'ar_story':(f'{S}/hanzi-path-story-ar_story.mp4',[('a_hook_zh',0.12),('a_q_ar',4.85),('a_c1_zh',6.7),('a_teach_ar',9.35),
   ('a_a_ar',11.25),('a_r_ar',13.2),('a_end_zh',15.9)],20.6),
 'p28':(f'{S}/hanzi-path-story-p28.mp4',[('p_n1_zh',0.9),('p_n2_zh',5.1),('p_n3_zh',9.0),('p_bab_ar',11.75),('p_n4_zh',13.1),('x_end_zh',16.8)],20.6),
 'rtl':(f'{S}/hanzi-path-story-rtl.mp4',[('t_n1_zh',1.5),('t_line_ar',4.5),('t_n2_zh',6.3),('t_n3_zh',8.9),('t_n4_zh',13.1),('x_end_zh',16.8)],20.6),
 'daily':(f'{S}/hanzi-path-story-daily.mp4',[('d_n1_zh',0.3),('d_n2_zh',5.0),('d_n3_zh',9.0),('d_n4_zh',11.9),('d_n5_zh',13.6),('x_end_zh',17.3)],21.6),
 'biz':(f'{S}/hanzi-path-story-biz.mp4',[('b2_n1_zh',0.4),('b2_n2_zh',5.9),('b2_n3_zh',8.9),('b2_n4_zh',13.1),('x_end_zh',16.9)],21.0),
 'brush':(f'{S}/hanzi-path-story-brush.mp4',[('r_n1_zh',1.0),('r_n2_zh',6.8),('r_n3_zh',10.3),('r_n4_zh',13.6),('x_end_zh',17.6)],21.4),
 'names':(f'{S}/hanzi-path-story-names.mp4',[('n_n1_zh',0.3),('n_n2a_zh',4.6),('n_n2b_zh',6.0),('n_n2c_zh',7.4),('n_n3_zh',10.3),('n_n4_zh',13.6),('x_end_zh',17.6)],21.4),
 'moon':(f'{S}/hanzi-path-story-moon.mp4',[('m_n1_zh',0.5),('m_n2_zh',6.6),('m_n3_zh',9.8),('m_n4_zh',13.6),('x_end_zh',17.6)],21.4),
 'light':(f'{S}/hanzi-path-story-light.mp4',[('l_n1_zh',0.3),('l_n2_zh',4.7),('l_n3_zh',9.1),('l_n4_zh',13.1),('x_end_zh',16.6)],21.0),
 'tones':(f'{S}/hanzi-path-story-tones.mp4',[('tn_seq_s',1.0),('tn_1_s',4.6),('tn_2_s',5.95),('tn_3_s',7.3),('tn_4_s',8.65),('tn_s_s',11.4)],22.0),
 'eq':(f'{S}/hanzi-path-story-eq.mp4',[('eq_mu_s',1.6),('eq_lin_s',5.7),('eq_sen_s',8.3),('eq_ming_s',9.9),('eq_xiu_s',11.7)],21.0),
 'riyadh':(f'{S}/hanzi-path-story-riyadh.mp4',[('r_hook_ar',0.12),('r_q_zh',4.85),('r_c1s_ar',6.8),('r_teach_zh',8.6),
   ('r_a_zh',11.15),('r_r_zh',13.45),('end_zh',15.9),('end2_ar',17.2)],20.8),
}
TEMPO={'a_a_ar':1.0,'a_teach_ar':1.0,'s_hook_ar':1.1,'s_hook_zh':1.08,'s_tea_ar':1.0}
name=sys.argv[1]; vid,pl,TOT=P[name]
import os, studio
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
STUDIO=set() if os.environ.get('NO_STUDIO') else studio.load(HERE)
print('studio clips:',len(STUDIO),'(Google Chirp 3 HD)' if STUDIO else '(none: using the open-source fallback voices; run scripts/ad_voice_cloudshell.sh for studio voices)')
inp=['-i',f'{S}/sf/gz.wav']; fl=[]; labels=[]
prev=0
pl=[x for x in pl if os.path.exists(f'trim/{x[0]}.wav')]
for i,(k,st) in enumerate(pl):
    f=f'trim/{k}.wav'; tempo=1.0 if k in STUDIO else TEMPO.get(k,1.04 if k.endswith('_ar') else 1.0); d=dur(f)/tempo; st=max(st,prev+0.08); prev=st+d
    if prev>TOT-0.1: print('!! OVER 18s',k,prev)
    print(f'{k:11} {st:5.2f} - {st+d:5.2f}')
    inp+=['-i',f]; j=i+1
    fl.append(f"[{j}:a]atempo={tempo:.3f},acompressor=threshold=-20dB:ratio=3:attack=5:release=80,equalizer=f=3000:t=q:w=1:g=2,volume=1.0,adelay={int(st*1000)}|{int(st*1000)}[v{i}]"); labels.append(f'[v{i}]')
fl.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0,aformat=channel_layouts=stereo,aresample=48000,loudnorm=I=-14:TP=-1.5,aresample=48000,asplit[vo][sc]")
fl.append(f"[0:a]atrim={34.6-TOT:.2f}:34.6,asetpts=PTS-STARTPTS,aresample=48000,volume=0.75[mu]")
fl.append("[mu][sc]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=400:makeup=1[duck]")
fl.append("[duck][vo]amix=inputs=2:normalize=0,alimiter=limit=0.95,aresample=48000[out]")
out=f'{S}/hanzi-path-{name}-voice.mp4'
import os
if os.environ.get('MUONLY'):
    fl[-1]=fl[-1].replace('[duck][vo]amix=inputs=2:normalize=0,alimiter=limit=0.95,aresample=48000[out]','[vo]anullsink;[duck]anull[out]')
    subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fl),'-map','[out]','-t',str(TOT),f'mu_{name}.wav'],check=True); sys.exit()
if os.environ.get('VOONLY'):
    fl[-1]=fl[-1].replace('[duck][vo]amix=inputs=2:normalize=0,alimiter=limit=0.95,aresample=48000[out]','[duck]anullsink;[vo]anull[out]')
    subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fl),'-map','[out]','-t',str(TOT),f'vo_{name}.wav'],check=True); sys.exit()
subprocess.run(['ffmpeg','-v','error','-y']+inp+['-i',vid,'-filter_complex',';'.join(fl),'-map',f'{len(inp)//2}:v','-map','[out]','-c:v','copy','-c:a','aac','-ar','48000','-b:a','256k','-t',str(TOT),'-movflags','+faststart',out],check=True)
# shared copy
subprocess.run(['ffmpeg','-v','error','-y','-i',out,'-c:v','libx264','-crf','23','-preset','veryfast','-c:a','copy','-movflags','+faststart',out.replace('.mp4','-share.mp4')],check=True)
print('done',out)
