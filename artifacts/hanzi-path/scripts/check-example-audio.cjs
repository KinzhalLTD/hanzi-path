// Owned bridge fixtures: verifies controls and payloads, not actual iPhone sound or receipts.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
(async()=>{
  const browser=await chromium.launch();
  try{
    for(const lang of process.argv.includes('--browser-only')?[]:['en','ar','zh']){
      const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{
        window.__exampleFixture={spoken:[],stops:0,mode:'pending'};
        window.ReactNativeWebView={postMessage:raw=>{
          const m=JSON.parse(raw),f=window.__exampleFixture;
          if(m.type==='speak'){
            f.spoken.push(m);
            if(f.mode==='pending')return;
          }
          if(m.type==='speakStop')f.stops++;
          setTimeout(()=>window.__fromNative?.({id:m.id,ok:f.mode!=='fail'||m.type!=='speak',unavailable:f.mode==='fail'&&m.type==='speak'}),0);
        }};
      });
      await page.goto(pathToFileURL(prepare()).href);
      await page.evaluate(lang=>{
        __restoreHanziState({...hpFreshState(),lang,autoSay:false,xp:80,coins:100});
        go('home');hpOpenProInfo(document.activeElement);
      },lang);
      assert.equal(await page.locator('.hp-pro-amount[data-price-state="missing"]').count(),2);
      assert(await page.locator('#hp-buy-monthly').isDisabled());
      await page.evaluate(()=>hpReceiveIntegrations({signedIn:false,billing:{status:'ready',active:false,plans:{
        monthly:{status:'ready',price:'٣٧٫٤٥ ر.س.',amount:37.45,currency:'SAR'},
        yearly:{status:'unavailable',amount:337.06,currency:'SAR',reason:'price-configuration'},
      }}}));
      const yearly=page.locator('[data-pro-plan="yearly"]');
      for(const width of [320,390,768,1024]){
        await page.setViewportSize({width,height:844});
        for(const key of ['monthly','yearly']){
          const amount=page.locator(`[data-pro-plan="${key}"] .hp-pro-amount`);
          assert(await amount.isVisible());
          assert.equal(await amount.getAttribute('data-price-state'),'available');
          assert(await amount.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Amount clipped');
        }
      }
      await yearly.click();assert(await page.locator('#hp-buy-monthly').isDisabled());
      await page.locator('#hp-pro-close').click();
      const sentence=await page.evaluate(()=>{
        const word=W.find(w=>w.h==='的'&&w.ex);window.__exampleWord=word.id;
        const m=$('#app');m.innerHTML='';
        runQuiz(m,{intro:[word],questions:[],back:()=>go('home')});
        return word.ex.zh;
      });
      const normal=page.locator('.hp-example-button[data-slow="0"]');
      const slow=page.locator('.hp-example-button[data-slow="1"]');
      for(const width of [320,390,768,1024]){
        await page.setViewportSize({width,height:844});
        for(const button of [normal,slow]){
          assert(await button.isVisible());
          assert((await button.boundingBox()).height>=44);
        }
        assert(await page.locator('html').evaluate(el=>el.scrollWidth<=innerWidth+1));
      }
      await normal.click();
      const first=await page.evaluate(()=>__exampleFixture.spoken.at(-1));
      assert.equal(first.text,sentence);assert.equal(first.lang,'zh-CN');
      assert.equal(await normal.getAttribute('aria-pressed'),'true');
      await slow.click();
      const second=await page.evaluate(()=>__exampleFixture.spoken.at(-1));
      assert(second.rate<first.rate);
      await page.evaluate(id=>__fromNative({id,ok:true}),first.id);
      assert.equal(await slow.getAttribute('aria-pressed'),'true','A stale completion must not clear the new sentence');
      await slow.click();
      assert.equal(await slow.getAttribute('aria-pressed'),'false');
      assert.equal(await page.locator('.hp-example-note').textContent(),'');
      await page.evaluate(()=>{S.sound=false;});
      const count=await page.evaluate(()=>__exampleFixture.spoken.length);
      await normal.click();
      assert.equal(await page.evaluate(()=>__exampleFixture.spoken.length),count);
      assert((await page.locator('.hp-example-note').textContent()).length>0);
      await page.evaluate(()=>{S.sound=true;__exampleFixture.mode='fail';});
      await normal.click();
      await page.waitForFunction(()=>document.querySelector('.hp-example-button')?.getAttribute('aria-pressed')==='false');
      assert((await page.locator('.hp-example-note').textContent()).length>0);
      await page.evaluate(()=>{__exampleFixture.mode='pending';});
      await normal.click();
      await page.evaluate(()=>go('word',__exampleWord));
      assert.equal(await page.evaluate(()=>hpExampleButton),null);
      assert.equal(await page.locator('#wbody .hp-example-button').count(),2);
      assert.equal(await page.evaluate(()=>S.xp),80);assert.equal(await page.evaluate(()=>S.coins),100);
      assert.deepEqual(errors,[]);
      console.log(`PASS ${lang}: visible prices/blocked checkout, Mandarin example/slow/stop, stale completion, sound-off/failure/navigation, dictionary examples, 320–1024px, unchanged progress (fixtures).`);
      await page.close();
    }
    const page=await browser.newPage({viewport:{width:390,height:844}});
    await page.goto(pathToFileURL(prepare()).href);
    await page.evaluate(()=>{
      __restoreHanziState({...hpFreshState(),lang:'ar',autoSay:false});
      window.__webExample={spoken:[],voice:true,fail:false};
      webVoice=()=>__webExample.voice?{lang:'zh-CN'}:null;
      window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
      Object.defineProperty(window,'speechSynthesis',{value:{
        cancel(){__webExample.current?.onerror?.({error:'interrupted'});},
        speak(utterance){
          if(__webExample.fail)throw Error('fixture-unavailable');
          __webExample.current=utterance;__webExample.spoken.push({text:utterance.text,lang:utterance.lang,rate:utterance.rate});
        },
      }});
      go('home');const m=$('#app');m.innerHTML='';
      runQuiz(m,{intro:[W.find(w=>w.h==='的'&&w.ex)],questions:[],back:()=>go('home')});
    });
    const normal=page.locator('.hp-example-button[data-slow="0"]'),slow=page.locator('.hp-example-button[data-slow="1"]');
    await normal.click();
    assert.equal(await page.evaluate(()=>__webExample.spoken[0].lang),'zh-CN');
    await slow.click();
    assert(await page.evaluate(()=>__webExample.spoken[1].rate<__webExample.spoken[0].rate));
    await page.evaluate(()=>__webExample.current.onend());
    await page.waitForFunction(()=>hpExampleButton===null);
    await page.evaluate(()=>{__webExample.voice=false;});
    await normal.click();
    assert.equal(await page.evaluate(()=>__webExample.spoken.length),2);
    assert((await page.locator('.hp-example-note').textContent()).length>0);
    await page.evaluate(()=>{__webExample.voice=true;__webExample.fail=true;});
    await normal.click();
    await page.waitForFunction(()=>hpExampleButton===null);
    assert((await page.locator('.hp-example-note').textContent()).length>0);
    console.log('PASS browser speech: Mandarin/slow payload, interruption, completion, missing voice and playback failure (fixtures).');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
