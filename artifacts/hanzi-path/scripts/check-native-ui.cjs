// Bridge-contract fixtures, NOT real Apple/Firebase/notification/widget tests.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
(async()=>{
  const browser=await chromium.launch();
  try{
    for(const lang of ['en','ar']){
      const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.addInitScript(()=>{
        window.__fixture={messages:[],save:'ok',granted:false,purchase:'cancel',active:false};
        window.__billingFixture=()=>({status:'ready',active:window.__fixture.active,price:'SAR 37.99',plans:{
          monthly:{status:'ready',price:'SAR 37.99',amount:37.99,currency:'SAR'},
          yearly:{status:'ready',price:'SAR 379.99',amount:379.99,currency:'SAR'},
        }});
        const snapshot=()=>({signedIn:true,epoch:1,cloudReady:true,billing:window.__billingFixture(),team:null});
        window.ReactNativeWebView={postMessage:raw=>{
          const m=JSON.parse(raw),f=window.__fixture;f.messages.push(m);
          let r={ok:true};
          if(m.type==='save'&&f.save==='fail')r={ok:false,error:'storage'};
          if(m.type==='purchase'){
            if(f.purchase==='hold')return;
            if(f.purchase==='cancel')r={ok:false,cancelled:true};
            else if(f.purchase==='pending')r={ok:false,pending:true};
            else{f.active=true;r={ok:true,active:true,snapshot:snapshot()};}
          }
          if(m.type==='restore')r={ok:true,active:f.active,snapshot:snapshot()};
          if(m.type==='cloud:inspect')r={ok:true,exists:true,xp:777,epoch:1};
          if(m.type==='cloud:restore')r={ok:true,epoch:1,state:{hpCurriculum:'release-2026-11',xp:777,coins:88,units:{},srs:{},pro:true,user:{uid:'forged'}}};
          if(m.type==='notify:status')r={ok:true,enabled:false,granted:f.granted,canAskAgain:false};
          if(m.type==='notify:permission')r={ok:true,granted:f.granted,canAskAgain:false};
          if(m.type==='notify:configure')r={ok:true,enabled:m.enabled,granted:true};
          if(m.type==='org:call')r={ok:false,error:'team-unavailable'};
          if(m.type==='widget')r={ok:false,error:'widget-native-build'};
          setTimeout(()=>window.__fromNative?.({id:m.id,...r}),0);
        }};
      });
      await page.goto(pathToFileURL(prepare()).href);
      await page.evaluate(lang=>{
        window.__hanziAccountAvailable=true;
        window.__restoreHanziState({...hpFreshState(),lang,xp:80,coins:100});
        window.__fromNative({type:'hp:integrations',signedIn:true,epoch:1,cloudReady:true,billing:window.__billingFixture(),team:null});
        go('home');
        if(!unitFree(1,0)||unitFree(2,0)||grFree({l:2}))throw Error('Free/paid content boundary is wrong');
        S.pro=true;
        if(unitFree(2,0))throw Error('An editable local Pro flag granted access');
        window.__fromNative({type:'hp:integrations',signedIn:false,epoch:1,cloudReady:false,billing:{status:'unavailable',active:false},team:null});
        if(unitFree(2,0))throw Error('Unavailable store granted paid access');
        window.__fromNative({type:'hp:integrations',signedIn:false,epoch:1,cloudReady:false,billing:{status:'unavailable',active:true},team:null});
        if(!unitFree(2,0))throw Error('Verified cached access was lost with an unavailable catalogue');
        window.__fromNative({type:'hp:integrations',signedIn:false,epoch:1,cloudReady:true,billing:window.__billingFixture(),team:null});
      },lang);
      assert((await page.locator('#hp-pro').boundingBox()).y<400,'Pro must be in the first viewport');
      assert(await page.locator('#hp-account').isVisible());
      await page.evaluate(()=>{go('lesson',{l:2,i:0});});
      assert.equal(await page.evaluate(()=>route.name),'home','Home/next/retry must not bypass paid lesson checks');
      assert(await page.locator('#hp-buy-monthly').isVisible());
      await page.locator('#hp-pro-close').click();
      await page.locator('#hp-pro').click();
      await page.evaluate(()=>{__fixture.purchase='hold';__fixture.beforeTransactions=__fixture.messages.filter(m=>m.type==='purchase').length;});
      await page.locator('#hp-buy-monthly').click();
      assert(await page.locator('#hp-buy-monthly').isDisabled());
      await page.evaluate(()=>{
        document.querySelector('#hp-buy-monthly').click();
        const message=__fixture.messages.findLast(m=>m.type==='purchase');
        __fromNative({id:message.id,ok:false,cancelled:true});
        __fixture.purchase='cancel';
      });
      assert.equal(await page.evaluate(()=>__fixture.messages.filter(m=>m.type==='purchase').length-__fixture.beforeTransactions),1,'Rapid taps must not post duplicate transactions');
      await page.waitForFunction(()=>!document.querySelector('#hp-buy-monthly').disabled);
      await page.locator('#hp-buy-monthly').click();
      await page.waitForFunction(()=>document.querySelector('#hp-native-error').textContent.includes(document.documentElement.lang==='ar'?'أُلغي':'cancelled'));
      assert.equal(await page.evaluate(()=>S.pro),false);
      assert.equal(await page.evaluate(()=>window.__fixture.messages.findLast(m=>m.type==='purchase').sku),'pro_monthly');
      await page.evaluate(()=>{__fixture.purchase='pending';});
      await page.locator('#hp-buy-monthly').click();
      await page.waitForFunction(()=>document.querySelector('.hp-pro-sheet')?.dataset.pendingPurchase==='true');
      assert.equal(await page.evaluate(()=>S.pro),false);
      assert(await page.locator('#hp-buy-monthly').isDisabled());
      await page.locator('#hp-pro-close').click();
      await page.locator('#hp-pro').click();
      await page.evaluate(()=>{__fixture.purchase='cancel';});
      await page.locator('[data-pro-plan="yearly"]').click();
      assert((await page.locator('#hp-buy-monthly').textContent()).includes('379.99'));
      assert((await page.locator('#hp-yearly-saving').textContent()).includes('16'));
      assert((await page.locator('#hp-renewal-note').textContent()).includes(lang==='ar'?'دفعة واحدة':'at once'));
      for(const width of [320,390,768]){
        await page.setViewportSize({width,height:844});
        await page.evaluate(()=>document.documentElement.style.setProperty('--hp-font-scale','2'));
        assert(await page.locator('html').evaluate(el=>el.scrollWidth<=innerWidth+1));
        await page.evaluate(()=>document.documentElement.style.removeProperty('--hp-font-scale'));
      }
      await page.setViewportSize({width:390,height:844});
      const proOut=path.resolve(__dirname,'../../../generated-artifacts/native-ui');fs.mkdirSync(proOut,{recursive:true});
      await page.screenshot({path:path.join(proOut,`pro-plans-${lang}.png`),fullPage:true});
      await page.locator('#hp-buy-monthly').click();
      await page.waitForFunction(()=>document.querySelector('#hp-native-error').textContent.includes(document.documentElement.lang==='ar'?'أُلغي':'cancelled'));
      assert.equal(await page.evaluate(()=>window.__fixture.messages.findLast(m=>m.type==='purchase').sku),'pro_yearly');
      await page.locator('#hp-restore').click();
      await page.waitForFunction(()=>document.querySelector('#hp-native-error').textContent.includes(document.documentElement.lang==='ar'?'لم يُعثر':'No active'));
      await page.evaluate(()=>{window.__fixture.purchase='success';});
      await page.locator('#hp-buy-monthly').click();
      await page.waitForFunction(()=>S.pro===true);
      assert(await page.locator('#hp-buy-monthly').isDisabled(),'Active subscribers cannot buy again');
      assert.equal(await page.locator('[data-pro-plan="yearly"] .hp-pro-amount').textContent(),'SAR 379.99');
      assert(await page.locator('#hp-renewal-note').isVisible());
      await page.evaluate(()=>{window.__fixture.active=false;window.__fromNative({type:'hp:integrations',signedIn:true,epoch:1,cloudReady:true,billing:window.__billingFixture(),team:null});});
      await page.locator('#hp-pro-close').click();
      await page.locator('.tab[data-k="me"]').click();
      assert.equal(await page.locator('.hp-native-tools button').count(),5);
      assert(await page.locator('html').evaluate(el=>el.scrollWidth<=innerWidth));
      await page.locator('#hp-native-reminders').click();
      await page.locator('#hp-reminder-enable').click();
      await page.waitForFunction(()=>document.querySelector('#hp-native-error').textContent.includes(document.documentElement.lang==='ar'?'محظورة':'blocked'));
      assert.equal(await page.evaluate(()=>window.__fixture.messages.filter(m=>m.type==='notify:configure').length),0);
      await page.evaluate(()=>{window.__fixture.granted=true;});
      await page.locator('#hp-reminder-time').fill('19:30');
      await page.locator('#hp-reminder-enable').click();
      await page.waitForFunction(()=>document.querySelector('#hp-reminder-status').textContent.includes(document.documentElement.lang==='ar'?'مفعّلة':'are on'));
      const plan=await page.evaluate(()=>window.__fixture.messages.findLast(m=>m.type==='notify:configure'));
      assert.equal(plan.items[0].hour,19);assert.equal(plan.items[0].minute,30);
      assert.equal(plan.items.length,1,'No unsolicited review or festival notifications');
      await page.locator('#hp-native-close').click();
      await page.locator('#hp-native-cloud').click();
      await page.locator('#hp-cloud-inspect').click();
      await page.locator('#hp-cloud-restore').waitFor({state:'visible'});
      await page.waitForFunction(()=>!document.querySelector('#hp-cloud-restore').disabled);
      await page.evaluate(()=>{window.__fixture.save='fail';});
      await page.locator('#hp-cloud-restore').click();
      await page.waitForFunction(()=>document.querySelector('#hp-native-error').textContent.length>0);
      assert.equal(await page.evaluate(()=>S.xp),80,'Failed local acknowledgement must keep current progress');
      await page.evaluate(()=>{window.__fixture.save='ok';});
      await page.locator('#hp-cloud-restore').click();
      await page.waitForFunction(()=>S.xp===777&&!document.querySelector('#hp-cloud-restore'));
      assert.equal(await page.evaluate(()=>S.pro),false,'Cloud flags never grant Pro');
      assert.equal(await page.evaluate(()=>!!S.user),false,'Cloud flags never impersonate an account');
      await page.locator('#hp-native-team').click();
      await page.locator('#hp-team-code').fill('ABC2345');
      await page.locator('#hp-team-join').click();
      await page.waitForFunction(()=>document.querySelector('#hp-native-error').textContent.length>0);
      assert.equal(await page.evaluate(()=>S.pro),false);
      await page.locator('#hp-native-close').click();
      await page.locator('#hp-native-widget').click();
      await page.locator('#hp-widget-update').click();
      await page.waitForFunction(()=>document.querySelector('#hp-native-error').textContent.length>0);
      assert.equal(await page.locator('#hp-widget-status').textContent(),'');
      await page.locator('#hp-native-close').click();
      await page.evaluate(()=>{
        window.__fromNative({type:'hp:integrations',signedIn:true,epoch:1,cloudReady:true,billing:{status:'ready',active:true,price:'SAR 37.99'},team:null});
        window.__fixture.before=S.coins;addCoins(10);spend(5);
      });
      assert.equal(await page.evaluate(()=>S.coins-window.__fixture.before),5,'Pro neither multiplies coins nor bypasses spending');
      await page.setViewportSize({width:320,height:740});
      assert(await page.locator('html').evaluate(el=>el.scrollWidth<=innerWidth));
      const out=path.resolve(__dirname,'../../../generated-artifacts/native-ui');fs.mkdirSync(out,{recursive:true});
      await page.screenshot({path:path.join(out,`profile-${lang}.png`),fullPage:true});
      assert.deepEqual(errors,[]);
      console.log(`PASS: ${lang} monthly/yearly selection, explicit SKU, 16% saving/full annual charge, cancellation/restore/activation, responsive plans, reminders/cloud/team regressions.`);
      await context.close();
    }
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
