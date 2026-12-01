// Real packaged UI, isolated device-voice fixtures. Does not claim device sound,
// native signing, production account access or physical iPhone verification.
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(pathToFileURL(prepare()).href);
    const result=await page.evaluate(async()=>{
      S=hpNormalizeCourseState({course:'ar',lang:'zh',sound:true});
      go('arcard',{id:'basus'});
      const ar={lang:'ar-SA',localService:true,name:'Arabic'},zh={lang:'zh-CN',localService:true,name:'Chinese'};
      let voices=[ar,zh],spoken=[],cancels=0;
      const events=new EventTarget();
      const engine={
        getVoices:()=>voices,cancel:()=>cancels++,speak:u=>spoken.push(u),
        addEventListener:(...a)=>events.addEventListener(...a),
        removeEventListener:(...a)=>events.removeEventListener(...a)
      };
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:engine});
      window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
      const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
      const check=(value,message)=>{if(!value)throw Error(message);};
      const mandarin=document.querySelector('[data-hp-example]');
      mandarin.click();await tick();
      check(spoken.at(-1)?.lang==='zh-CN','Chinese device playback starts');
      check(!!document.querySelector('.hp-example-note')?.textContent,'Playing status shown');
      stopVoice();
      check(!document.querySelector('.hp-example-note')?.textContent,'Playing status clears on stop');
      check(mandarin.getAttribute('aria-pressed')==='false','Stop resets listening button');

      // Listening exercises intentionally do not reveal the spoken Arabic word.
      const host=document.createElement('section');document.querySelector('#app').append(host);
      check(await hpArSpeak('مَرْحَبًا',.8,host),'Hidden-answer listening starts');
      const count=cancels;
      host.append(document.createElement('progress'));await tick();
      check(cancels===count,'Unrelated DOM changes must not cancel hidden-answer listening');
      check(!!hpArFollowCurrent,'Hidden-answer playback still tracked for cleanup');
      host.remove();await tick();
      check(cancels>count&&!hpArFollowCurrent,'Detached listening exercise is stopped');

      // Initial empty voice lists are temporary in several real browsers.
      const panel=document.querySelector('main');
      voices=[];
      const delayed=hpArSpeak('السَّلَامُ عَلَيْكُمْ',.55,panel);
      setTimeout(()=>{voices=[ar,zh];events.dispatchEvent(new Event('voiceschanged'));},10);
      check(await delayed,'First tap waits for asynchronously loaded voices');
      check(spoken.at(-1).rate===.55,'Slow Arabic rate preserved');
      stopVoice();

      voices=[];const before=spoken.length;
      const cancelled=hpArSpeak('مَرْحَبًا',.8,panel);
      stopVoice();voices=[ar,zh];events.dispatchEvent(new Event('voiceschanged'));
      check(await cancelled===false&&spoken.length===before,'Cancelled voice loading never restarts speech');

      hpArUnavailableAudio(panel,'مَرْحَبًا');
      check(await hpArSpeak('مَرْحَبًا',.8,panel),'Retry succeeds with installed voice');
      check(!panel.querySelector('.hp-ar-voice-note'),'Successful retry clears obsolete unavailable warning');
      const generation=VOICE.gen;
      go('arculture');
      check(VOICE.gen>generation&&!hpArFollowCurrent,'Navigation cancels synchronously');

      // Mandarin uses the same deferred voice-loading path, with cancellable UI.
      go('arcard',{id:'basus'});VOICE.web={};voices=[];
      document.querySelector('[data-hp-example]').click();
      setTimeout(()=>{voices=[ar,zh];events.dispatchEvent(new Event('voiceschanged'));},10);
      await new Promise(resolve=>setTimeout(resolve,30));
      check(spoken.at(-1).lang==='zh-CN','Chinese first tap also waits for installed voices');
      stopVoice();
      check(!document.querySelector('.hp-example-note')?.textContent,'Chinese deferred playback status clears');
      return {spoken:spoken.length};
    });
    assert(result.spoken>=5);assert.deepEqual(errors,[]);
    console.log('PASS audio lifecycle: hidden-answer listening, delayed Arabic/Chinese voices, cancellation races, detached UI, retry warnings, stopped statuses and navigation.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
