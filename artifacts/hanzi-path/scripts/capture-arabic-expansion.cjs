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
    page.setDefaultTimeout(12000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    await page.evaluate(()=>{
      S=hpNormalizeCourseState({course:'ar',lang:'en',xp:777,coins:99});
      window.fixturePaid=false;hpArContentAccess=()=>window.fixturePaid;
      window.fixtureRealArSpeak=hpArSpeak;
      hpReplaceProgress=async draft=>{S=draft;return true;};
      hpArSpeak=async text=>{window.fixtureHeard=text;return true;};
      openUrl=url=>{window.fixtureOpened=url;};
      SFX.ok=SFX.bad=SFX.win=()=>{};
      const quiz=hpArXPlayQuiz;hpArXPlayQuiz=(m,g,q)=>{window.fixtureQuestions=q;return quiz(m,g,q);};
      go('arculture');
    });
    console.log('Checking reward, audio and lesson flow');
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
    console.log('Checking library navigation, search, groups and timeline');
    // All category counts and pages must correspond to reachable articles.
    await page.evaluate(()=>go('arculture'));
    assert.equal(await page.locator('[data-arx-route="archapter"]').count(),9);
    await page.locator('#hp-cl-query').fill('مطازيز');
    assert(await page.locator('[data-arx-id="food-matazeez"]').count());
    await page.evaluate(()=>go('archapter',{id:'saudi'}));
    await page.locator('[data-cl-group="1"]').click();
    assert.equal(await page.locator('#hp-cl-results [data-arx-route="arcard"]').count(),8);
    await page.locator('[data-cl-page="1"]').click();
    assert.equal(await page.locator('#hp-cl-results [data-arx-route="arcard"]').count(),5);
    await page.locator('[data-cl-group="4"]').click();
    await page.locator('[data-arx-id="arabian-horse"]').click();
    await page.locator('[data-arx-route="archapter"][data-arx-id="saudi"]').click();
    await page.evaluate(()=>go('archapter',{id:'history'}));
    await page.locator('[data-arx-action="timeline"]').click();
    assert.equal(await page.locator('[data-cl-time]').count(),15);
    await page.locator('[data-cl-time="paper"]').click();
    assert.equal(await page.locator('.hp-ar-expanded').count(),1);
    await page.evaluate(()=>go('arproverbs',{id:'list'}));
    assert.equal(await page.locator('[data-arx-route="arcard"]').count(),60);
    await page.evaluate(()=>go('arcalendar',{id:'dates'}));
    assert.equal(await page.locator('[data-arx-route="arcard"]').count(),7);
    // Old completion keys stay valid even when their readings are expanded.
    assert(await page.evaluate(()=>hpArIsDone(S.courseProgress.ar.quests['extra:culture:wisdom-seed'])));
    console.log('Checking bilingual listening and engine-timed Arabic word highlighting');
    await page.evaluate(async()=>{
      hpArSpeak=window.fixtureRealArSpeak;S.sound=true;go('arcard',{id:'basus'});
      const c=hpArExtraData().cards.basus,host=document.querySelector('#app');
      const voices=[{lang:'ar-SA',localService:true},{lang:'zh-CN',localService:true}];
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
        getVoices:()=>voices,cancel(){},speak:u=>{window.fixtureUtterance=u;}
      }});
      window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
      webVoice=()=>voices[1];
      const check=(value,message)=>{if(!value)throw Error(message);};
      document.querySelector('.hp-arex-read [data-ar-rate="0.8"]').click();
      await Promise.resolve();
      let u=window.fixtureUtterance;
      check(u.lang==='ar-SA'&&u.text===c.read,'Arabic listening payload');
      check(!document.querySelector('.is-speaking'),'Do not invent word timing before a boundary');
      u.onboundary({name:'word',charIndex:0});
      check(document.querySelector('.is-speaking')?.textContent===c.read.match(/\S+/)[0],'First Arabic word highlight');
      const paragraph=c.read.split('\n\n')[1],offset=c.read.indexOf(paragraph);
      u.onboundary({name:'word',charIndex:offset});
      check(document.querySelector('.is-speaking')?.textContent===paragraph.match(/\S+/)[0],'UTF-16 paragraph offset');
      document.querySelector('.hp-arex-read [data-hp-example]').click();
      await Promise.resolve();
      check(!document.querySelector('.hp-ar-follow-word'),'Chinese playback clears Arabic tracking');
      u=window.fixtureUtterance;
      check(u.lang==='zh-CN'&&u.text===c.readzh,'Chinese listening payload');
      u.onend();await Promise.resolve();
      // Real native bridge event shape, isolated from the device SDK.
      window.ReactNativeWebView={};
      let request,resolve;
      native=(type,payload)=>{if(type==='speak'){request=payload;return new Promise(r=>resolve=r);}return Promise.resolve({ok:true});};
      const playing=hpArSpeak(c.read,.55,host);
      check(request.lang==='ar-SA'&&request.rate===.55,'Native slow Arabic payload');
      window.__fromNative({type:'hp:speech-boundary',token:'stale-token',charIndex:0});
      check(!document.querySelector('.is-speaking'),'Ignore stale utterance timing');
      window.__fromNative({type:'hp:speech-boundary',token:request.trackingToken,charIndex:0});
      check(!!document.querySelector('.is-speaking'),'Native boundary highlights the spoken word');
      resolve({ok:true});await playing;
      check(!document.querySelector('.hp-ar-follow-word'),'Completion restores original text');
      check([...document.querySelectorAll('.hp-arex-passage')].map(p=>p.textContent).join('\n\n')===c.read,'Tracking preserves vowel marks and whitespace');
      delete window.ReactNativeWebView;
      document.querySelector('.hp-arex-read [data-ar-rate="0.8"]').click();
      await Promise.resolve();
      window.fixtureUtterance.onend();
      check(!!document.querySelector('.hp-ar-follow-note'),'Explain voices without word timing');
      document.querySelector('.hp-arex-read [data-ar-rate="0.8"]').click();
      await Promise.resolve();
      check(!document.querySelector('.hp-ar-follow-note'),'Clear an obsolete voice warning');
      document.querySelector('[data-ar-stop]').click();
      check(!document.querySelector('.hp-ar-follow-word'),'Stop control clears tracking');
      const glossary=document.querySelector('.hp-arex-terms');
      glossary.querySelector('[data-ar-audio]').click();
      await Promise.resolve();
      window.fixtureUtterance.onboundary({name:'word',charIndex:0});
      check(glossary.contains(document.querySelector('.is-speaking')),'Highlight the clicked term, not a duplicate elsewhere');
      stopVoice();
    });
    let layouts=0;
    // Render every translation in-browser without hundreds of full navigations.
    const rendered=await page.evaluate(()=>{
      let n=0;
      for(const lang of ['ar','en','zh']){
        S.lang=lang;
        for(const [id,card] of Object.entries(hpArExtraData().cards)){
          const html=window.hpArTabView('card',{id,card,backChapter:'saudi'});
          if(!html.includes('data-arx-correct="1"'))throw Error('Reader failed: '+lang+'/'+id);
          n++;
        }
      }
      return n;
    });
    assert.equal(rendered,531);
    console.log('Rendered all 531 article/language combinations; checking representative layouts');
    for(const lang of ['ar','en','zh']){
      await page.setViewportSize({width:390,height:844});
      for(const id of ['wisdom-seed','hatim','basus','kalila','makkah-region','uruq','paper','food-mutabbaq','food-saudi-coffee','occasion-adha','proverb-01','proverb-60']){
        await page.evaluate(({lang,id})=>{S.lang=lang;go('arcard',{id});},{lang,id});
        assert.equal(await page.locator('.hp-ar-expanded').count(),1);
        assert.equal(await page.locator('[data-arx-correct="1"]').count(),1);
        if(await page.locator('.hp-ar-photo-img').count())await page.locator('.hp-ar-photo-img').evaluate(async im=>{im.loading='eager';await im.decode();if(!im.naturalWidth)throw Error('Photo decode failed');});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'reader overflow '+lang+'/'+id);
        layouts++;
      }
    }
    for(const width of [320,390,1100])for(const lang of ['ar','en','zh']){
      await page.setViewportSize({width,height:844});
      for(const [name,id] of [['arculture',''],['archapter','saudi'],['archapter','proverbs'],['arcard','wisdom-seed'],['arcard','food-mutabbaq'],['arproverbs','list'],['arcalendar','dates'],['arrefunit','extra-values']]){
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
