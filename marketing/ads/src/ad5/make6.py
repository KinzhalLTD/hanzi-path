import sys, json, os, subprocess, asyncio
S='__ROOT__'
AD=sys.argv[1]
STILLS=[float(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
import glob
V=f'{S}/vid/out/hp_ar'
END=dict(endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا على <bdi>App Store</bdi> · <bdi>即将上线</bdi>')
ADS={
 'beijing':dict(hook=['أول يوم لك','في بكين…','وما تعرف','ولا كلمة؟'],hookZh='在北京的第一天，一句中文都不会？',
   scene=dict(city='bei',learner='sm',local='cm',flipL=False,flipR=False,f0=78,
     q='你好！你是哪国人？',qpy='Nǐ hǎo! Nǐ shì nǎ guó rén?',c1='سؤال بسيط… وما عرف يرد',c1zh='一个简单的问题，却答不上来',
     c2='افتح مسار هانزي',a='我是沙特人！',apy='Wǒ shì Shātè rén!',amean='يعني: أنا سعودي',
     r='哇！你的中文很好！',c3='جملة واحدة… وصار عندك صديق',c3zh='一句话，多了一个朋友'),frames='5_talk',tl=[4.3,8.3,11.0,14.8],rd=2.0,total=20.4),
 'riyadh':dict(hook=['سائحة صينية','تسألك','في الرياض…','بماذا ترد؟'],hookZh='在利雅得，中国游客向你问路…',
   scene=dict(city='riy',learner='sf',local='cf',flipL=False,flipR=False,f0=28,
     q='请问，博物馆在哪儿？',qpy='Qǐngwèn, bówùguǎn zài nǎr?',c1='تسألك عن المتحف… بالصينية',c1zh='她用中文问你博物馆在哪儿',
     c2='افتح مسار هانزي',a='在那边！走五分钟。',apy='Zài nàbiān! Zǒu wǔ fēnzhōng.',amean='يعني: هناك! خمس دقائق مشيًا',
     r='谢谢！你会说中文？！',c3='وصرتِ أنتِ المرشدة',c3zh='你就是她的向导'),frames='3_lesson',tl=[4.3,8.3,11.0,15.2],rd=2.4,total=20.8),
}
A=ADS[AD]; T=dict(A,**END); FR=sorted(glob.glob(f"{V}/{A['frames']}/*.jpg"))
html=open(f'{S}/ad5/stage6.html').read().replace('DATA',json.dumps(dict(t=T,frames=FR),ensure_ascii=False))
open(f'{S}/ad5/stage6_run.html','w').write(html)
from playwright.async_api import async_playwright
TOTAL=A['total']; E=A['tl']; SEG=[('a',0,E[0]),('b',E[0],E[1]),('d',E[1],E[2]),('e',E[2],E[3]),('f',E[3],TOTAL)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--force-gpu-mem-available-mb=4096','--disable-gpu-rasterization']); pg=await b.new_page(viewport={'width':1080,'height':1920}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(f'file://{S}/ad5/stage6_run.html'); await pg.evaluate('document.fonts.ready'); await pg.evaluate('Promise.all(PRE.map(i=>i.decode()))'); await pg.wait_for_timeout(600)
        if STILLS:
            for t in STILLS:
                await pg.evaluate(f'render({t})'); await pg.wait_for_timeout(80); await pg.screenshot(path=f'{S}/ad5/s6_{AD}_{t}.jpg',type='jpeg',quality=85)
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
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ad5/v6_{AD}.mp4','-ss',str(round(34.6-TOTAL,2)),'-t',str(TOTAL),'-i',f'{S}/sf/gz.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{S}/hanzi-path-story-'+AD+'.mp4'],check=True)
    print('done')
asyncio.run(main())
