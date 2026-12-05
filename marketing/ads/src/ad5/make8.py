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
 'rtl':dict(ad='rtl',phoneZoom=1.13,endH='阿拉伯语课程',endHSize=104,endHStyle='font-family:Serif;',endP='العربية للناطقين بالصينية · 用中文学阿拉伯语',pill='<bdi>即将上线</bdi> · <bdi>قريبًا</bdi>',frames='5_talk',tl=[4.3,8.6,12.9,16.0],total=20.6),
}
A=ADS[AD]; T=dict(END,**A); FR=sorted(glob.glob(f"{V}/{A['frames']}/*.jpg"))
html=open(f'{S}/ad5/stage8.html').read().replace('DATA',json.dumps(dict(t=T,frames=FR,strokes={c:json.load(open(REPO_STROKES))[c] for c in '永月木林森日明人休'}),ensure_ascii=False))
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
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{S}/ad5/v6_{AD}.mp4','-ss',str(round(34.6-TOTAL,2)),'-t',str(TOTAL),'-i',f'{S}/sf/gz.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',f'{S}/hanzi-path-story-'+AD+'.mp4'],check=True)
    print('done')
asyncio.run(main())
