"""Premium global ad (stagep): Apple-style product film + Canva photoreal scenes. Usage: python3 makep.py AD [stills]"""
import sys, json, os, re, subprocess, asyncio, glob
S='__ROOT__'; R='__REPO__'
AD=sys.argv[1]; STILLS=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
V1=f'{S}/vid/out/hp_ar'; V2=f'{S}/vid/out/hp_ar2'; D=f'{S}/ad5/'; P=f'{S}/prem/'
FR=[f'{V2}/2_word',f'{V2}/12_banquet',f'{V2}/11_spring',f'{V1}/3_lesson',f'{V1}/5_talk',f'{V2}/8_ba',f'{V2}/6_write']
B=60/111.6; BAR=4*B
RECT=dict(x=322,y=466,w=441,h=915,r=56)
def sc(k,b0,b1,**kw): return dict(k=k,t0=round(b0*BAR,3),t1=round(b1*BAR,3),**kw)
ADS={
 'prem_ar':dict(aud='ar',total=round(9*BAR+.6,2),music='gz',screenRect=RECT,endFont='Plex',endH='مسار هانزي',endP='تعلّم الصينية بالعربية',endS='قريبًا على متجر آبل',
   img=dict(a=P+'riyadh.jpg',b=P+'shanghai.jpg',c=P+'saudi_cafe.jpg',hands=P+'hands.jpg'),
   scenes=[sc('plate',0,2,img='a',mv=dict(s0=1.04,s1=1.14,y0=10,y1=-30),lines=[dict(txt='من الرياض…',y=300,at=.9,size=92,w=300)]),
           sc('plate',2,3,img='b',leak=1,mv=dict(s0=1.12,s1=1.04,x0=-20,x1=20),lines=[dict(txt='…إلى شنغهاي.',y=300,at=.25,size=92,w=300)]),
           sc('plate',3,4,img='c',leak=1,mv=dict(s0=1.05,s1=1.15,y0=0,y1=-20),lines=[dict(txt='تعلّم الصينية',y=1430,at=.2,size=84,w=300),dict(txt='بلغتك أنت.',y=1550,at=.55,size=84,w=500,col='#E8C27A')]),
           sc('studio',4,6,screens=[dict(f=0,at=1.2,l='كلمات HSK من 1 إلى 6'),dict(f=1,at=15.0,l='محادثات من الحياة والعمل'),dict(f=2,at=2.0,l='ثقافة الصين وأعيادها')],tag='نطق بصوت استوديو · شرح بالعربية'),
           sc('hands',6,8,f=3,at=2.0,lines=[dict(txt='كل يوم… بضع دقائق.',y=200,at=.4,size=78,w=300),dict(txt='والصينية تصبح لغتك.',y=1580,at=1.4,size=70,w=300,col='#E8C27A')]),
           sc('end',8,9.3)]),
}

ADS['prem_zh']=dict(aud='zh',total=ADS['prem_ar']['total'],music='gz',screenRect=RECT,endFont='Serif',endH='阿拉伯语课程',endP='用中文学阿拉伯语',endS='界面预览 · 即将上线',
   img=dict(a=P+'shanghai.jpg',b=P+'riyadh.jpg',c=P+'chinese_cafe.jpg',hands=P+'hands.jpg'),
   scenes=[sc('plate',0,2,img='a',mv=dict(s0=1.04,s1=1.14,y0=10,y1=-30),lines=[dict(txt='从上海……',y=300,at=.9,size=92,w=300)]),
           sc('plate',2,4,img='b',leak=1,mv=dict(s0=1.14,s1=1.02,x0=-20,x1=20,y0=-20,y1=20),lines=[dict(txt='……到利雅得。',y=300,at=.25,size=92,w=300),dict(txt='用中文',y=1430,at=2.3,size=84,w=300),dict(txt='学阿拉伯语。',y=1550,at=2.65,size=84,w=500,col='#E8C27A')]),
           sc('studio',4,6,screens=[dict(mock='trace',l='二十八个字母，一笔一画'),dict(mock='word',l='常用词汇 · 标准发音'),dict(mock='chat',l='情景对话 · 中文讲解')],tag='界面预览 · 即将上线'),
           sc('hands',6,8,mock='phrase',lines=[dict(txt='每天几分钟……',y=200,at=.4,size=78,w=300),dict(txt='阿拉伯语，越学越近。',y=1580,at=1.4,size=70,w=300,col='#E8C27A')]),
           sc('end',8,9.3)])
A=ADS[AD]; frames=[sorted(glob.glob(d+'/*.jpg')) for d in FR]
s9=open(f'{S}/ad5/stage9.html').read()
def grab(name):
    i=s9.index(name); j=s9.index('\n}',i) if False else None
    return i
# copy helper functions from stage9 (iphone, statusBar, appScreen, MK, mTop, aCard, mockScreen)
start=s9.index('// ---------- realistic iPhone'); end=s9.index('// dark-mode messenger')
h1=s9[start:end]
start=s9.index('// ---------- Arabic-course preview screens'); end=s9.index('// ---------- summit:')
h2=s9[start:end]
html=open(f'{S}/ad5/stagep.html').read().replace('/*HELPERS*/',h1+h2).replace('__ROOT__',S).replace('__REPO__',R).replace('DATA',json.dumps(dict(t=A,frames=frames),ensure_ascii=False))
run=f'{S}/ad5/stagep_run_{AD}.html'; open(run,'w').write(html)
from playwright.async_api import async_playwright
TOTAL=A['total']; SEG=[('a',0,4*BAR),('b',4*BAR,8*BAR),('c',8*BAR,TOTAL)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1080,'height':1920}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file://'+run); await pg.evaluate('document.fonts.ready'); await pg.evaluate('Promise.all(PRE.map(i=>i.decode().catch(()=>{})))'); await pg.wait_for_timeout(800)
        if STILLS:
            for t in STILLS:
                await pg.evaluate(f'render({t})'); await pg.wait_for_timeout(60); await pg.screenshot(path=f'{S}/ad5/sp_{AD}_{t}.jpg',type='jpeg',quality=88)
            print('errors',errs); await b.close(); return
        os.makedirs(f'{S}/ad5/segp_{AD}',exist_ok=True)
        for name,a,z in [x for x in SEG if not os.environ.get('ONLY') or x[0] in os.environ['ONLY']]:
            n=round((z-a)*30); out=f'{S}/ad5/segp_{AD}/{name}.mp4'; tmp=out[:-4]+'.tmp.mp4'
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-r','30',tmp],stdin=subprocess.PIPE)
            for j in range(n):
                await pg.evaluate(f'render({a+j/30:.5f})'); ff.stdin.write(await pg.screenshot(type='jpeg',quality=93))
            ff.stdin.close(); assert ff.wait()==0; os.replace(tmp,out)
        print('errors',errs); await b.close()
    if os.environ.get('NOCAT'): return
    lst=f'{S}/ad5/lp_{AD}.txt'; open(lst,'w').write(''.join(f"file '{S}/ad5/segp_{AD}/{n}.mp4'\n" for n,_,_ in SEG))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-c','copy',f'{S}/ad5/vp_{AD}.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ad5/vp_{AD}.mp4','-i',f"{S}/sf/{A['music']}.wav",'-filter_complex',f"[1:a]atrim=0:{TOTAL},afade=t=in:d=0.8,afade=t=out:st={TOTAL-1.6:.2f}:d=1.6,loudnorm=I=-16:TP=-1.5,aresample=48000[a]",'-map','0:v','-map','[a]','-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{S}/hanzi-path-{AD}.mp4'],check=True)
    print('done')
asyncio.run(main())
