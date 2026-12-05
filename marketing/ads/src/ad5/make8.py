import sys, json, os, subprocess, asyncio
S='__ROOT__'
AD=sys.argv[1]
STILLS=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
import glob
REPO_STROKES='__REPO__/out/strokes.json'
V=f'{S}/vid/out/hp_ar'
END=dict(endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا على <bdi>App Store</bdi> · <bdi>即将上线</bdi>')
ADS={
 'p28':dict(ad='p28',endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[4.3,8.6,12.9,16.0],total=20.6),
 'daily':dict(ad='daily',phoneZoom=1.13,endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[4.3,8.6,13.4,16.6],total=21.6),
 'biz':dict(ad='biz',phoneZoom=1.13,endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[4.3,8.6,12.9,16.0],total=21.0),
 'brush':dict(ad='brush',endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[5.0,9.6,13.4,16.4],total=21.4),
 'names':dict(ad='names',endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[4.3,9.6,13.4,16.4],total=21.4),
 'moon':dict(ad='moon',endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[4.6,9.2,13.4,16.4],total=21.4),
 'tones':dict(ad='tones',endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا على <bdi>App Store</bdi> · <bdi>即将上线</bdi>',frames='3_lesson',tl=[4.3,10.6,13.6,16.8],total=22.0),
 'eq':dict(ad='eq',endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا على <bdi>App Store</bdi> · <bdi>即将上线</bdi>',frames='2_word',tl=[4.3,8.6,12.9,16.0],total=21.0),
 'light':dict(ad='light',phoneZoom=1.13,endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[4.3,8.6,12.9,16.0],total=21.0),
 'quiz_ar':dict(ad='quiz',endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا على <bdi>App Store</bdi> · <bdi>即将上线</bdi>',frames='2_word',r0=3.0,rl=4.4,tl=[3.0,7.4,11.8,20.8],hits=[0,3.0,7.4,11.8,16.2,18.2,20.8],total=24.0,
   fest1='مهرجان مسار هانزي',festSty1='font-family:Plex;direction:rtl;',fest2='汉字之路文化节',festCls2='zh',rule='تحدٍّ: خمّن معنى الحرف الصيني!',ruleSty='font-family:Plex;direction:rtl;',ruleSize=58,rule2='٣ أسئلة · ٣ ثوانٍ لكل سؤال',rule2Sty='font-family:Plex;direction:rtl;',
   rounds=[dict(kind='zh',prompt='ماذا يعني هذا الحرف؟',item='火',opts=['ماء','نار','شجرة'],ok=1,tr='huǒ',note='يشبه ألسنة اللهب'),
           dict(kind='zh',prompt='ماذا يعني هذا الحرف؟',item='山',opts=['نهر','بيت','جبل'],ok=2,tr='shān',note='ثلاث قمم… جبل!'),
           dict(kind='zh',prompt='ماذا يعني هذا الحرف؟',item='门',opts=['باب','كتاب','سيارة'],ok=0,tr='mén',note='يشبه بابًا مفتوحًا')],
   score1='كم إجابة صحيحة؟',scoreSty='font-family:Plex;direction:rtl;',score2='اكتب نتيجتك في التعليقات',score2Sty='font-family:Plex;direction:rtl;',appT='تعلّم المزيد في مسار هانزي',appSty='font-family:Plex;direction:rtl;',appSize=60),
 'quiz_zh':dict(ad='quiz',endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',r0=3.0,rl=4.4,tl=[3.0,7.4,11.8,20.8],hits=[0,3.0,7.4,11.8,16.2,18.2,20.8],total=24.0,phoneZoom=1.13,
   fest1='汉字之路文化节',festCls1='zh',fest2='مهرجان مسار هانزي',festSty2='font-family:Plex;direction:rtl;',rule='挑战：猜猜这个阿拉伯语单词！',ruleCls='zh',ruleSize=58,rule2='3道题 · 每题3秒',rule2Cls='zh',
   rounds=[dict(kind='ar',prompt='这个词是什么意思？',item='شَمْس',opts=['月亮','太阳','星星'],ok=1,tr='shams',note='太阳 = شَمْس'),
           dict(kind='ar',prompt='这个词是什么意思？',item='بَحْر',opts=['大海','沙漠','高山'],ok=0,tr='baḥr',note='大海 = بَحْر'),
           dict(kind='ar',prompt='这个词是什么意思？',item='جَمَل',opts=['马','羊','骆驼'],ok=2,tr='jamal',note='骆驼——沙漠之舟')],
   score1='你答对了几个？',scoreCls='zh',score2='把分数写在评论区！',score2Cls='zh',appT='在汉字之路学阿拉伯语',appCls='zh',
   mock=dict(title='阿拉伯语 · 第5单元 · 沙漠',w='جَمَل',tr='jamal',opts=['马','骆驼','羊','狗'],ok=1)),
 'cities':dict(ad='duo',story='cities',endH='مسار هانزي · 汉字之路',endHSize=86,endHStyle='font-family:Plex,Serif;',endP='الصينية للعرب · 阿拉伯语给中国人',pill='قريبًا · <bdi>即将上线</bdi>',frames='5_talk',tl=[3.8,9.4,10.8,19.4],hits=[0,3.8,9.4,10.8,16.4,19.4],total=24.0),
 'partners':dict(ad='duo',story='partners',endH='مسار هانزي · 汉字之路',endHSize=86,endHStyle='font-family:Plex,Serif;',endP='الصينية للعرب · 阿拉伯语给中国人',pill='قريبًا · <bdi>即将上线</bdi>',frames='5_talk',tl=[3.8,9.6,13.6,19.4],hits=[0,3.8,9.6,13.6,16.4,19.4],total=24.0),
 'words_ar':dict(ad='words',aud='ar',words=[dict(zh='你好',py='nǐ hǎo',ar='مَرْحَبًا',tr='marḥaban',useAr='للتحية في أي وقت',useZh='见面打招呼'),dict(zh='谢谢',py='xièxie',ar='شُكْرًا',tr='shukran',useAr='بعد أي مساعدة',useZh='表示感谢'),dict(zh='多少钱？',py='duōshao qián?',ar='بِكَمْ؟',tr='bikam?',useAr='في السوق والمطعم',useZh='问价格'),dict(zh='好吃',py='hǎochī',ar='لَذِيذ',tr='ladhīdh',useAr='لتمدح الطعام',useZh='称赞美食'),dict(zh='再见',py='zàijiàn',ar='مَعَ السَّلَامَة',tr='ma‘a s-salāma',useAr='عند الوداع',useZh='告别')],endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا على <bdi>App Store</bdi> · <bdi>即将上线</bdi>',light=True,frames='2_word',tl=[3.6,9.8,16.6,19.4],hits=[0,3.6,6.2,8.8,11.4,14.0,16.6,19.4],total=23.6,appT='كل كلمة… بصوتها ومثالها',appSty='font-family:Plex;direction:rtl;',appSize=60),
 'words_zh':dict(ad='words',aud='zh',words=[dict(zh='你好',py='nǐ hǎo',ar='مَرْحَبًا',tr='marḥaban',useAr='للتحية في أي وقت',useZh='见面打招呼'),dict(zh='谢谢',py='xièxie',ar='شُكْرًا',tr='shukran',useAr='بعد أي مساعدة',useZh='表示感谢'),dict(zh='多少钱？',py='duōshao qián?',ar='بِكَمْ؟',tr='bikam?',useAr='في السوق والمطعم',useZh='问价格'),dict(zh='好吃',py='hǎochī',ar='لَذِيذ',tr='ladhīdh',useAr='لتمدح الطعام',useZh='称赞美食'),dict(zh='再见',py='zàijiàn',ar='مَعَ السَّلَامَة',tr='ma‘a s-salāma',useAr='عند الوداع',useZh='告别')],endH='阿拉伯语课程',endHStyle='font-family:Serif;',endP='用中文学阿拉伯语 · العربية للناطقين بالصينية',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',light=True,frames='5_talk',tl=[3.6,9.8,16.6,19.4],hits=[0,3.6,6.2,8.8,11.4,14.0,16.6,19.4],total=23.6,phoneZoom=1.1,appT='每个词都有发音和例句',appCls='zh',mock=dict(title='阿拉伯语 · 第2单元 · 购物',w='بِكَمْ؟',tr='bikam?',opts=['多少钱？','你好','再见','谢谢'],ok=0)),
 'hype_ar':dict(ad='hype',aud='ar',bpm=128,music='hype',endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا على <bdi>App Store</bdi> · <bdi>即将上线</bdi>',frames='3_lesson',tl=[1.875,3.75,7.5,13.125],hits=[0, 1.875, 3.75, 4.2188, 4.6875, 5.1562, 5.625, 6.0938, 6.5625, 7.0312, 7.5, 9.375, 11.25, 13.125],total=17.2,
   h1='الصينية صعبة؟',h1b='中文很难？',no='لا!',no2='كلمة بعد كلمة… تصير سهلة',flash=[['你好','مرحبًا','nǐ hǎo'],['谢谢','شكرًا','xièxie'],['朋友','صديق','péngyou'],['中国','الصين','Zhōngguó'],['学习','يتعلّم','xuéxí'],['好吃','لذيذ','hǎochī'],['再见','مع السلامة','zàijiàn'],['加油','هيّا! واصل!','jiāyóu']],step='كل يوم خطوة',step2='每天进步一点点',appT='مسار هانزي'),
 'hype_zh':dict(ad='hype',aud='zh',bpm=128,music='hype',endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[1.875,3.75,7.5,13.125],hits=[0, 1.875, 3.75, 4.2188, 4.6875, 5.1562, 5.625, 6.0938, 6.5625, 7.0312, 7.5, 9.375, 11.25, 13.125],total=17.2,phoneZoom=1.05,
   h1='阿拉伯语难？',h1b='العربية صعبة؟',no='不！',no2='一个词一个词，就不难',flash=[['مَرْحَبًا','你好','marḥaban'],['شُكْرًا','谢谢','shukran'],['صَدِيق','朋友','ṣadīq'],['الصِّين','中国','aṣ-Ṣīn'],['تَعَلَّمْ','学习','ta‘allam'],['قَهْوَة','咖啡','qahwa'],['مَعَ السَّلَامَة','再见','ma‘a s-salāma'],['يَلَّا','走吧！加油！','yallā']],step='每天进步一点点',step2='كل يوم خطوة',appT='汉字之路 · 阿拉伯语课程',
   mock=dict(title='阿拉伯语 · 第1单元',w='صَدِيق',tr='ṣadīq',opts=['老师','朋友','咖啡','中国'],ok=1)),
 'chat_ar':dict(ad='chat',aud='ar',frames='2_word',light=True,bpm=130,music='phonk',hue=['#6C2BD9','#FF3D7F','#FFB000'],tl=[1.846,5.538,9.231,14.769],hits=[0,1.846,4.0,6.0,7.5,12.923,14.769],total=18.0,
   h1=['تخيّل…'],h2=['صديقك','الصيني','يراسلك','بالصينية'],h3='😳 وأنت ولا كلمة؟',
   chat=dict(name='小林 · شياو لين',avatar='🧑🏻',avBg='#ffe3ec',status='متصل الآن',msgs=[dict(side='them',txt='我们去哪儿？😄',sub='wǒmen qù nǎr? · وين نروح؟',t=.3),dict(side='me',txt='我们去吃饭吧！🍜',sub='wǒmen qù chīfàn ba!',t=4.5),dict(side='them',txt='你的中文说得真好！🔥',sub='nǐ de Zhōngwén shuō de zhēn hǎo!',t=5.9),dict(side='them',txt='走！👋',sub='zǒu!',t=8.4)],
     typing=[5.0,5.9],sheet=dict(t0=2.2,t1=4.4,brand='مسار هانزي',badge='汉字之路',ph='我们去吃饭吧！',tr='wǒmen qù chīfàn ba!',mean='= يلا نروح ناكل!',mrtl=True,btn='استمع وأرسِل ▶')),
   stk=[dict(txt='؟؟؟ 😵‍💫',x=560,y=1330,r=8,t=1.0,d=1.2,bg='#fff6a8',rtl=True),dict(txt='أنا؟ طبعًا 😎',x=520,y=1330,r=-6,t=7.0,d=1.8,bg='#00e5c8',rtl=True),dict(txt='كل هذا بفضل مسار هانزي ✨',x=150,y=1330,r=4,t=9.2,d=1.9,bg='#fff6a8',rtl=True,size=46)],rainT=6.2,
   bigA=['يلا','نبدأ!','🚀'],bigB=['加油！'],endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا 🔥'),
 'chat_zh':dict(ad='chat',aud='zh',frames='2_word',light=True,bpm=130,music='phonk',hue=['#0F9D58','#00B3A4','#2F80FF'],tl=[1.846,5.538,9.231,14.769],hits=[0,1.846,4.0,6.0,7.5,12.923,14.769],total=18.0,
   h1=['想象一下……'],h2=['你的','沙特朋友','用阿拉伯语','给你发消息'],h3='😳 一个字都不会？',
   chat=dict(name='سعود · 沙特朋友',avatar='🧔🏻',avBg='#e3fff0',status='在线',nameRtl=False,msgs=[dict(side='them',txt='إِلَى أَيْنَ نَذْهَبُ؟ 😄',sub='ilā ayna nadhhab? · 我们去哪儿？',t=.3,rtl=True),dict(side='me',txt='هَيَّا نَتَغَدَّى! 🍽️',sub='hayyā natagaddā! · 我们去吃午饭吧！',t=4.5,rtl=True),dict(side='them',txt='ما شاء الله! عربيتك رهيبة 🔥',sub='天哪！你的阿拉伯语太棒了！',t=5.9,rtl=True),dict(side='them',txt='يلا! 👋',sub='走！',t=8.4,rtl=True)],
     typing=[5.0,5.9],sheet=dict(t0=2.2,t1=4.4,brand='汉字之路 · 阿拉伯语课程',badge='预览 · 即将上线',ph='هَيَّا نَتَغَدَّى!',tr='hayyā natagaddā!',mean='= 我们去吃午饭吧！',rtl=True,btn='听一听，发送 ▶')),
   stk=[dict(txt='？？？😵‍💫',x=600,y=1330,r=8,t=1.0,d=1.2,bg='#fff6a8'),dict(txt='我？当然 😎',x=560,y=1330,r=-6,t=7.0,d=1.8,bg='#ffe3ec'),dict(txt='都靠汉字之路 ✨',x=300,y=1330,r=4,t=9.2,d=1.9,bg='#fff6a8')],rainT=6.2,
   bigA=['走起！','🚀'],bigB=['يلا!'],endH='阿拉伯语课程',endP='用中文学阿拉伯语 · العربية للناطقين بالصينية',pill='即将上线 🔥'),
 'rtl':dict(ad='rtl',phoneZoom=1.13,endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[4.3,8.6,12.9,16.0],total=20.6),
}
A=ADS[AD]; T=dict(END,**A); FR=sorted(glob.glob(f"{V}/{A['frames']}/*.jpg"))
html=open(f'{S}/ad5/stage8.html').read().replace('DATA',json.dumps(dict(t=T,frames=FR,strokes={c:json.load(open(REPO_STROKES))[c] for c in '永月木林森日明人休火山门'}),ensure_ascii=False))
open(f'{S}/ad5/stage8_run_{AD}.html','w').write(html)
from playwright.async_api import async_playwright
TOTAL=A['total']; E=A['tl']; SEG=[('a',0,E[0]),('b',E[0],E[1]),('d',E[1],E[2]),('e',E[2],E[3]),('f',E[3],TOTAL)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--force-gpu-mem-available-mb=4096','--disable-gpu-rasterization']); pg=await b.new_page(viewport={'width':1080,'height':1920}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(f'file://{S}/ad5/stage8_run_{AD}.html'); await pg.evaluate('document.fonts.ready'); await pg.evaluate('Promise.all(PRE.map(i=>i.decode()))'); await pg.wait_for_timeout(600)
        if STILLS:
            for t in STILLS:
                await pg.evaluate(f'render({t})'); await pg.wait_for_timeout(80); await pg.screenshot(path=f'{S}/ad5/s8_{AD}_{t}.jpg',type='jpeg',quality=85)
            print('errors',errs); return
        os.makedirs(f'{S}/ad5/seg6_{AD}',exist_ok=True)
        for name,a,z in [s for s in SEG if not os.environ.get('ONLY') or s[0] in os.environ['ONLY']]:
            n=round((z-a)*30); out=f'{S}/ad5/seg6_{AD}/{name}.mp4'; tmp=out[:-4]+'.tmp.mp4'
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-r','30',tmp],stdin=subprocess.PIPE)
            for j in range(n):
                await pg.evaluate(f'render({a+j/30:.5f})'); ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
            ff.stdin.close(); assert ff.wait()==0; os.replace(tmp,out)
        print('errors',errs); await b.close()
    open(f'{S}/ad5/l6_{AD}.txt','w').write(''.join(f"file '{S}/ad5/seg6_{AD}/{n}.mp4'\n" for n,_,_ in SEG))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{S}/ad5/l6_{AD}.txt','-c','copy',f'{S}/ad5/v6_{AD}.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ad5/v6_{AD}.mp4','-ss',str(0 if A.get('music') else round(34.6-TOTAL,2)),'-t',str(TOTAL),'-i',f"{S}/sf/{A.get('music','gz')}.wav",'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{S}/hanzi-path-story-'+AD+'.mp4'],check=True)
    print('done')
asyncio.run(main())
