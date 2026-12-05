"""Record App Preview scenes. Usage: python3 rec.py hp|cp en|ar OUTDIR
Each scene runs in a fresh page (seeded Math.random), recorded with the CDP screencast at 390x844 @2x."""
import sys, asyncio, os, re, base64, json, shutil
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
APP, L, OUT = sys.argv[1], sys.argv[2], os.path.abspath(sys.argv[3])
FS = '__ROOT__/shots/node_modules/@fontsource'
HTML = {'hp': '__REPO__/mobile/assets/web/hanzi-path.html', 'cp': '/home/claude/cipher-path/mobile/assets/web/cipher-path.html'}[APP]
FAM = {'Inter': ('inter', 'inter', ['latin']), 'IBM Plex Sans Arabic': ('ibm-plex-sans-arabic', 'ibm-plex-sans-arabic', ['arabic', 'latin']),
       'Noto Serif SC': ('noto-serif-sc', 'noto-serif-sc', ['chinese-simplified', 'latin']), 'Noto Sans SC': ('noto-sans-sc', 'noto-sans-sc', ['chinese-simplified', 'latin']),
       'Ma Shan Zheng': ('ma-shan-zheng', 'ma-shan-zheng', ['chinese-simplified', 'latin']), 'Space Grotesk': ('space-grotesk', 'space-grotesk', ['latin']),
       'JetBrains Mono': ('jetbrains-mono', 'jetbrains-mono', ['latin'])}
def css_for(url):
    out = []
    for fam, (d, pre, subs) in FAM.items():
        if 'family=' + fam.replace(' ', '+') not in url or not os.path.isdir(f'{FS}/{d}'): continue
        for f in sorted(os.listdir(f'{FS}/{d}/files')):
            m = re.match(rf'{pre}-({"|".join(subs)})-(\d+)-normal\.woff2$', f)
            if m: out.append(f"@font-face{{font-family:'{fam}';font-weight:{m.group(2)};font-display:block;src:url(https://fonts.local/{d}/files/{f}) format('woff2')}}")
    return '\n'.join(out)
ONLY = sys.argv[4:]
SEED = """(()=>{let s=20261204;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};})();"""
HELP = """window.__tap=(sel)=>{const e=typeof sel==='string'?document.querySelector(sel):sel; if(!e) return false; e.scrollIntoView({block:'nearest'});
 const r=e.getBoundingClientRect(), d=document.createElement('div');
 d.style.cssText=`position:fixed;left:${r.left+r.width/2-26}px;top:${r.top+r.height/2-26}px;width:52px;height:52px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 0 0 3px rgba(255,255,255,.35);z-index:99999;pointer-events:none;transition:transform .45s ease,opacity .45s ease;transform:scale(.6)`;
 document.body.appendChild(d); requestAnimationFrame(()=>{d.style.transform='scale(1.25)';d.style.opacity='0';}); setTimeout(()=>d.remove(),600); e.click(); return true;};
window.__scroll=(dy,ms)=>{const el=[...document.querySelectorAll('#app, #app *')].find(x=>x.scrollHeight>x.clientHeight+40&&/(auto|scroll)/.test(getComputedStyle(x).overflowY))||document.scrollingElement;
 const y0=el.scrollTop,t0=performance.now(); return new Promise(res=>{const f=t=>{const k=Math.min(1,(t-t0)/ms), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; el.scrollTop=y0+dy*e; k<1?requestAnimationFrame(f):res();}; requestAnimationFrame(f);});};"""
# step: ('js', code) | ('wait', ms) | ('tap', sel) | ('scroll', dy, ms) | ('right', check_sel_or_None)
SC = {
 'hp': [
  ('1_home', [('js', "go('home')"), ('wait', 1000), ('scroll', 520, 1500), ('wait', 700), ('scroll', -520, 900)]),
  ('2_word', [('js', "go('word',byH['朋友'].id)"), ('wait', 1100), ('scroll', 420, 1500), ('wait', 1200)]),
  ('3_lesson', [('js', "go('lesson',{l:1,i:3})"), ('wait', 1000), ('tap', '#isk'), ('wait', 900), ('right', '#ck'), ('wait', 1500)]),
  ('4_grammar', [('js', "go('gpoint',{k:'g1-shi'})"), ('wait', 1100), ('scroll', 480, 1600), ('wait', 900)]),
  ('5_talk', [('js', "go('talkscene',{d:'biz',i:0})"), ('wait', 1100), ('tap', '#go'), ('wait', 2900)]),
  ('6_write', [('js', "go('write',{chars:['好']})"), ('wait', 700), ('tap', '[data-x=watch]'), ('wait', 3500)]),
  ('8_ba', [('js', "go('gpoint',{k:'g1-ba-sug'})"), ('wait', 1000), ('scroll', 300, 1400), ('wait', 800)]),
  ('9_vo', [('js', "go('gpoint',{k:'g1-v-o'})"), ('wait', 1000), ('scroll', 500, 1600), ('wait', 800)]),
  ('10_price', [('js', "__fromNative({type:'pro',active:true}); go('talkscene',{d:'biz',i:2})"), ('wait', 1100), ('tap', '#go'), ('wait', 2600), ('js', "(()=>{const c=[...document.querySelectorAll('#app *')].filter(e=>/订五百台/.test(e.textContent)&&e.offsetHeight>40&&e.offsetHeight<260);const e=c[c.length-1]; if(e) __tap(e);})()"), ('wait', 2200)]),
  ('11_spring', [('js', "go('home')"), ('wait', 900), ('js', "festSheet('spring')"), ('wait', 1300), ('scroll', 380, 1500), ('wait', 1200)]),
  ('12_banquet', [('js', "__fromNative({type:'pro',active:true}); go('talkscene',{d:'biz',i:4})"), ('wait', 1100), ('tap', '#go'), ('wait', 2600), ('js', "(()=>{const c=[...document.querySelectorAll('#app *')].filter(e=>/谢谢黄总/.test(e.textContent)&&e.offsetHeight>40&&e.offsetHeight<260);const e=c[c.length-1]; if(e) __tap(e);})()"), ('wait', 900), ('js', "(()=>{const c=[...document.querySelectorAll('#app button')].filter(e=>/متابعة/.test(e.textContent));const e=c[c.length-1]; if(e) __tap(e);})()"), ('wait', 2600), ('js', "(()=>{const c=[...document.querySelectorAll('#app *')].filter(e=>/以茶代酒/.test(e.textContent)&&e.offsetHeight>40&&e.offsetHeight<260);const e=c[c.length-1]; if(e) __tap(e);})()"), ('wait', 900), ('js', "(()=>{const c=[...document.querySelectorAll('#app button')].filter(e=>/متابعة/.test(e.textContent));const e=c[c.length-1]; if(e) __tap(e);})()"), ('wait', 2600), ('js', "(()=>{const c=[...document.querySelectorAll('#app *')].filter(e=>/正宗/.test(e.textContent)&&e.offsetHeight>40&&e.offsetHeight<260);const e=c[c.length-1]; if(e) __tap(e);})()"), ('wait', 900), ('js', "(()=>{const c=[...document.querySelectorAll('#app button')].filter(e=>/متابعة/.test(e.textContent));const e=c[c.length-1]; if(e) __tap(e);})()"), ('wait', 2600), ('js', "(()=>{const c=[...document.querySelectorAll('#app *')].filter(e=>/阿拉伯咖啡/.test(e.textContent)&&e.offsetHeight>40&&e.offsetHeight<260);const e=c[c.length-1]; if(e) __tap(e);})()"), ('wait', 2400)]),
  ('7_culture', [('js', "go('culture')"), ('wait', 900), ('scroll', 650, 1900), ('wait', 900)]),
 ],
 'cp': [
  ('1_home', [('js', "go('home')"), ('wait', 1000), ('scroll', 520, 1500), ('wait', 700), ('scroll', -520, 900)]),
  ('2_path', [('js', "go('track','cy')"), ('wait', 1000), ('scroll', 600, 1800), ('wait', 900)]),
  ('3_lesson', [('js', "go('quizrun',{k:'se-ds'})"), ('wait', 1400), ('right', None), ('wait', 2200)]),
  ('4_code', [('js', "S.drafts={escape:CODE_LABS.find(x=>x.k==='escape').sol};save();go('codelab','escape')"), ('wait', 1300), ('tap', '#rt'), ('wait', 2400)]),
  ('5_labs', [('js', "go('seclab',{lab:'phish',i:PHISH.findIndex(x=>x.phish)})"), ('wait', 1800), ('tap', '#ph'), ('wait', 1900)]),
  ('6_career', [('js', "go('career','soc')"), ('wait', 1000), ('scroll', 560, 1800), ('wait', 900)]),
  ('7_talk', [('js', "go('talkscene',{d:'sec',i:0})"), ('wait', 3800)]),
 ]}
DUR = 4.4
async def setup(ctx):
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto('file://' + HTML, wait_until='domcontentloaded'); await pg.wait_for_timeout(1500)
    if APP == 'hp':
        await pg.evaluate(f"""S.lang='{L}';S.guest=true;S.askedLogin=1;S.placed=1;S.coins=340;S.streak=12;S.xp=2480;S.todayXP=40;S.lastActive=today();
          const now=Date.now(); W.filter(w=>w.l===1).slice(0,96).forEach((w,j)=>S.srs[w.id]={{b:3+(j%3),d:now+(1+j%9)*864e5}});
          for(let i=0;i<8;i++) S.units['1-'+i]=1; save(); if(typeof applyTheme==='function') applyTheme(); go('home')""")
    else:
        await pg.click(f'[data-l="{L}"]'); await pg.click('[data-g="se"]'); await pg.wait_for_timeout(200); await pg.click('#guest'); await pg.wait_for_timeout(300)
        await pg.evaluate("S.streak=9;S.xp=1860;S.todayXP=30;S.coins=260;S.lastActive=today();save();go('home')")
    await pg.add_style_tag(content='.toast,body>.stamp{display:none!important}')
    await pg.evaluate(HELP); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(600)
    return pg, errs
async def run(pg, steps, rightj=None, probe=False):
    for st in steps:
        k = st[0]
        if k == 'js': await pg.evaluate(st[1])
        elif k == 'wait': await pg.wait_for_timeout(st[1])
        elif k == 'tap': await pg.evaluate('s=>__tap(s)', st[1])
        elif k == 'scroll': await pg.evaluate(f'__scroll({st[1]},{st[2]})')
        elif k == 'right':
            if probe:
                await pg.evaluate("document.querySelector('.opt').click()"); await pg.wait_for_timeout(250)
                if st[1]: await pg.evaluate(f"document.querySelector('{st[1]}').click()"); await pg.wait_for_timeout(250)
                return await pg.evaluate("[...document.querySelectorAll('.opt')].findIndex(o=>o.classList.contains('right'))")
            await pg.evaluate(f"__tap(document.querySelectorAll('.opt')[{rightj}])"); await pg.wait_for_timeout(700)
            if st[1]: await pg.evaluate(f"__tap('{st[1]}')")
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(); allerr = []
        for name, steps in [x for x in SC[APP] if not ONLY or x[0] in ONLY]:
            async def mkctx():
                ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
                await ctx.add_init_script(SEED)
                async def gf(route): await route.fulfill(status=200, content_type='text/css', body=css_for(route.request.url))
                async def lf(route):
                    u = route.request.url.split('fonts.local/')[1]
                    await route.fulfill(status=200, content_type='font/woff2', body=open(f'{FS}/{u}', 'rb').read(), headers={'Access-Control-Allow-Origin': '*'})
                await ctx.route(re.compile(r'^https?://(?!fonts\.local)(?!fonts\.googleapis)'), lambda r: r.abort())
                await ctx.route('https://fonts.googleapis.com/**', gf); await ctx.route('https://fonts.local/**', lf)
                return ctx
            rj = None
            if any(s[0] == 'right' for s in steps):
                ctx = await mkctx(); pg, _ = await setup(ctx); rj = await run(pg, steps, probe=True); await ctx.close()
                print(name, 'right option', rj)
            ctx = await mkctx(); pg, errs = await setup(ctx)
            cdp = await ctx.new_cdp_session(pg); frames = []; d = f'{OUT}/{name}'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
            def on_frame(ev):
                frames.append((ev['metadata']['timestamp'], ev['data'])); asyncio.ensure_future(cdp.send('Page.screencastFrameAck', {'sessionId': ev['sessionId']}))
            cdp.on('Page.screencastFrame', on_frame)
            t0 = await pg.evaluate('Date.now()/1000')
            await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 92, 'everyNthFrame': 1})
            await pg.wait_for_timeout(120)
            await run(pg, steps, rj)
            el = (await pg.evaluate('Date.now()/1000')) - t0
            if el < DUR + .3: await pg.wait_for_timeout(int((DUR + .3 - el) * 1000))
            await cdp.send('Page.stopScreencast'); await pg.wait_for_timeout(200)
            # concat list: frame durations from timestamps, trimmed to DUR from the first frame
            ts0 = frames[0][0]; lst = []
            for i, (ts, data) in enumerate(frames):
                f = f'{d}/{i:04d}.jpg'; open(f, 'wb').write(base64.b64decode(data))
                lst.append((f, ts - ts0))
            with open(f'{d}/list.txt', 'w') as fh:
                for i, (f, t) in enumerate(lst):
                    if t >= DUR: break
                    nt = lst[i + 1][1] if i + 1 < len(lst) else DUR
                    fh.write(f"file '{f}'\nduration {max(0.001, min(nt, DUR) - t):.4f}\n")
                fh.write(f"file '{f}'\n")
            print(name, len(frames), 'frames', 'errors', errs); allerr += errs
            await ctx.close()
        await b.close()
asyncio.run(main())
