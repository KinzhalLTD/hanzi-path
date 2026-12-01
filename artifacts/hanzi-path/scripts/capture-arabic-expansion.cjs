// Real offline HTML interaction/layout fixtures, not native device certification.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const output=path.resolve(__dirname,'../../../generated-artifacts/arabic-expansion');
async function run(){
  fs.mkdirSync(output,{recursive:true});
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    await page.evaluate(()=>{
      S=hpNormalizeCourseState({course:'ar',lang:'en',xp:777,coins:99});
      window.fixturePaid=false;hpArContentAccess=()=>window.fixturePaid;
      hpReplaceProgress=async draft=>{S=draft;return true;};
      hpArSpeak=async text=>{window.fixtureHeard=text;return true;};
      openUrl=url=>{window.fixtureOpened=url;};
      SFX.ok=SFX.bad=SFX.win=()=>{};
      const quiz=hpArXPlayQuiz;hpArXPlayQuiz=(m,g,q)=>{window.fixtureQuestions=q;return quiz(m,g,q);};
      go('arculture');
    });
    await page.locator('[data-arx-route="archapter"][data-arx-id="wisdom"]').click();
    assert.equal(await page.locator('[data-arx-route="arcard"]').count(),8);
    await page.locator('[data-arx-route="arcard"][data-arx-id="wisdom-seed"]').click();
    await page.locator('[data-ar-rate="0.8"]').first().click();
    assert.equal(await page.evaluate(()=>window.fixtureHeard),await page.evaluate(()=>hpArExtraData().cards['wisdom-seed'].read));
    await page.locator('[data-arx-action="photo-license"]').click();
    assert.equal(await page.evaluate(()=>window.fixtureOpened),'https://creativecommons.org/licenses/by-sa/4.0/');
    await page.locator('[data-arx-correct="0"]').first().click();
    assert.equal(await page.evaluate(()=>hpArIsDone(S.courseProgress.ar.quests['extra:culture:wisdom-seed'])),false);
    await page.locator('[data-arx-correct="1"]').click();
    await page.waitForFunction(()=>hpArIsDone(S.courseProgress.ar.quests['extra:culture:wisdom-seed']));
    const earned=await page.evaluate(()=>({xp:S.courseProgress.ar.xp,coins:S.courseProgress.ar.coins}));
    await page.evaluate(()=>go('arcard',{id:'wisdom-seed'}));
    await page.locator('[data-arx-correct="1"]').click();
    await page.waitForFunction(()=>document.querySelector('#arx-result-next'));
    assert.deepEqual(await page.evaluate(()=>({xp:S.courseProgress.ar.xp,coins:S.courseProgress.ar.coins})),earned);
    await page.evaluate(()=>go('arrefunit',{id:'extra-hospitality'}));
    await page.locator('[data-arx-route="arrefword"]').first().click();
    await page.getByRole('button',{name:'Hear the example',exact:true}).click();
    assert.equal(await page.evaluate(()=>window.fixtureHeard),'عِنْدَنَا ضَيْفٌ الْيَوْمَ.');
    await page.locator('[data-arx-route="arrefunit"]').last().click();
    await page.locator('#hp-ar-upload-practice').click();
    for(const q of await page.evaluate(()=>window.fixtureQuestions)){
      await page.getByRole('button',{name:q.answer,exact:true}).click();
      await page.locator('#arx-game-next').click();
    }
    await page.locator('#arx-result-next:enabled').waitFor();
    assert(await page.evaluate(()=>hpArIsDone(S.courseProgress.ar.quests['extra:uploaded:unit:extra-hospitality'])));
    assert.deepEqual(await page.evaluate(()=>({xp:S.xp,coins:S.coins})),{xp:777,coins:99});
    await page.evaluate(()=>{go('arrefunit',{id:'extra-values'});});
    assert.equal(await page.locator('#hp-ar-upload-practice').count(),0,'A2 must not expose practice without verified access');
    await page.evaluate(()=>{closeSheet();window.fixturePaid=true;});
    let layouts=0;
    for(const lang of ['ar','en','zh']){
      await page.setViewportSize({width:390,height:844});
      for(const id of await page.evaluate(()=>Object.keys(hpArExtraData().cards).filter(id=>hpArExtraData().cards[id].expansion))){
        await page.evaluate(({lang,id})=>{S.lang=lang;go('arcard',{id});},{lang,id});
        assert.equal(await page.locator('.hp-ar-expanded').count(),1);
        assert.equal(await page.locator('[data-arx-correct="1"]').count(),1);
        await page.locator('.hp-ar-photo-img').evaluate(async im=>{await im.decode();if(!im.naturalWidth)throw Error('Photo decode failed');});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'reader overflow '+lang+'/'+id);
        layouts++;
      }
    }
    for(const width of [320,390,1100])for(const lang of ['ar','en','zh']){
      await page.setViewportSize({width,height:844});
      for(const [name,id] of [['arculture',''],['archapter','wisdom'],['arcard','wisdom-seed'],['arrefunit','extra-values']]){
        await page.evaluate(({name,id,lang})=>{S.lang=lang;go(name,{id});},{name,id,lang});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+[width,lang,name]);
        if(name==='arcard')assert.equal(await page.locator('.hp-ar-expanded').count(),1);
        layouts++;
      }
      if(width===390&&lang==='en'){
        await page.evaluate(()=>go('arculture'));
        await page.screenshot({path:path.join(output,'culture-en.png')});
        await page.evaluate(()=>go('arcard',{id:'wisdom-seed'}));
        await page.screenshot({path:path.join(output,'wisdom-en.png')});
      }
      if(width===390&&lang==='ar'){
        await page.evaluate(()=>go('arcard',{id:'culture-coffee-etiquette'}));
        await page.screenshot({path:path.join(output,'culture-reading-ar.png')});
      }
    }
    assert.deepEqual(errors,[]);
    console.log('PASS new culture → audio/credits → comprehension → acknowledged reward → replay protection; vocabulary → example audio → 10-question practice → saved completion; '+layouts+' real layouts in AR/EN/ZH, 320/390/1100px. Chinese progress intact. Native verification still required.');
  }finally{await browser.close();}
}
run().catch(error=>{console.error(error);process.exitCode=1;});
