// Display-only browser references, not Apple catalogue or receipt evidence.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
(async()=>{
  const browser=await chromium.launch();
  try{
    const url=pathToFileURL(prepare()).href;
    for(const lang of ['en','ar','zh']){
      const page=await browser.newPage({viewport:{width:390,height:844}});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);
      const billing=await page.evaluate(lang=>{
        __restoreHanziState({...hpFreshState(),lang,xp:80,coins:100});
        go('home');hpOpenProInfo(document.activeElement);
        return JSON.stringify(hpNativeStatus.billing);
      },lang);
      for(const [key,price] of [['monthly','SAR 37.99'],['yearly','SAR 379.99']]){
        const card=page.locator(`[data-pro-plan="${key}"]`);
        assert.equal(await card.locator('.hp-pro-amount').textContent(),price);
        assert.equal(await card.locator('.hp-pro-amount').getAttribute('data-price-state'),'preview');
        assert(await card.locator('.hp-pro-preview-label').isVisible());
        assert.equal(await card.locator('.hp-pro-preview-label').textContent(),
          lang==='ar'?'سعر مرجعي للعرض':lang==='zh'?'预览参考价':'Preview price');
        await card.click();assert.equal(await card.getAttribute('aria-checked'),'true');
        assert(await page.locator('#hp-buy-monthly').isDisabled());
      }
      for(const width of [320,390,768,1024]){
        await page.setViewportSize({width,height:844});
        await page.evaluate(()=>document.documentElement.style.fontSize='200%');
        assert(await page.locator('html').evaluate(el=>el.scrollWidth<=innerWidth+1));
        for(const amount of await page.locator('.hp-pro-amount').all()){
          assert(await amount.isVisible());
          assert(await amount.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Reference price clipped');
        }
      }
      await page.evaluate(()=>document.querySelector('#hp-buy-monthly').click());
      assert.equal(await page.evaluate(()=>S.pro),false);
      assert.equal(await page.evaluate(()=>S.xp),80);
      assert.equal(await page.evaluate(()=>S.coins),100);
      assert.equal(await page.evaluate(()=>JSON.stringify(hpNativeStatus.billing)),billing);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log(`PASS ${lang}: labelled browser references, plan switching, disabled checkout, unchanged billing/progress, 320–1024px and 200% text.`);
    }
    const native=await browser.newPage();
    await native.addInitScript(()=>{window.ReactNativeWebView={postMessage:()=>{}};});
    await native.goto(url);
    await native.evaluate(()=>{
      __restoreHanziState({...hpFreshState(),lang:'en'});
      go('home');hpOpenProInfo(document.activeElement);
    });
    assert.equal(await native.locator('.hp-pro-amount[data-price-state="missing"]').count(),2);
    assert.equal(await native.locator('.hp-pro-preview-label:visible').count(),0);
    assert(await native.locator('#hp-buy-monthly').isDisabled());
    assert.equal(await native.evaluate(()=>S.pro),false);
    console.log('PASS: native unavailable catalogue has no reference-price fallback and no checkout or Pro grant.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
