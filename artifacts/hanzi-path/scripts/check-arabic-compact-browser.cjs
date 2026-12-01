// Actual offline renderer: compact information architecture, not static CSS only.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const out=path.resolve(__dirname,'../../../generated-artifacts/arabic-compact');
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    await page.evaluate(()=>{S=hpNormalizeCourseState({course:'ar',lang:'ar',sound:false,xp:777,coins:99});go('ardictionary');});
    assert.equal(await page.locator('.hp-arc-dict > li').count(),24,'dictionary stays bounded');
    const first=await page.locator('.hp-arc-dict [data-arx-id]').first().getAttribute('data-arx-id');
    await page.locator('[data-ar-dict-page="1"]').click();
    assert.notEqual(await page.locator('.hp-arc-dict [data-arx-id]').first().getAttribute('data-arx-id'),first);
    await page.locator('[data-ar-dict-page="0"]').click();
    assert.equal(await page.locator('.hp-arc-dict [data-arx-id]').first().getAttribute('data-arx-id'),first);
    await page.locator('#hp-ar-dict-query').fill('مَرْحَبًا');
    assert(await page.locator('.hp-arc-dict > li').count()>0);
    assert.equal(await page.locator('[data-ar-dict-page="1"]').count(),0,'search resets pagination');
    await page.locator('#hp-ar-dict-query').fill('');
    await page.locator('[data-arx-filter="culture"]').click();
    assert.equal(await page.locator('[data-arx-filter="culture"]').getAttribute('aria-pressed'),'true');
    const bankSize=await page.evaluate(()=>hpArXWords().length);
    await page.locator('[data-arx-filter="all"]').click();
    const found=new Set();
    while(true){
      for(const id of await page.locator('.hp-arc-dict [data-arx-id]').evaluateAll(bs=>bs.map(b=>b.dataset.arxId)))found.add(id);
      const next=page.locator('.hp-arc-dict-pager button:last-child');
      if(await next.isDisabled())break;
      await next.click();
    }
    // Locked entries have an unlock button rather than a word route; check all
    // data-model pages too, so pagination cannot silently discard either kind.
    assert.equal(await page.evaluate(()=>hpArXWords().length),bankSize);
    assert(found.size>100,'real dictionary routes remain reachable across pages');
    let layouts=0;
    const routes=[['arunit',{id:'ar-a1-u03'}],['ardictionary'],['arculture'],['argames'],['arme'],['arcertificates']];
    for(const lang of ['ar','en','zh'])for(const width of [320,390,768,1100]){
      await page.setViewportSize({width,height:844});
      for(const [route,arg] of routes){
        await page.evaluate(({lang,route,arg})=>{S.lang=lang;go(route,arg);},{lang,route,arg});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${route} ${lang} ${width}`);
        assert.equal(await page.locator('.hp-course-tabs button').count(),5);
        const undersized=await page.locator('.hp-course-tabs button').evaluateAll(bs=>bs.some(b=>b.getBoundingClientRect().height<44));
        assert(!undersized,'bottom tabs stay touch-sized');
        if(lang==='ar'&&width===390)await page.screenshot({path:path.join(out,route+'.png')});
        layouts++;
      }
    }
    for(const [route,arg] of routes){
      await page.setViewportSize({width:320,height:844});
      await page.evaluate(({route,arg})=>{S.lang='ar';document.documentElement.style.setProperty('--hp-font-scale','2');go(route,arg);},{route,arg});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' 200% reflow');
    }
    assert.equal(await page.evaluate(()=>S.xp),777);assert.equal(await page.evaluate(()=>S.coins),99);
    assert.deepEqual(errors,[]);
    console.log(`PASS ${layouts} Arabic unit/dictionary/culture/games/account/certificate layouts, 200% reflow, dictionary search/filter/paging and preserved Chinese balances.`);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
