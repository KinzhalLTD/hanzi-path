"""Youth ads v2 (stage9): Canva 3D characters + neon street, realistic iPhone, real app screens. Usage: python3 make9.py AD [stills]"""
import sys, json, os, subprocess, asyncio, glob
S='__ROOT__'; R='__REPO__'
AD=sys.argv[1]; STILLS=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
V1=f'{S}/vid/out/hp_ar'; V2=f'{S}/vid/out/hp_ar2'
FR=[f'{V2}/9_vo',f'{V2}/1_home',f'{V2}/2_word',f'{V1}/3_lesson',f'{V2}/8_ba',f'{V2}/6_write',f'{V2}/7_culture',f'{V1}/5_talk']
D=f'{S}/ad5/'
ADS={
 'yo_ar':dict(aud='ar',bpm=130,total=18.46,music='phonk',
   img=dict(bg=D+'riyadh_s.jpg',h1=D+'saudi_y1_c.png',h2=D+'saudi_y2_c.png',av=D+'chinese_y2_c.png'),
   glow='rgba(255,46,136,.85)',glow2='rgba(0,209,255,.85)',glowA='rgba(255,46,136,.4)',h1x=-60,h2x=470,endHx=-200,endHr=-4,qx=[640,780,900],
   notif=dict(name='小林 🇨🇳',when='الآن',txt='我们去哪儿？😄',avBg='#ffe3ec,#ffd1a8'),
   hook1='صاحبك الصيني أرسل لك 👀',hook1hi=[1,2],hook2='وش يقول؟! 😳',
   chat1=dict(name='小林 · شياو لين',status='متصل الآن',avBg='#ffe3ec,#ffd1a8',ph='اكتب رسالة…',msgs=[dict(txt='我们去哪儿？😄',sub='wǒmen qù nǎr?',t=0)],typing=None),
   c2a='ولا تعرف ترد؟ 😶',c2b='افتح مسار هانزي 👇',c2bhi=[1,2],c2pill='الحل بجيبك 📱',
   appName='مسار هانزي',vo0=20,voN=66,zoom=1.12,cardY=200,ringY=478,ringH=316,sayY=1330,
   c3a='جمل جاهزة لكل موقف',c3b='我们去吃饭吧！',c3bhi=[0],c3bFont='Sans,Emoji',c3c='يلا نروح ناكل! 🍜',c3say='🔊 اسمعها وانطقها صح',
   chat2=dict(name='小林 · شياو لين',status='متصل الآن',avBg='#ffe3ec,#ffd1a8',ph='اكتب رسالة…',
     msgs=[dict(txt='我们去哪儿？😄',sub='wǒmen qù nǎr?',t=-1),dict(me=1,txt='我们去吃饭吧！🍜',sub='wǒmen qù chīfàn ba!',t=.05),dict(txt='你的中文说得真好！🔥',sub='nǐ de Zhōngwén shuō de zhēn hǎo!',t=1.45,size=52)],typing=[.55,1.45]),
   c4a='أرسل ✅',c4b='صينيتك ممتازة! 🔥',c4bhi=[0],c4pill='أنا؟ طبعًا 😎',c4px=720,
   mont=[dict(f=2,at=1.4,l='+٥٠٠٠ كلمة HSK 📚',c='#FF2E88'),dict(f=4,at=2.6,l='القواعد بالعربي ✍️',c='#7B2CFF'),dict(f=3,at=3.3,l='النغمات الأربع 🎵',c='#00A3FF'),dict(f=5,at=4.6,l='اكتب الحرف بيدك 🖌️',c='#E0245E'),
         dict(f=6,at=5.0,l='ثقافة الصين 🏮',c='#D4880F'),dict(f=7,at=2.8,l='محادثات حقيقية 💬',c='#0FA37F'),dict(f=1,at=.2,l='امتحان HSK تجريبي 📝',c='#FF5A1F'),dict(f=2,at=.3,l='نطق بصوت استوديو 🔊',c='#C2185B')],
   endH='مسار هانزي',endFont='Cairo,Emoji',endP='تعلّم الصينية بالعربية',endPFont='Cairo,Emoji',endPill='قريبًا على متجر آبل 🔥'),
 'yo_zh':dict(aud='zh',bpm=130,total=18.46,music='phonk',s3mock=1,
   img=dict(bg=D+'beijing_s.jpg',h1=D+'chinese_y1_c.png',h2=D+'chinese_y2_c.png',av=D+'saudi_y2_c.png'),
   glow='rgba(0,209,255,.85)',glow2='rgba(255,46,136,.85)',glowA='rgba(0,209,255,.4)',h1x=-60,h2x=470,endHx=-200,endHr=-4,qx=[640,780,900],
   notif=dict(name='سعود 🇸🇦',when='刚刚',txt='إِلَى أَيْنَ نَذْهَبُ؟ 😄',rtl=1,avBg='#e3fff0,#b8f0ff'),
   hook1='沙特朋友 给你发消息 👀',hook1hi=[0],hook2='他说 啥？！😳',hookSize=96,
   chat1=dict(name='سعود · 沙特朋友',status='在线',avBg='#e3fff0,#b8f0ff',ph='发消息…',msgs=[dict(txt='إِلَى أَيْنَ نَذْهَبُ؟ 😄',rtl=1,sub='ilā ayna nadh-hab? · 我们去哪儿？',t=0)],typing=None),
   c2a='完全 看不懂？😶',c2b='打开 汉字之路 👇',c2bhi=[1],c2pill='答案就在 手机里 📱',
   appName='汉字之路 · 阿拉伯语课程',zoom=1.12,cardY=200,ringY=466,ringH=322,sayY=1330,
   c3a='每个场景 都有现成句子',c3b='هَيَّا نَتَغَدَّى!',c3bhi=[0],c3bFont='Cairo,Emoji',c3bRtl=True,c3c='我们去吃午饭吧！🍽️',c3say='🔊 听一听，跟着读',
   chat2=dict(name='سعود · 沙特朋友',status='在线',avBg='#e3fff0,#b8f0ff',ph='发消息…',
     msgs=[dict(txt='إِلَى أَيْنَ نَذْهَبُ؟ 😄',rtl=1,sub='我们去哪儿？',t=-1),dict(me=1,txt='هَيَّا نَتَغَدَّى! 🍽️',rtl=1,sub='hayyā nataghaddā!',t=.05),dict(txt='مَا شَاءَ اللّٰه! عَرَبِيَّتُكَ مُمْتَازَة 🔥',rtl=1,sub='天哪！你的阿拉伯语太棒了！',t=1.45,size=50)],typing=[.55,1.45]),
   c4a='发送 ✅',c4b='他夸我 阿拉伯语棒！🔥',c4bhi=[2],c4pill='那当然 😎',c4px=720,
   mont=[dict(mock='trace',l='28个字母 一笔一画 ✍️',c='#FF2E88'),dict(mock='word',l='常用词 + 标准发音 🔊',c='#7B2CFF'),dict(mock='rtl',l='从右往左读 ↩️',c='#00A3FF'),dict(mock='quiz',l='趣味测验 🎯',c='#0FA37F'),
         dict(mock='chat',l='情景对话 💬',c='#D4880F'),dict(mock='trace',l='手写练习 🖌️',c='#E0245E'),dict(mock='word',l='中文讲解 📖',c='#FF5A1F'),dict(mock='quiz',l='每天几分钟 ⏱️',c='#C2185B')],
   endH='阿拉伯语课程',endFont='Sans,Emoji',endP='用中文学阿拉伯语 · 界面预览',endPFont='Sans,Emoji',endPill='即将上线 🔥'),
}
A=ADS[AD]; frames=[sorted(glob.glob(d+'/*.jpg')) for d in FR]
html=open(f'{S}/ad5/stage9.html').read().replace('__ROOT__',S).replace('__REPO__',R).replace('DATA',json.dumps(dict(t=A,frames=frames),ensure_ascii=False))
run=f'{S}/ad5/stage9_run_{AD}.html'; open(run,'w').write(html)
from playwright.async_api import async_playwright
TOTAL=A['total']; BAR=4*60/A['bpm']; SEG=[('a',0,BAR),('b',BAR,2*BAR),('c',2*BAR,4*BAR),('d',4*BAR,6*BAR),('e',6*BAR,8*BAR),('f',8*BAR,TOTAL)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--force-gpu-mem-available-mb=4096','--disable-gpu-rasterization']); pg=await b.new_page(viewport={'width':1080,'height':1920}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file://'+run); await pg.evaluate('document.fonts.ready'); await pg.evaluate('Promise.all(PRE.map(i=>i.decode().catch(()=>{})))'); await pg.wait_for_timeout(800)
        if STILLS:
            for t in STILLS:
                await pg.evaluate(f'render({t})'); await pg.wait_for_timeout(60); await pg.screenshot(path=f'{S}/ad5/s9_{AD}_{t}.jpg',type='jpeg',quality=88)
            print('errors',errs); await b.close(); return
        os.makedirs(f'{S}/ad5/seg9_{AD}',exist_ok=True)
        for name,a,z in [x for x in SEG if not os.environ.get('ONLY') or x[0] in os.environ['ONLY']]:
            n=round((z-a)*30); out=f'{S}/ad5/seg9_{AD}/{name}.mp4'; tmp=out[:-4]+'.tmp.mp4'
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-r','30',tmp],stdin=subprocess.PIPE)
            for j in range(n):
                await pg.evaluate(f'render({a+j/30:.5f})'); ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
            ff.stdin.close(); assert ff.wait()==0; os.replace(tmp,out)
        print('errors',errs); await b.close()
    if os.environ.get('NOCAT'): return
    lst=f'{S}/ad5/l9_{AD}.txt'; open(lst,'w').write(''.join(f"file '{S}/ad5/seg9_{AD}/{n}.mp4'\n" for n,_,_ in SEG))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',lst,'-c','copy',f'{S}/ad5/v9_{AD}.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ad5/v9_{AD}.mp4','-t',str(TOTAL),'-i',f"{S}/sf/{A['music']}.wav",'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{S}/hanzi-path-story-{AD}.mp4'],check=True)
    print('done')
asyncio.run(main())
