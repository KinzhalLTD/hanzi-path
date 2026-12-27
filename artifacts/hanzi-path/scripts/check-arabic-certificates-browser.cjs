const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const out=path.resolve(__dirname,'../../../generated-artifacts/arabic-certificates');
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    await page.evaluate(()=>{
      S=hpNormalizeCourseState({course:'ar',lang:'ar',sound:false,xp:777,coins:99});
      go('arcertificates');
    });
    assert.equal(await page.locator('.hp-ar-cert-card').count(),10);
    assert.equal(await page.locator('.hp-ar-cert-card.is-earned').count(),0);
    await page.locator('[data-ar-cert-sample]').click();
    await page.locator('#hp-ar-cert-image').evaluate(img=>new Promise((resolve,reject)=>{
      if(img.complete&&img.naturalWidth)return resolve();
      img.onload=resolve;img.onerror=reject;
    }));
    assert.equal(await page.locator('#hp-ar-cert-share').count(),0,'sample cannot be exported as earned');
    assert.equal(await page.locator('#hp-ar-cert-image').evaluate(img=>img.naturalWidth),1600);
    await page.locator('#hp-ar-cert-close').click();
    await page.evaluate(()=>{
      S.courseProgress.ar.units[hpArData().units.find(u=>u.id==='ar-a1-u01').id]={done:true,accuracy:.9};
      window.fixtureWrites=[];window.fixtureSaveMode='fail';
      hpReplaceProgress=async draft=>{
        window.fixtureWrites.push(JSON.stringify(draft));
        if(window.fixtureSaveMode==='fail')return false;
        S=draft;localStorage.setItem(KEY,JSON.stringify(draft));return true;
      };
      go('arcertificates');
    });
    await page.locator('[data-ar-cert-id="ar-cert-first-unit"]').click();
    await page.getByRole('button',{name:'إعادة محاولة الحفظ',exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>S.courseProgress.ar.certificates.length),0);
    await page.evaluate(()=>window.fixtureSaveMode='ok');
    await page.getByRole('button',{name:'إعادة محاولة الحفظ',exact:true}).click();
    await page.locator('#hp-ar-cert-name').waitFor();
    assert.equal(await page.evaluate(()=>fixtureWrites[0]===fixtureWrites[1]),true,'retry identical draft');
    assert.equal(await page.evaluate(()=>S.xp),777);
    assert.equal(await page.evaluate(()=>S.coins),99);
    assert.equal(await page.evaluate(()=>S.courseProgress.ar.certificates.length),1);
    await page.locator('#hp-ar-cert-name').fill('لَيْلَى أحمد');
    await page.locator('#hp-ar-cert-download:enabled').waitFor();
    const downloadEvent=page.waitForEvent('download');
    await page.locator('#hp-ar-cert-download').click();
    const download=await downloadEvent;
    await download.saveAs(path.join(out,'earned-test-certificate.png'));
    assert.equal(fs.readFileSync(path.join(out,'earned-test-certificate.png')).subarray(1,4).toString(),'PNG');
    await page.evaluate(()=>{
      Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
      Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Cancelled','AbortError');}});
    });
    await page.locator('#hp-ar-cert-share:enabled').click();
    await page.getByText('أُلغيت المشاركة؛ شهادتك محفوظة.',{exact:true}).waitFor();
    await page.locator('#hp-ar-cert-close').click();
    for(const lang of ['ar','en','zh'])for(const width of [320,390,768,1100]){
      await page.setViewportSize({width,height:844});
      await page.evaluate(lang=>{S.lang=lang;go('arcertificates');},lang);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),lang+' '+width);
      assert.equal(await page.locator('.hp-ar-cert-card.is-earned').count(),1);
    }
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(()=>{S.lang='ar';go('arcertificates');});
    await page.screenshot({path:path.join(out,'certificates-ar.png')});
    await page.reload();
    await page.evaluate(()=>go('arcertificates'));
    assert.equal(await page.evaluate(()=>hpArCertificates()[0].issued),true,'issuance survives reload');
    assert.equal(await page.evaluate(()=>S.xp),777);
    assert.deepEqual(errors,[]);
    // Native share payload and explicit unavailable feedback; fake host only.
    const nativePage=await browser.newPage({viewport:{width:390,height:844}});
    await nativePage.addInitScript(()=>{
      window.fixtureShareMode='ok';window.fixtureShares=[];
      window.ReactNativeWebView={postMessage:raw=>{
        const m=JSON.parse(raw);
        if(m.type==='share')window.fixtureShares.push(m);
        if(m.id)setTimeout(()=>window.__fromNative?.({id:m.id,ok:m.type==='share'&&window.fixtureShareMode==='ok'}),0);
      }};
    });
    await nativePage.goto(pathToFileURL(prepare()).href);
    await nativePage.evaluate(()=>{
      window.__hanziHydrated=true;
      S=hpNormalizeCourseState({course:'ar',lang:'en',sound:false,courseProgress:{ar:{
        ...hpNewArabicProgress(),units:{'ar-a1-u01':{done:true}},
        certificates:['ar-cert-first-unit'],quests:{'certificate:ar-cert-first-unit':{done:true,issuedAt:'2026-12-01T10:00:00.000Z'}}
      }}});
      go('arcertificates');
    });
    await nativePage.locator('[data-ar-cert-id="ar-cert-first-unit"]').click();
    await nativePage.locator('#hp-ar-cert-name').fill('Learner Name');
    await nativePage.locator('#hp-ar-cert-share:enabled').click();
    await nativePage.waitForFunction(()=>fixtureShares.length===1);
    assert.match(await nativePage.evaluate(()=>fixtureShares[0].image),/^data:image\/png;base64,/);
    await nativePage.locator('#hp-ar-cert-share:enabled').waitFor();
    await nativePage.evaluate(()=>fixtureShareMode='fail');
    await nativePage.locator('#hp-ar-cert-share').click();
    await nativePage.getByText('Could not share or save. Try again.',{exact:true}).waitFor();
    console.log('PASS Arabic certificate preview → eligible milestone → failed save/identical retry → Arabic name → PNG export → reload → native share/error fixture; 12 responsive language/width combinations; Chinese balances unchanged.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
