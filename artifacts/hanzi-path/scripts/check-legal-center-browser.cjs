// Actual offline renderer: in-app Legal & support center, full policy reader,
// device check and their entry points in both courses and all three languages.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const {copy}=require('./legal.cjs');
const out=path.resolve(__dirname,'../../../generated-artifacts/legal-center');
const sections=key=>(copy[key].en.match(/<h2>/g)||[]).length;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  for(const key of ['privacy','terms'])for(const lang of ['ar','zh'])
    assert.equal((copy[key][lang].match(/<h2>/g)||[]).length,sections(key),`${key} ${lang} has the same sections as English`);
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[],opened=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    // Outside the native app, links use window.open; record instead of navigating.
    await page.exposeFunction('__recordOpen',url=>opened.push(url));
    await page.evaluate(()=>{window.open=url=>{window.__recordOpen(String(url));return null;};});
    const settle=()=>page.waitForTimeout(50);
    for(const [course,lang] of [['zh','en'],['zh','ar'],['zh','zh'],['ar','ar'],['ar','en'],['ar','zh']]){
      await page.evaluate(([course,lang])=>{S=hpNormalizeCourseState({...S,course,lang,sound:true});NAV.stack=[];go(course==='ar'?'arme':'me');},[course,lang]);
      const entry=course==='ar'?'[data-hp-action="legal"]':'#hp-legal-center';
      assert.equal(await page.locator(entry).count(),1,`${course}/${lang}: legal entry on Me`);
      assert.equal(await page.locator(course==='ar'?'[data-hp-action="device"]':'#hp-device-check').count(),1,`${course}/${lang}: device entry on Me`);
      await page.locator(entry).first().click();
      assert.equal(await page.evaluate(()=>route.name),'hplegal');
      const rows=await page.locator('.hp-lc-row').count();
      assert.equal(rows,11,`${course}/${lang}: policies, contact and device rows`);
      const about=await page.locator('.hp-lc-about').innerText();
      assert.match(about,/Kinzhal LTD Co\./);assert.match(about,/1\.0\.0/);assert.match(about,/2026/);
      if(course==='ar')assert.equal(await page.locator('.hp-arx-tab.on').getAttribute('data-course-route'),'arme','Me tab stays active');
      else assert.equal(await page.locator('.tabbar .tab[aria-current="page"]').getAttribute('data-k'),'me','Me tab stays active');
      const dir=await page.locator('.hp-lc-page').getAttribute('dir');
      assert.equal(dir,lang==='ar'?'rtl':'ltr');
      const small=await page.locator('.hp-lc-row,.hp-lc-back').evaluateAll(els=>els.filter(el=>el.getBoundingClientRect().height<44).length);
      assert.equal(small,0,'44pt minimum controls');
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
      assert(overflow<=1,`${course}/${lang}: no horizontal overflow`);
      await page.screenshot({path:path.join(out,`center-${course}-${lang}.png`),fullPage:true});
      // Full policy reader: every section, table of contents and language switch.
      await page.locator('[data-lc="privacy"]').click();
      assert.equal(await page.locator('.sheet .hp-lc-doc h2').count(),sections('privacy'));
      assert.equal(await page.locator('.sheet .hp-lc-toc a').count(),sections('privacy'));
      assert.equal(await page.locator('.sheet .hp-lc-reader').getAttribute('lang'),lang==='zh'?'zh-Hans':lang);
      await page.locator('.sheet [data-lc-lang="ar"]').click();
      assert.equal(await page.locator('.sheet .hp-lc-reader').getAttribute('dir'),'rtl');
      assert.equal(await page.locator('.sheet [data-lc-lang="ar"]').getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('.sheet .hp-lc-doc h2').count(),sections('privacy'));
      await page.locator('.sheet [data-lc-lang="en"]').click();
      await page.locator('.sheet .hp-lc-toc a').nth(2).click();
      if(course==='zh'&&lang==='en')await page.locator('.sheet > div').screenshot({path:path.join(out,'reader-privacy-en.png')});
      await page.locator('#hp-legal-close').click();
      assert.equal(await page.locator('.sheet').count(),0);
      await page.locator('[data-lc="terms"]').click();
      assert.equal(await page.locator('.sheet .hp-lc-doc h2').count(),sections('terms'));
      assert.match(await page.locator('.sheet .hp-lc-doc').innerText(),/it@kinbss\.org/);
      await page.locator('#hp-legal-close').click();
      opened.length=0;
      for(const action of ['email','support','whatsapp','website','apps','eula','subscriptions'])await page.locator(`[data-lc="${action}"]`).click();
      await settle();
      assert.deepEqual(opened,['mailto:it@kinbss.org','https://kinzhal.space/hanzi-path/support/','https://wa.me/966547245934','https://kinzhal.space/hanzi-path/','https://kinzhal.space/apps/',
        'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/','https://apps.apple.com/account/subscriptions']);
      // Device check: runs in the browser preview without native bridge.
      await page.locator('[data-lc="device"]').click();
      assert.equal(await page.evaluate(()=>route.name),'hpdevice');
      await page.waitForFunction(()=>hpDeviceState&&!hpDeviceState.running,null,{timeout:15000});
      const ids=await page.locator('.hp-lc-check').evaluateAll(els=>els.map(el=>el.dataset.check));
      for(const id of ['storage','arvoice','zhvoice','timing','artext','zhtext','sound','network','legal','display','version'])assert(ids.includes(id),`device check row ${id}`);
      assert.equal(await page.locator('[data-check="storage"]').getAttribute('class'),'hp-lc-check is-pass');
      assert.equal(await page.locator('[data-check="artext"]').getAttribute('class'),'hp-lc-check is-pass','bundled Naskh joins Arabic letters');
      assert.equal(await page.locator('[data-check="legal"]').getAttribute('class'),'hp-lc-check is-pass');
      const report=await page.evaluate(()=>hpDeviceReportText());
      assert.match(report,/^Hanzi Path device check/);assert.doesNotMatch(report,/xp|coins|@/i,'report carries no personal data');
      opened.length=0;
      await page.locator('[data-dev="mail"]').click();
      await settle();
      assert.equal(opened.length,1);
      assert.match(opened[0],/^mailto:it@kinbss\.org\?subject=Hanzi%20Path%20device%20check&body=/);
      if(lang!=='zh'||course==='ar')await page.screenshot({path:path.join(out,`device-${course}-${lang}.png`),fullPage:true});
      await page.locator('[data-lc="back"]').click();
      assert.equal(await page.evaluate(()=>route.name),'hplegal','back returns to the center');
      await page.locator('[data-lc="back"]').click();
      assert.equal(await page.evaluate(()=>route.name),course==='ar'?'arme':'me','back returns to Me');
    }
    // Paywall/sign-in contexts still open the full reader as a sheet.
    await page.evaluate(()=>{S=hpNormalizeCourseState({...S,course:"zh",lang:"en"});go('home');openUrl(LEGAL.terms);});
    assert.equal(await page.locator('.sheet .hp-lc-reader[data-doc="terms"]').count(),1);
    // Light theme readability of the reader and device rows.
    await page.evaluate(()=>{closeSheet();S=hpNormalizeCourseState({...S,course:"ar",lang:"zh",theme:"light"});applyTheme();go('hplegal');});
    await page.screenshot({path:path.join(out,'center-ar-zh-light.png'),fullPage:true});
    // Dictionary ordering: exact matches first, then a stable Arabic or pinyin order.
    await page.evaluate(()=>{S=hpNormalizeCourseState({...S,course:'ar',lang:'zh',theme:'dark'});applyTheme();go('ardictionary');});
    const firstIds=()=>page.locator('.hp-arc-dict [data-arx-id]').evaluateAll(bs=>bs.slice(0,6).map(b=>b.dataset.arxId));
    const course=await firstIds();
    await page.locator('[data-ar-dict-sort="arabic"]').click();
    const arabicOrder=await page.evaluate(()=>{const c=new Intl.Collator('ar',{sensitivity:'base'});
      const w=hpArDictOrder(hpArXWords(),'', 'arabic').map(x=>hpArXPlain(x.ar));return w.every((x,i)=>!i||c.compare(w[i-1],x)<=0);});
    assert(arabicOrder,'Arabic A–Z order');
    assert.notDeepEqual(await firstIds(),course);
    assert.equal(await page.locator('[data-ar-dict-sort="arabic"]').getAttribute('aria-pressed'),'true');
    await page.locator('[data-ar-dict-sort="chinese"]').click();
    assert.notDeepEqual(await firstIds(),course);
    await page.locator('[data-ar-dict-sort="course"]').click();
    assert.deepEqual(await firstIds(),course,'lesson order restores the original order');
    const target=await page.evaluate(()=>hpArXWords().find(w=>!w.locked&&hpArXPlain(w.ar).length>=4&&hpArXWords().filter(x=>hpArXPlain(x.ar).includes(hpArXPlain(w.ar))).length>1));
    if(target){
      await page.locator('#hp-ar-dict-query').fill(target.ar);
      assert.equal(await page.locator('.hp-arc-dict [data-arx-id]').first().getAttribute('data-arx-id'),target.id,'exact match ranks first');
    }
    // Culture chapter: All / To read / Completed filter.
    const chapter=await page.evaluate(()=>hpArCLChapterModels().find(c=>c.complete&&c.total>8)?.k);
    await page.evaluate(k=>go('archapter',{id:k}),chapter);
    const total=await page.evaluate(k=>hpArCLChapterModels().find(c=>c.k===k).total,chapter);
    const countText=()=>page.locator('#hp-cl-results .hp-arx-count').innerText();
    assert.match(await countText(),new RegExp(String(total)));
    await page.locator('[data-cl-show="done"]').click();
    assert.equal(await page.locator('#hp-cl-results .hp-cl-list > li').count(),0);
    assert.equal(await page.locator('.hp-cl-status-empty').count(),1);
    await page.locator('[data-cl-show="todo"]').click();
    assert.match(await countText(),new RegExp(String(total)));
    const firstId=await page.locator('#hp-cl-results [data-arx-route="arcard"]').first().getAttribute('data-arx-id');
    await page.evaluate(id=>{const p=hpArProgress();p.quests['extra:culture:'+id]={done:true,at:Date.now()};},firstId);
    const marked=await page.evaluate(id=>hpArCLDone(id),firstId);
    if(marked){
      await page.evaluate(k=>go('archapter',{id:k}),chapter);
      await page.locator('[data-cl-show="done"]').click();
      assert.equal(await page.locator('#hp-cl-results .hp-cl-list > li').count(),1);
      await page.locator('[data-cl-show="todo"]').click();
      assert.match(await countText(),new RegExp(String(total-1)));
    }
    await page.locator('[data-cl-show="all"]').click();
    await page.screenshot({path:path.join(out,'chapter-filter.png')});
    assert.deepEqual(errors,[]);
    console.log('PASS: Arabic dictionary sort (lesson/Arabic/pinyin) with exact-match ranking; culture chapter All/To read/Completed filter.');
    console.log('PASS: legal & support center, trilingual policy reader, contact links, device check and Me entry points in both courses (EN/AR/ZH, RTL, 44pt, no overflow).');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
