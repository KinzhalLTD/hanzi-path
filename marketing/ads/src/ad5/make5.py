import sys, json, os, subprocess, asyncio
S='__ROOT__'
STILLS=[float(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else None
T=dict(hook=['أنت','تتكلم','الصينية','ولا تعرف!'],hookZh='你其实会说中文！',
  words=[['شاي','茶','chá','«شاي» كلمة أصلها صيني'],['كونغ فو','功夫','gōngfu','ومعناها الأصلي: مهارة تُنال بالجهد'],['يين يانغ','阴阳','yīn yáng','الظل والنور… التوازن']],
  done='٣ من ٣ ✓',rest='والباقي ٥٠٠٠ كلمة… في مسار هانزي',restZh='剩下的5000个词，在汉字之路',
  endH='مسار هانزي',endP='تعلّم الصينية بالعربية · 用阿拉伯语学中文',pill='قريبًا على <bdi>App Store</bdi> · <bdi>即将上线</bdi>')
html=open(f'{S}/ad5/stage5.html').read().replace('DATA',json.dumps(dict(t=T),ensure_ascii=False))
open(f'{S}/ad5/stage5_run.html','w').write(html)
from playwright.async_api import async_playwright
TOTAL=18.0; SEG=[('a',0,3.8),('b',3.8,6.3),('c',6.3,8.1),('d',8.1,10.3),('e',10.3,12.4),('f',12.4,TOTAL)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--force-gpu-mem-available-mb=4096','--disable-gpu-rasterization']); pg=await b.new_page(viewport={'width':1080,'height':1920}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(f'file://{S}/ad5/stage5_run.html'); await pg.evaluate('document.fonts.ready'); await pg.evaluate('Promise.all(PRE.map(i=>i.decode()))'); await pg.wait_for_timeout(600)
        if STILLS:
            for t in STILLS:
                await pg.evaluate(f'render({t})'); await pg.wait_for_timeout(80); await pg.screenshot(path=f'{S}/ad5/st_{t}.jpg',type='jpeg',quality=85)
            print('errors',errs); return
        os.makedirs(f'{S}/ad5/seg',exist_ok=True)
        for name,a,z in [s for s in SEG if not os.environ.get('ONLY') or s[0] in os.environ['ONLY']]:
            n=round((z-a)*30); out=f'{S}/ad5/seg/{name}.mp4'; tmp=out[:-4]+'.tmp.mp4'
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-r','30',tmp],stdin=subprocess.PIPE)
            for j in range(n):
                await pg.evaluate(f'render({a+j/30:.5f})'); ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
            ff.stdin.close(); assert ff.wait()==0; os.replace(tmp,out)
        print('errors',errs); await b.close()
    open(f'{S}/ad5/l.txt','w').write(''.join(f"file '{S}/ad5/seg/{n}.mp4'\n" for n,_,_ in SEG))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{S}/ad5/l.txt','-c','copy',f'{S}/ad5/v.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ad5/v.mp4','-ss','16.6','-t','18','-i',f'{S}/sf/gz.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{S}/hanzi-path-you-speak-chinese.mp4'],check=True)
    print('done')
asyncio.run(main())
