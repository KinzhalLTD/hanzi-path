"""Flex feature test (phone-shell HTML): global search, saved items, quiz tools (menu, 50/50, skip, leave, answer
review), free practice, dictionary filters, level and word details, statistics, help, settings, data code
(an imported code must never grant PRO) and level reset, in Arabic and English. Screenshots go to OUT.
Usage: python3 scripts/test_flex.py HTML OUT"""
import sys, asyncio, json, os
from playwright.async_api import async_playwright
H, O = sys.argv[1], sys.argv[2]
os.makedirs(O, exist_ok=True)
async def main():
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for L in ('ar', 'en'):
            pg = await b.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
            pg.on('pageerror', lambda e, L=L: errs.append(L + ': ' + str(e)[:200]))
            pg.on('console', lambda m, L=L: m.type == 'error' and 'ERR_' not in m.text and errs.append(L + ' console: ' + m.text[:160]))
            await pg.add_init_script("window.__clip='';try{Object.defineProperty(navigator,'clipboard',{value:{writeText:s=>{window.__clip=s;return Promise.resolve();}},configurable:true});}catch(e){}")
            await pg.goto('file://' + os.path.abspath(H)); await pg.wait_for_timeout(900)
            ev = pg.evaluate
            def chk(c, msg):
                if not c: errs.append(f'{L}: {msg}')
            await ev(f"S.lang='{L}';S.guest=true;S.askedLogin=1;S.placed=1;S.coins=100;save();go('home')"); await pg.wait_for_timeout(300)
            # home doors
            chk(await pg.locator('.fxq .fxdoor').count() == 4, 'home doors')
            await pg.click('.fxdoor[data-fx="search"]'); await pg.wait_for_timeout(200)
            chk(await ev("route.name") == 'search', 'search route')
            for q, want in (('gongsi', '公司'), ('把', '把'), ('شكر' if L == 'ar' else 'thank', '谢谢')):
                await pg.fill('#sq', q); await pg.wait_for_timeout(450)
                chk(want in (await pg.inner_text('#sr')), f'search "{q}" misses {want}')
            await pg.fill('#sq', 'gongsi'); await pg.wait_for_timeout(450)
            chk(await pg.locator('#sr .srow').count() >= 1, 'search rows'); await pg.screenshot(path=f'{O}/flex_search_{L}.png')
            await pg.locator('#sf .fchip[data-v="gram"]').click(); await pg.fill('#sq', '把'); await pg.wait_for_timeout(450)
            chk(await pg.locator('#sr .srow').count() >= 1, 'grammar filter')
            await pg.locator('#sf .fchip[data-v="all"]').click(); await pg.fill('#sq', 'gongsi'); await pg.wait_for_timeout(450)
            await pg.locator('#sr .srow').first.click(); await pg.wait_for_timeout(300)
            chk(await ev("route.name") == 'word', 'search opens word')
            chk(await pg.locator('.tmeta #wcp').count() == 1, 'word details')
            await pg.click('#wcp'); await pg.wait_for_timeout(100); chk('(' in await ev("window.__clip"), 'copy word')
            await pg.click('#bm'); await pg.wait_for_timeout(100)
            await pg.screenshot(path=f'{O}/flex_word_{L}.png')
            chk(await ev("(S.sq||[]).length") >= 1, 'recent searches kept')
            # bookmarks: grammar, culture, conversation
            await ev("go('gpoint',{k:'g1-shi'})"); await pg.wait_for_timeout(250); await pg.click('[data-bm^="g:"]')
            await ev("go('section',0)"); await pg.wait_for_timeout(250); await pg.click('[data-bm^="c:"]')
            await ev("go('talkscene',{d:TALK[0].k,i:0})"); await pg.wait_for_timeout(300)
            chk(await pg.locator('[data-bm^="k:"]').count() == 1, 'talk star'); await pg.locator('[data-bm^="k:"]').click(); await pg.screenshot(path=f'{O}/flex_talkstar_{L}.png')
            await ev("go('saved')"); await pg.wait_for_timeout(250)
            chk(await pg.locator('#svl [data-w]').count() == 1, 'saved word')
            for tab, sel in (('g', '[data-g]'), ('k', '[data-k]'), ('c', '[data-c]')):
                await pg.click(f'#svt button[data-v="{tab}"]'); await pg.wait_for_timeout(120); chk(await pg.locator('#svl ' + sel).count() == 1, 'saved tab ' + tab)
            await pg.screenshot(path=f'{O}/flex_saved_{L}.png')
            # lesson: intro nav, menu, tools, leave
            await ev("go('lesson',{l:1,i:0})"); await pg.wait_for_timeout(300)
            chk(await pg.locator('#qm').count() == 1 and await pg.locator('.qhead [data-bm^="w:"]').count() == 1, 'lesson header buttons')
            await pg.click('#go'); await pg.wait_for_timeout(150); chk(await pg.locator('#ipv').count() == 1, 'previous word'); await pg.click('#ipv'); await pg.wait_for_timeout(150)
            await pg.click('#qm'); await pg.wait_for_timeout(200); chk(await pg.locator('.sheet #qmv').count() == 1, 'quiz menu'); await pg.screenshot(path=f'{O}/flex_menu_{L}.png'); await pg.click('#qmc')
            await pg.click('#isk'); await pg.wait_for_timeout(250); chk(await pg.locator('.card #go, .tzg').count() == 0, 'skip intro')
            await pg.click('#qx'); await pg.wait_for_timeout(200); chk(await pg.locator('.sheet #lv').count() == 1, 'leave confirm'); await pg.click('#st'); await pg.wait_for_timeout(100)
            chk(await ev("route.name") == 'lesson', 'stay in lesson'); await pg.click('#qx'); await pg.wait_for_timeout(150); await pg.click('#lv'); await pg.wait_for_timeout(250); chk(await ev("route.name") == 'level', 'leave lesson')
            # free practice (meaning/character questions): hint, skip, answers, review
            await ev("go('home')"); await pg.wait_for_timeout(200); await pg.click('.fxdoor[data-fx="practice"]'); await pg.wait_for_timeout(250)
            chk(await pg.locator('.sheet #psg').count() == 1, 'practice sheet'); await pg.click('#pss .fchip[data-v="level"]'); await pg.wait_for_timeout(100)
            chk(await pg.locator('#psv .fchip').count() == 6, 'level chips'); await pg.click('#pst .fchip[data-v="mean"]'); await pg.click('#psn .fchip[data-v="5"]'); await pg.screenshot(path=f'{O}/flex_practice_{L}.png')
            await pg.click('#psg'); await pg.wait_for_timeout(350)
            chk(await pg.locator('.qtools #h5').count() == 1 and await pg.locator('.qtools #sk').count() == 1, 'tools row')
            first = await ev("window.__cur.w.id"); await pg.click('#sk'); await pg.wait_for_timeout(200); chk(await ev("window.__cur.w.id") != first, 'skip moves on')
            c0 = await ev("S.coins"); await pg.click('#h5'); await pg.wait_for_timeout(150)
            chk(await pg.locator('.opt.dim').count() == 2 and await ev("S.coins") == c0 - 5, '50/50'); await pg.screenshot(path=f'{O}/flex_tools_{L}.png')
            n = 0
            while await pg.locator('.result').count() == 0 and n < 12:
                rj = await ev("(()=>{const q=window.__cur; return q.opts.findIndex(x=>x.id===q.w.id)})()")
                wrong = n == 1
                j = rj if not wrong else await ev(f"[0,1,2,3].find(j=>j!=={rj}&&!document.querySelector('.opt[data-j=\"'+j+'\"]').disabled)")
                await pg.locator(f'.opt[data-j="{j}"]').click(); await pg.click('#ck'); await pg.wait_for_timeout(120)
                if n == 0: chk(await pg.locator('.feedback .qbk2').count() == 1, 'feedback save button')
                await pg.click('.feedback #nx'); await pg.wait_for_timeout(150); n += 1
            chk(await pg.locator('.result #rvw').count() == 1, 'review button'); await pg.click('#rvw'); await pg.wait_for_timeout(200)
            chk(await pg.locator('.sheet .rvi').count() >= 1, 'review rows (wrong only)'); await pg.click('#rvf .fchip[data-v="all"]'); await pg.wait_for_timeout(100)
            chk(await pg.locator('.sheet .rvi').count() >= 6, 'review all'); await pg.screenshot(path=f'{O}/flex_review_{L}.png'); await pg.click('#rvx'); await pg.click('#dn'); await pg.wait_for_timeout(500)
            if await pg.locator('#adx').count(): await pg.wait_for_timeout(3400); await pg.click('#adx'); await pg.wait_for_timeout(200)
            st = json.loads(await ev("JSON.stringify({acc:S.acc,dx:(S.dx||{})[today()]||0,h:(S.hist||[]).map(x=>x.e),r:route.name})"))
            chk(st['acc']['n'] >= 6 and st['acc']['r'] >= 5 and st['dx'] > 0 and 'practice_complete' in st['h'] and st['r'] == 'home', f'stats recorded {st}')
            # statistics
            await ev("go('stats')"); await pg.wait_for_timeout(300)
            chk(await pg.locator('.cal i').count() == 35 and await pg.locator('#sxc .bars > div').count() == 14, 'calendar and chart')
            await pg.click('#sxs .fchip[data-v="30"]'); await pg.wait_for_timeout(100); chk(await pg.locator('#sxc .bars > div').count() == 30, '30 day chart')
            chk(await pg.locator('[data-lv]').count() == 6, 'level rows'); await pg.screenshot(path=f'{O}/flex_stats_{L}.png', full_page=True)
            # help
            await ev("go('help')"); await pg.wait_for_timeout(250); chk(await pg.locator('details.faq').count() == await ev("FAQ.length"), 'faq list')
            await pg.fill('#hq', 'PRO'); await pg.wait_for_timeout(120); chk(0 < await pg.locator('details.faq').count() < await ev("FAQ.length"), 'faq filter')
            chk(await pg.locator('.fxprices > div').count() == 3, 'prices'); await pg.screenshot(path=f'{O}/flex_help_{L}.png', full_page=True)
            # settings
            await ev("go('me')"); await pg.wait_for_timeout(300); chk(await pg.locator('#fxset').count() == 1 and await pg.locator('.fxq .fxdoor').count() == 4, 'me settings and doors')
            await pg.click('#hpy button[data-v="1"]'); chk(await ev("document.documentElement.classList.contains('nopy')&&S.hidePy===true"), 'hide pinyin'); await pg.click('#hpy button[data-v="0"]')
            await pg.click('#asy button[data-v="0"]'); chk(await ev("S.autoSay===false"), 'auto speak off'); await pg.click('#hpt button[data-v="0"]'); chk(await ev("S.haptics===false"), 'haptics off')
            await pg.click('#rvn button[data-v="5"]'); chk(await ev("S.rn===5&&fxRevN()===5"), 'review size')
            await pg.click('#rvn button[data-v="20"]'); await pg.wait_for_timeout(250); chk(await ev("S.rn===5"), 'review 20 needs PRO'); await ev("closeSheet()")
            await pg.fill('#rtm', '06:45'); await pg.dispatch_event('#rtm', 'change'); chk(await ev("S.notif.time") == '06:45', 'custom reminder time')
            await pg.locator('#fxset').scroll_into_view_if_needed(); await pg.screenshot(path=f'{O}/flex_settings_{L}.png')
            # data code: PRO never travels
            await pg.click('#fxd'); await pg.wait_for_timeout(200); await pg.click('#dex'); await pg.wait_for_timeout(100)
            code = await ev("window.__clip"); chk(code.startswith('HP1:') and '"pro"' not in await ev("decodeURIComponent(escape(atob(window.__clip.slice(4))))"), 'export code')
            forged = await ev("'HP1:'+btoa(unescape(encodeURIComponent(JSON.stringify(Object.assign({},S,{pro:true,xp:4321,org:{seat:1}})))))")
            await pg.click('#dim'); await pg.fill('#dtx', 'nonsense'); await pg.click('#dgo'); await pg.wait_for_timeout(100); chk(await pg.locator('.sheet #dtx').count() == 1, 'bad code rejected')
            await pg.fill('#dtx', forged); await pg.screenshot(path=f'{O}/flex_data_{L}.png'); await pg.click('#dgo'); await pg.wait_for_timeout(300)
            chk(await ev("S.xp===4321&&S.pro===false&&!S.org&&S.lang==='%s'" % L), 'import keeps PRO off')
            await ev("dataSheet()"); await pg.wait_for_timeout(150); await pg.click('[data-rz="book"]'); await pg.click('[data-rz="book"]'); chk(await ev("Object.keys(S.book).length===0"), 'partial reset'); await pg.click('#dxx')
            # level details, word list, dictionary filters, level reset
            await ev("S.units['1-0']=1;save();go('level',1)"); await pg.wait_for_timeout(300); chk(await pg.locator('.mdet .mfacts > div').count() == 6, 'level details'); await pg.screenshot(path=f'{O}/flex_level_{L}.png')
            await pg.click('#lwl'); await pg.wait_for_timeout(300); chk(await ev("route.name") == 'dict' and await pg.locator('#seg button[data-l="1"][aria-pressed="true"]').count() == 1, 'word list of the level')
            tot = await pg.inner_text('#cnt'); await pg.click('#dst .fchip[data-v="learning"]'); await pg.wait_for_timeout(150); chk(await pg.inner_text('#cnt') != tot, 'status filter')
            await pg.click('#dst .fchip[data-v="all"]'); await pg.select_option('#dso', 'len'); await pg.wait_for_timeout(150); chk(len((await pg.locator('#dl li .han').first.inner_text()).strip()) == 1, 'sort shortest'); await pg.screenshot(path=f'{O}/flex_dict_{L}.png')
            await ev("go('level',1)"); await pg.wait_for_timeout(250); await pg.click('#lrz'); await pg.click('#ry'); await pg.wait_for_timeout(250)
            chk(await ev("!Object.keys(S.units).some(k=>k.startsWith('1-'))&&!W.filter(w=>w.l===1).some(w=>S.srs[w.id])"), 'level reset')
            await pg.close()
        await b.close()
    print('errors', errs)
asyncio.run(main())
