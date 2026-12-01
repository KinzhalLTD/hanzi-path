// Real offline renderer, isolated browser storage and simulated save acknowledgements.
// This checks game controls, not native signing, RevenueCat or device persistence.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const model=require('./arabic-extras-model.js');
const out=path.resolve(__dirname,'../../../generated-artifacts/arabic-games');
async function run(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:720},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    await page.evaluate(()=>{
      S=hpNormalizeCourseState({course:'ar',lang:'en',xp:777,coins:99});
      hpArContentAccess=()=>true; // Test fixture only; never modifies access in shipped code.
      hpReplaceProgress=async draft=>{S=draft;return true;};
      const play=hpArXPlayQuiz;
      hpArXPlayQuiz=(m,g,q)=>{window.fixtureQuestions=q;return play(m,g,q);};
      go('argames');
    });
    assert.deepEqual(await page.locator('.hp-arx-r').allTextContents(),
      ['Free','Free','Unlocked','Unlocked','Unlocked','Unlocked'],
      'Owned Pro games are unlocked, not mislabelled as free');
    for(const game of ['riddles','proverb','root','camel']){
      await page.evaluate(key=>go('argame',{id:key,immersive:true}),game);
      assert.equal(await page.locator('#arx-game-next').isVisible(),false,'Next must stay hidden until an answer');
      const questions=await page.evaluate(()=>window.fixtureQuestions);
      for(const q of questions){
        await page.getByRole('button',{name:q.answer,exact:true}).click();
        if(game==='camel'){
          const index=questions.indexOf(q)+1;
          assert.equal(await page.locator('[data-race-racer="0"] [role="progressbar"]').getAttribute('aria-valuenow'),String(index),
            'Camel must advance immediately, before Next');
        }
        await page.locator('#arx-game-next').click();
      }
      await page.locator('#arx-result-next:enabled').waitFor();
      assert(await page.evaluate(key=>S.courseProgress.ar.quests['extra:'+key]?.done,game));
      await page.locator('#arx-result-next').click();
      console.log('PASS full real-renderer question/reward loop:',game);
    }
    await page.evaluate(()=>go('argame',{id:'mancala',immersive:true}));
    let turns=0;
    while(!(await page.locator('#arx-result-next').count())&&turns++<500){
      const pit=await page.locator('[data-pit]').evaluateAll(bs=>bs.find(b=>!b.disabled&&Number(b.textContent)>0)?.dataset.pit);
      assert(pit!==undefined,'Human must have a legal Mancala move');
      await page.locator(`[data-pit="${pit}"]`).click();
    }
    assert(turns<500);await page.locator('#arx-result-next:enabled').waitFor();
    console.log('PASS full real-renderer Mancala game:',turns,'human turns');
    await page.evaluate(()=>go('argame',{id:'siga',immersive:true}));
    let s=model.hpArXSigaNew();turns=0;
    while(!s.over&&turns++<150){
      const legal=model.hpArXSigaLegal(s,1),move=legal[turns%legal.length];
      if(!move){
        await page.locator('#arx-pass').click();
        if(!model.hpArXSigaLegal(s,2).length)s={...s,over:true};
        else s={...s,turn:2};
      }else{
        if(s.phase==='move')await page.locator(`[data-cell="${move[0]}"]`).click();
        await page.locator(`[data-cell="${move[1]}"]`).click();
        s=model.hpArXSigaMove(s,...move);
      }
      let guard=0;
      while(s.turn===2&&!s.over&&guard++<2){
        const c=model.hpArXSigaCpu(s);
        if(!c){s={...s,turn:1};break;}
        s=model.hpArXSigaMove(s,c.from,c.to);
      }
    }
    assert(s.over);await page.locator('#arx-result-next:enabled').waitFor();
    assert.equal(await page.evaluate(()=>S.xp),777);
    assert.equal(await page.evaluate(()=>S.coins),99);
    console.log('PASS full real-renderer Siga game, including placement, movement, captures and results');
    await page.locator('#arx-result-play-again').click();
    assert.equal(await page.locator('.hp-arx-stone').count(),0,'Play again resets the board');
    await page.evaluate(()=>go('arplacement'));
    await page.locator('#arx-game-back').click();
    assert.equal(await page.evaluate(()=>route.name),'arhome','Placement back goes to learning, not games');
    const xp=await page.evaluate(()=>S.courseProgress.ar.xp);
    await page.evaluate(()=>go('argame',{id:'camel',immersive:true}));
    const questions=await page.evaluate(()=>window.fixtureQuestions);
    for(const q of questions){
      await page.locator('[data-game-answer]').evaluateAll((bs,correct)=>bs.find(b=>b.textContent!==correct).click(),q.answer);
      await page.locator('#arx-game-next').click();
    }
    await page.locator('#arx-result-next:enabled').waitFor();
    assert.equal(await page.evaluate(()=>S.courseProgress.ar.xp),xp,'Losing replay cannot farm rewards or reduce a best score');
    for(const width of [320,390,768,1024]){
      await page.setViewportSize({width,height:720});
      for(const lang of ['ar','en','zh']){
        for(const theme of ['dark','light']){
          await page.evaluate(({lang,theme})=>{S.lang=lang;S.theme=theme;applyTheme();go('argames');},{lang,theme});
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'No game catalogue overflow');
          await page.screenshot({path:path.join(out,`games-${width}-${lang}-${theme}.jpg`)});
        }
      }
    }
    for(const width of [320,390,768,1024]){
      await page.setViewportSize({width,height:720});
      for(const game of ['mancala','siga','camel']){
        await page.evaluate(key=>{S.lang='ar';applyLang();go('argame',{id:key,immersive:true});},game);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Actual game board must not overflow');
        const targets=await page.locator('.hp-ar-game button:not([hidden]),.hp-ar-game summary').evaluateAll(bs=>bs.filter(b=>b.getClientRects().length).map(b=>({width:b.getBoundingClientRect().width,height:b.getBoundingClientRect().height})));
        assert(targets.every(r=>r.width>=43.9&&r.height>=43.9),game+' targets must remain at least 44px');
        await page.screenshot({path:path.join(out,`board-${game}-${width}-ar.jpg`)});
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS phone/tablet/desktop game layouts in AR/EN/ZH; Chinese balances preserved; no script errors');
  }finally{await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
