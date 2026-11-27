"""Flex features: search, saved, stats, help, quiz tools, free practice, lesson menu, module details, settings, data.
Usage: python3 scripts/test_flex.py mobile/assets/web/cipher-path.html OUT  -> must print errors []"""
import asyncio, sys
from playwright.async_api import async_playwright
H, O = sys.argv[1], sys.argv[2]
async def main():
    errs = []
    def check(c, msg):
        if not c: errs.append(msg)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for L in ('ar', 'en'):
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
            pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(L + ' pageerror ' + str(e)[:200]))
            await pg.goto('file://' + H); await pg.wait_for_timeout(300)
            await pg.click(f'[data-l="{L}"]'); await pg.click('[data-g="se"]'); await pg.wait_for_timeout(200); await pg.click('#guest'); await pg.wait_for_timeout(300)
            shot = lambda n: pg.screenshot(path=f'{O}/{L}_{n}.png')
            # home quick doors + top bar search
            check(await pg.locator('.fxq .fxdoor').count() == 4, f'{L}: home quick doors'); await shot('home')
            await pg.click('.topbar [data-act="search"]'); await pg.wait_for_timeout(250)
            check(await pg.evaluate("route.name") == 'search', f'{L}: search route')
            await pg.fill('#sq', 'git'); await pg.wait_for_timeout(350)
            check(await pg.locator('.srow').count() > 3, f'{L}: search results for git'); await shot('search')
            await pg.fill('#sq', '加密'); await pg.wait_for_timeout(350); check(await pg.locator('.srow').count() > 0, f'{L}: search Chinese')
            await pg.fill('#sq', 'التشفير' if L == 'ar' else 'encryption'); await pg.wait_for_timeout(350); check(await pg.locator('.srow').count() > 2, f'{L}: search native word')
            await pg.fill('#sq', 'zzzzqq'); await pg.wait_for_timeout(350); check(await pg.locator('.srow').count() == 0 and await pg.locator('.empty').count() == 1, f'{L}: search empty state')
            # module details, lesson menu and bookmark
            await pg.evaluate("go('module','se-fund')"); await pg.wait_for_timeout(300)
            check(await pg.locator('.mdet .lrow').count() == 7, f'{L}: module lesson list'); await shot('module')
            await pg.locator('.mdet .lrow').nth(2).click(); await pg.wait_for_timeout(300)
            check(await pg.evaluate("route.name==='lesson'&&route.arg.i===2"), f'{L}: jump to lesson 3')
            await pg.click('.qhead .bmb'); await pg.wait_for_timeout(100); check(await pg.evaluate("!!S.bm.l['se-fund#2']"), f'{L}: lesson bookmark')
            await pg.click('#lm'); await pg.wait_for_timeout(250); check(await pg.locator('.sheet .lrow').count() == 7, f'{L}: lesson menu'); await shot('lessonmenu')
            await pg.locator('.sheet #lms .fchip').last.click(); await pg.wait_for_timeout(250); check(await pg.locator('.lcheck').count() == 1, f'{L}: jump to quick check')
            # free practice with tools
            await pg.evaluate("go('module','se-fund')"); await pg.wait_for_timeout(250); await pg.click('#mfp'); await pg.wait_for_timeout(250); await shot('setup')
            await pg.click('#psn [data-v="5"]'); await pg.click('#psg'); await pg.wait_for_timeout(300)
            check(await pg.evaluate("route.name") == 'qpractice', f'{L}: practice route')
            coins = await pg.evaluate("S.coins"); await pg.click('#h5'); await pg.wait_for_timeout(100)
            check(await pg.locator('.opt.dim').count() == 2 and await pg.evaluate("S.coins") == coins - 5, f'{L}: 50/50'); await shot('quiz')
            await pg.click('#sk'); await pg.wait_for_timeout(150); await pg.click('.qtools .bmb'); await pg.wait_for_timeout(100)
            check(await pg.evaluate("Object.keys(S.bm.q).length") == 1, f'{L}: question bookmark')
            await pg.locator('.opt:not([disabled])').first.click(); await pg.wait_for_timeout(200); await pg.click('.feedback #fn'); await pg.wait_for_timeout(150)
            await pg.click('#qx'); await pg.wait_for_timeout(200); check(await pg.locator('.sheet #st').count() == 1, f'{L}: leave confirm'); await pg.click('#st'); await pg.wait_for_timeout(100)
            for i in range(8):
                if await pg.locator('.result').count(): break
                await pg.locator('.opt:not([disabled])').first.click(); await pg.wait_for_timeout(150); await pg.click('.feedback #fn'); await pg.wait_for_timeout(150)
            check(await pg.locator('.result #rvw').count() == 1, f'{L}: review button'); await pg.click('#rvw'); await pg.wait_for_timeout(250)
            await pg.click('#rvf [data-v="all"]'); await pg.wait_for_timeout(100); check(await pg.locator('.sheet .rvi').count() == 5, f'{L}: review lists 5 answers'); await shot('review'); await pg.click('#rvx')
            check(await pg.evaluate("S.acc.n") == 5, f'{L}: accuracy counted')
            # term sheet + filters
            await pg.evaluate("go('terms')"); await pg.wait_for_timeout(300); await pg.locator('.term-row').first.click(); await pg.wait_for_timeout(250)
            check(await pg.locator('.sheet .tmeta').count() == 1, f'{L}: term details'); await pg.click('.sheet .bmb'); await pg.wait_for_timeout(100); await shot('term'); await pg.evaluate("closeSheet()")
            await pg.click('#tst [data-v="saved"]'); await pg.wait_for_timeout(200); check(await pg.locator('.term-row').count() == 1, f'{L}: saved-terms filter')
            await pg.click('#tst [data-v="all"]'); await pg.select_option('#tso', 'py'); await pg.wait_for_timeout(250); check(await pg.locator('.term-row').count() == 80, f'{L}: sort keeps list'); await shot('terms')
            # saved
            await pg.evaluate("go('saved',{tab:'l'})"); await pg.wait_for_timeout(250); check(await pg.locator('#svl .srow').count() == 1, f'{L}: saved lesson'); await shot('saved')
            await pg.click('#svt [data-v="q"]'); await pg.wait_for_timeout(150); check(await pg.locator('#svq').count() == 1, f'{L}: saved question practice button')
            await pg.click('#svt [data-v="t"]'); await pg.wait_for_timeout(150); await pg.click('#svp'); await pg.wait_for_timeout(300); check(await pg.evaluate("route.name") == 'practice', f'{L}: practise saved terms')
            # stats, help, labs filter
            await pg.evaluate("S.dx[ymd(new Date(Date.now()-864e5))]=45;S.dx[ymd(new Date(Date.now()-3*864e5))]=12;go('stats')"); await pg.wait_for_timeout(300)
            check(await pg.locator('.cal i').count() >= 35 and await pg.locator('#sxc .bars > div').count() == 14, f'{L}: stats calendar and chart')
            await pg.click('#sxs [data-v="30"]'); await pg.wait_for_timeout(100); check(await pg.locator('#sxc .bars > div').count() == 30, f'{L}: 30-day chart'); await pg.click('#sxs [data-v="14"]'); await pg.screenshot(path=f'{O}/{L}_stats.png', full_page=True)
            await pg.evaluate("go('help')"); await pg.wait_for_timeout(250); check(await pg.locator('details.faq').count() == 10, f'{L}: FAQ'); await pg.fill('#hq', 'PRO'); await pg.wait_for_timeout(100)
            check(0 < await pg.locator('details.faq').count() < 10, f'{L}: FAQ search'); await pg.fill('#hq', ''); await pg.screenshot(path=f'{O}/{L}_help.png', full_page=True)
            await pg.evaluate("go('labs')"); await pg.wait_for_timeout(250); await pg.click('#lst [data-v="done"]'); await pg.wait_for_timeout(100); check(await pg.locator('#cl .modc').count() == 0, f'{L}: labs solved filter')
            await pg.click('#lst [data-v="todo"]'); await pg.wait_for_timeout(100); check(await pg.locator('#cl .modc').count() > 5, f'{L}: labs to-do filter')
            # settings + data
            await pg.evaluate("go('me')"); await pg.wait_for_timeout(300); check(await pg.locator('#fxset').count() == 1 and await pg.locator('.fxq .fxdoor').count() == 4, f'{L}: more settings')
            await pg.click('#hpy [data-v="1"]'); check(await pg.evaluate("document.documentElement.classList.contains('nopy')"), f'{L}: hide pinyin'); await pg.click('#hpy [data-v="0"]')
            await pg.click('#ppn [data-v="5"]'); check(await pg.evaluate("S.pn") == 5, f'{L}: session size'); await pg.click('#rem [data-v="9"]'); await pg.wait_for_timeout(200)
            check(await pg.locator('#rtm').count() == 1, f'{L}: reminder time input'); await pg.fill('#rtm', '07:30'); await pg.dispatch_event('#rtm', 'change'); check(await pg.evaluate("S.remind==='7'&&S.remindM===30&&remindItems()[0].minute===30"), f'{L}: custom reminder time')
            await pg.locator('#fxset').scroll_into_view_if_needed(); await shot('settings')
            await pg.click('#fxd'); await pg.wait_for_timeout(250); await shot('data')
            code = await pg.evaluate("(()=>{const o=Object.assign({},S,{xp:777,pro:true});return 'CP1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o))))})()")
            await pg.click('#dim'); await pg.fill('#dtx', code); await pg.click('#dgo'); await pg.wait_for_timeout(300)
            check(await pg.evaluate("S.xp===777&&S.pro===false"), f'{L}: import restores progress and never grants PRO')
            await pg.evaluate("go('me')"); await pg.wait_for_timeout(200); await pg.click('#fxd'); await pg.wait_for_timeout(200)
            await pg.click('[data-rz="bm"]'); await pg.click('[data-rz="bm"]'); check(await pg.evaluate("Object.keys(S.bm.l).length") == 0, f'{L}: partial reset')
            await pg.evaluate("closeSheet();mst('se-fund').L=1;go('module','se-fund')"); await pg.wait_for_timeout(250); await pg.click('#mrz'); await pg.click('#ry'); await pg.wait_for_timeout(200)
            check(await pg.evaluate("!(S.mods['se-fund']||{}).L"), f'{L}: module reset')
            await ctx.close()
        await b.close()
    print('errors', errs)
asyncio.run(main())
