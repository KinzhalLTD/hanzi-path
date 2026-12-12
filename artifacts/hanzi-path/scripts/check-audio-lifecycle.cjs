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

      // iOS WKWebView Web Audio recovery: 'interrupted' state, AppState foreground retries,
      // clock re-anchoring, user-gesture recovery after MUS.unlocked, and paused-music preservation.
      const prevAC = AC;
      let resumeAttempts = 0, suspendCalls = 0, failFirstResume = true;
      const ctxEvents = new EventTarget();
      const fakeCtx = {
        state: 'running',
        currentTime: 10,
        addEventListener: (...a) => ctxEvents.addEventListener(...a),
        removeEventListener: (...a) => ctxEvents.removeEventListener(...a),
        suspend() {
          suspendCalls++;
          this.state = 'suspended';
          ctxEvents.dispatchEvent(new Event('statechange'));
          return Promise.resolve();
        },
        resume() {
          resumeAttempts++;
          if (failFirstResume) {
            failFirstResume = false;
            return Promise.reject(new Error('AVAudioSession still activating'));
          }
          this.state = 'running';
          ctxEvents.dispatchEvent(new Event('statechange'));
          return Promise.resolve();
        },
      };
      AC = fakeCtx;
      MUS.unlocked = true;
      MUS.ready = true;
      MUS.cur = TRACKS.home;
      MUS.key = 'home';
      MUS.node = { gain: { value: 1, setValueAtTime(){}, linearRampToValueAtTime(){}, cancelScheduledValues(){} }, disconnect(){} };
      MUS.ev = [{ t: 0, i: 'koto', p: 60, v: 0.5, d: 0.5, l: 'lead' }];
      MUS.ei = 0;
      MUS.base = 0;
      MUS.spb = 0.5;
      MUS.t0 = 10;
      S.music = true;
      S.mv = 0.6;
      window.__hpAudioRecovery.resume(true);

      // 1) App backgrounds -> suspends cleanly, then iOS marks AudioContext 'interrupted' and clock advances.
      window.__fromNative({ type: 'hp:app-state', state: 'background' });
      check(suspendCalls === 1 && fakeCtx.state === 'suspended', 'Backgrounding suspends running AudioContext');
      fakeCtx.state = 'interrupted';
      fakeCtx.currentTime = 45;

      // 2) App returns to foreground -> first resume fails, retry at 150ms succeeds and re-anchors scheduler clock.
      window.__fromNative({ type: 'hp:app-state', state: 'active' });
      await new Promise(resolve => setTimeout(resolve, 260));
      check(resumeAttempts >= 2 && fakeCtx.state === 'running', 'Foreground retry recovers interrupted AudioContext');
      const nextScheduled = MUS.t0 + (MUS.base + (MUS.ev[MUS.ei]?.t || 0)) * MUS.spb;
      check(nextScheduled >= 45 && nextScheduled <= 47, `Music scheduler re-anchors next note after background gap (got ${nextScheduled})`);

      // 3) User tap while already unlocked recovers an 'interrupted' AudioContext immediately.
      fakeCtx.state = 'interrupted';
      const beforeTap = resumeAttempts;
      document.dispatchEvent(new Event('pointerdown'));
      await tick();
      check(resumeAttempts > beforeTap && fakeCtx.state === 'running', 'User gesture recovers interrupted AudioContext even when MUS.unlocked is true');

      // 4) User-paused music (volume 0) stays paused across background/foreground.
      S.music = false;
      S.mv = 0;
      MUS.node = null;
      MUS.cur = null;
      window.__fromNative({ type: 'hp:app-state', state: 'background' });
      fakeCtx.state = 'interrupted';
      window.__fromNative({ type: 'hp:app-state', state: 'active' });
      await new Promise(resolve => setTimeout(resolve, 200));
      check(fakeCtx.state === 'running', 'AudioContext still recovers for SFX when music is muted');
      check(MUS.node === null && musVol() === 0, 'Muted music does not auto-resume on foreground');

      if (MUS.timer) { clearInterval(MUS.timer); MUS.timer = null; }
      AC = prevAC;
      return {spoken:spoken.length, resumeAttempts};
    });
    assert(result.spoken>=5);assert(result.resumeAttempts>=3);assert.deepEqual(errors,[]);
    console.log('PASS audio lifecycle: hidden-answer listening, delayed Arabic/Chinese voices, cancellation races, detached UI, retry warnings, stopped statuses, navigation, and iOS interrupted Web Audio recovery.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
