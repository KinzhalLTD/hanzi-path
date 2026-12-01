// Isolated browser storage and a simulated native host; never personal/device saves.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || './browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const html=fs.readFileSync(prepare());
// Use a stable web origin: Chromium file:// init scripts can see an empty
// storage namespace before the document's file storage is attached.
const server=http.createServer((request,response)=>{response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});response.end(html);});
const key='hanzipath.offline.v1';
const seed=lang=>({lang,xp:430,coins:85,srs:{154:{n:3,b:3}},units:{'1-15':1,'2-14':1},lessons:2,book:{},sound:false});
const code=value=>'HP1:'+Buffer.from(JSON.stringify(value)).toString('base64');
async function openData(page){
  await page.locator('.tab[data-k="me"]').click();
  await page.locator('#fxd').click();
  await page.locator('#dim').click();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const target=`http://127.0.0.1:${server.address().port}/`;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  try{
    for(const lang of ['en','ar']){
      const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
      await context.addInitScript(({key,value})=>{
        if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(value));
        Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(Error('denied'))}});
      },{key,value:seed(lang)});
      const page=await context.newPage(), errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(target);
      assert.equal(await page.evaluate(()=>S.hpCurriculum),'legacy-v1');
      assert.deepEqual(await page.evaluate(()=>unitsOf(1)[15].map(w=>w.id)),[151,152,153,154]);
      assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key+':before-release-merge')).xp,key),430);
      await page.locator('[data-fx="search"]').click();
      await page.locator('#sq').fill('你');
      await page.locator('.srow').first().click();
      await page.locator('#bm').click();
      assert(await page.evaluate(()=>Object.keys(S.book).length>0));
      await openData(page);
      await page.locator('#dex').click();
      const exported=await page.locator('#hp-export-code').inputValue();
      assert(exported.startsWith('HP1:'));
      await page.locator('#hp-select-code').click();
      assert.equal(await page.locator('#hp-export-code').evaluate(el=>el.selectionEnd-el.selectionStart),exported.length);
      await page.locator('#hp-export-close').click();
      await openData(page);
      await page.locator('#dtx').fill('HP1:not-valid');
      await page.locator('#dgo').click();
      assert.equal(await page.evaluate(()=>S.xp),430);
      const imported={...seed(lang),hpCurriculum:'legacy-v1',xp:777,coins:92};
      await page.locator('#dtx').fill(code(imported));
      await page.locator('#dgo').click();
      await page.locator('.hp-home').waitFor();
      assert.equal(await page.evaluate(()=>S.xp),777);
      await page.reload();
      assert.equal(await page.evaluate(()=>S.xp),777);
      assert.deepEqual(await page.evaluate(()=>unitsOf(1)[15].map(w=>w.id)),[151,152,153,154]);
      await page.locator('.tab[data-k="me"]').click();
      await page.locator('[data-fx="help"]').click();
      assert.equal(await page.locator('#hr,#hm,.fxprices').count(),0,'No unsupported purchase/restore UI');
      assert.equal(await page.locator('#hp-help-pro').count(),1);
      await page.locator('#hq').fill(lang==='ar'?'تسجيل الدخول':'sign in');
      assert.match(await page.locator('#hf').innerText(),lang==='ar'?/لا يزامن/:/does not automatically sync/);
      await page.locator('.tab[data-k="me"]').click();
      await page.locator('#rz').click();
      await page.locator('#hp-confirm').click();
      await page.waitForFunction(()=>S.xp===0 && !hpReplacingProgress);
      assert.equal(await page.evaluate(key=>localStorage.getItem(key+':before-release-merge'),key),null);
      assert.equal(await page.evaluate(()=>S.hpCurriculum),'release-2026-11');
      assert.equal(await page.evaluate(()=>unitsOf(1).length),15);
      assert.deepEqual(errors,[]);
      await context.close();
      console.log(`PASS: ${lang} legacy lessons, search/bookmark, clipboard-denied export, invalid/valid import, reload and confirmed backup deletion.`);
    }
    const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
    await context.addInitScript(value=>{
      window.__fixtureWrites=[];
      window.ReactNativeWebView={postMessage(raw){
        const msg=JSON.parse(raw);
        if(msg.type==='save') window.__fixtureWrites.push(msg);
        else if(msg.id) setTimeout(()=>window.__fromNative({id:msg.id,ok:false,unavailable:true}),0);
      }};
      addEventListener('load',()=>window.__restoreHanziState(value));
    },seed('en'));
    const page=await context.newPage();
    await page.goto(target);
    await openData(page);
    await page.locator('#dtx').fill(code({...seed('en'),hpCurriculum:'legacy-v1',xp:888}));
    await page.locator('#dgo').click();
    await page.waitForFunction(()=>window.__fixtureWrites.some(x=>x.id));
    assert.equal(await page.evaluate(()=>S.xp),430);
    assert.equal(await page.locator('#app').evaluate(el=>el.inert),true);
    const count=await page.evaluate(()=>window.__fixtureWrites.length);
    await page.evaluate(()=>save());
    assert.equal(await page.evaluate(()=>window.__fixtureWrites.length),count,'Autosave must not race a pending import');
    await page.evaluate(()=>{const msg=window.__fixtureWrites.filter(x=>x.id).at(-1);window.__fromNative({id:msg.id,ok:false});});
    await page.locator('#dgo:not([disabled])').waitFor();
    assert.equal(await page.evaluate(()=>S.xp),430);
    await page.locator('#dgo').click();
    await page.waitForFunction(()=>window.__fixtureWrites.filter(x=>x.id).length===2);
    await page.evaluate(()=>{const msg=window.__fixtureWrites.filter(x=>x.id).at(-1);window.__fromNative({id:msg.id,ok:true});});
    await page.waitForFunction(()=>S.xp===888 && !hpReplacingProgress);
    await context.close();
    console.log('PASS: simulated native import kept old progress while pending/failed, blocked competing autosaves, and applied exactly the acknowledged retry.');
  }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
