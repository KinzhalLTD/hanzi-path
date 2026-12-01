// Isolated real-renderer fixtures. These do not verify native IAP or device storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const out=path.resolve(__dirname,'../../../generated-artifacts/arabic-subscription');
async function run(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',bypassCSP:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    await page.addStyleTag({url:'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap'});
    await page.addStyleTag({content:'body,button,[lang="zh-Hans"]{font-family:"Noto Sans SC",system-ui,sans-serif!important}'});
    await page.evaluate(()=>{
      S=hpNormalizeCourseState({course:'ar',lang:'en',xp:777,coins:99});
      window.fixturePaid=false;hpArContentAccess=()=>window.fixturePaid;
      hpReplaceProgress=async draft=>{S=draft;return true;}; // Acknowledgement fixture only.
      hpArSpeak=async text=>{window.fixtureHeard=text;return true;};
      SFX.ok=SFX.bad=SFX.win=()=>{};
      const play=hpArXPlayQuiz;
      hpArXPlayQuiz=(m,g,q)=>{window.fixtureQuestions=q;return play(m,g,q);};
      go('arhome');
    });
    await page.locator('[data-arx-route="arreference"]').click();
    assert.equal(await page.evaluate(()=>route.name),'arreference');
    assert.equal(await page.locator('[data-course-route="arhome"]').getAttribute('aria-current'),'page');
    // Exercise actual word navigation/audio and the three source lesson loops.
    await page.evaluate(()=>{window.fixturePaid=true;go('arrefword',{id:'u2:0'});});
    const example=await page.evaluate(()=>hpArExtraData().referenceUnits.u2.words[0][5]);
    await page.locator('[data-ar-audio]').filter({hasText:'Hear the example'}).click();
    assert.equal(await page.evaluate(()=>window.fixtureHeard),example);
    await page.locator('[data-arx-route="arrefunit"]').last().click();
    assert.equal(await page.evaluate(()=>route.name),'arrefunit');
    for(const id of ['u1','u2','u3']){
      await page.evaluate(id=>go('arrefunit',{id}),id);
      await page.locator('#hp-ar-upload-practice').click();
      const questions=await page.evaluate(()=>window.fixtureQuestions);
      for(const q of questions){
        await page.getByRole('button',{name:q.answer,exact:true}).click();
        await page.locator('#arx-game-next').click();
      }
      await page.locator('#arx-result-next:enabled').waitFor();
      assert(await page.evaluate(id=>S.courseProgress.ar.quests['extra:uploaded:unit:'+id]?.done,id));
      await page.locator('#arx-result-next').click();
      assert.equal(await page.evaluate(()=>route.name),'arreference');
    }
    for(const lang of ['ar','en','zh']){
      for(const width of [320,390]){
        await page.setViewportSize({width,height:844});
        await page.evaluate(lang=>{S.lang=lang;S.theme='dark';go('arme');hpOpenArabicPro();},lang);
        assert.equal(await page.locator('.hp-pro-amount').last().textContent(),'SAR 337.05');
        assert(await page.locator('#hp-ar-buy').isDisabled(),'Browser prices cannot enable checkout');
        const planY=await page.locator('.hp-pro-plans').evaluate(el=>el.getBoundingClientRect().top);
        assert(planY<500,'Prices should be visible near the top, not below the feature table');
        await page.locator('[data-ar-plan="yearly"]').click();
        assert.equal(await page.locator('[data-ar-plan="yearly"]').getAttribute('aria-checked'),'true');
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No paywall overflow');
        await page.screenshot({path:path.join(out,`subscription-${lang}-${width}.jpg`)});
        await page.locator('#hp-ar-manage').scrollIntoViewIfNeeded();
        assert(await page.locator('#hp-ar-policy').count());assert(await page.locator('#hp-ar-terms').count());
        await page.locator('#hp-native-close').click();
      }
    }
    for(const [screen,id,lang,theme,width] of [
      ['archapter','people','zh','dark',390],['archapter','saudi','ar','light',320],
      ['arreference','','zh','dark',390],['arrefword','u2:0','ar','dark',320],
      ['arrefgrammar','2','zh','dark',390],['ardictionary','','zh','light',768]
    ]){
      await page.setViewportSize({width,height:844});
      await page.evaluate(({screen,id,lang,theme})=>{S.lang=lang;S.theme=theme;go(screen,{id});},{screen,id,lang,theme});
      await page.evaluate(()=>document.fonts.ready);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Content must fit its viewport');
      assert.equal(await page.locator('[data-course-route][aria-current="page"]').count(),1);
      await page.screenshot({path:path.join(out,`${screen}-${lang}-${width}.jpg`)});
    }
    assert.deepEqual(errors,[]);
    console.log('PASS real source lesson/reward/next-goal loops, example speech payload, selected tabs and 12 AR/EN/ZH paywall/content layouts.');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
