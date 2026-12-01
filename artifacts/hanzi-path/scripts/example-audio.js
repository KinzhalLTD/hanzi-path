// Device speech only: no microphone, uploaded recordings or remote generation.
// Some browsers populate installed voices asynchronously after the first tap.
async function hpWaitForDeviceVoices(){
  const engine=window.speechSynthesis;
  const read=()=>{try{const voices=engine?.getVoices();return Array.isArray(voices)?voices:[];}catch{return [];}};
  const available=read();
  if(available.length||!engine)return available;
  return new Promise(resolve=>{
    let finished=false;
    const finish=voices=>{
      if(finished)return;finished=true;
      clearTimeout(timer);engine.removeEventListener?.('voiceschanged',changed);resolve(voices);
    };
    const changed=()=>{const voices=read();if(voices.length)finish(voices);};
    const timer=setTimeout(()=>finish(read()),1200);
    engine.addEventListener?.('voiceschanged',changed);
    changed();
  });
}
let hpExampleEpoch = 0, hpExampleButton = null, hpExampleCancelBrowser = null;
const hpExamplePreviousStop = stopVoice;
function hpExampleHost(button){return button.closest('.excard,.card,.feedback')||button.parentElement;}
function hpExampleLabel(button, playing) {
  button.setAttribute('aria-pressed', String(playing));
  const label = playing ? hpText('Stop example', 'إيقاف المثال')
    : button.dataset.hpExampleLabel || (button.dataset.slow === '1' ? hpText('Slow', 'ببطء') : hpText('Play example', 'استمع للمثال'));
  $('.hp-example-label', button).textContent = label;
  button.setAttribute('aria-label', playing ? label : button.dataset.hpExampleLabel || (button.dataset.slow === '1'
    ? hpText('Play example slowly', 'استمع للمثال ببطء') : label));
}
stopVoice = () => {
  hpExampleEpoch++;
  if (hpExampleButton) {
    hpExampleLabel(hpExampleButton, false);
    const note = hpExampleHost(hpExampleButton)?.querySelector('.hp-example-note');
    if (note) note.textContent = '';
  }
  hpExampleButton = null;
  hpExampleCancelBrowser?.(); hpExampleCancelBrowser = null;
  hpExamplePreviousStop();
};
// The archive's broad [data-say] hiding rule must not hide these supported controls.
exPlay = zh => `<span class="explay hp-example-controls">${[false,true].map(slow => `
  <button type="button" class="speak hp-example-button" data-hp-example="${esc(zh)}" data-slow="${slow?'1':'0'}"
    aria-pressed="false" aria-label="${slow?hpText('Play example slowly','استمع للمثال ببطء'):hpText('Play example','استمع للمثال')}">
    <span aria-hidden="true">${slow?'🐢':'🔊'}</span><span class="hp-example-label">${slow?hpText('Slow','ببطء'):hpText('Play example','استمع للمثال')}</span>
  </button>`).join('')}</span>`;

async function hpPlayExample(button) {
  if (hpExampleButton === button) { stopVoice(); return; }
  stopVoice();
  const host = hpExampleHost(button);
  let note = $('.hp-example-note',host);
  if (!note) {
    note = document.createElement('p');
    note.className = 'sub hp-example-note';
    note.setAttribute('role','status'); host.append(note);
  }
  if (!S.sound) {
    note.textContent = hpText('Turn on sound in Settings to listen.','فعّل الصوت من الإعدادات للاستماع.');
    return;
  }
  const text = button.dataset.hpExample;
  if (!text) return;
  const epoch = hpExampleEpoch;
  hpExampleButton = button; hpExampleLabel(button,true);
  note.textContent = hpText('Playing example…','جارٍ تشغيل المثال…');
  const rate = Math.max(.35,Math.min(1.4,(button.dataset.slow==='1'?.5:.8)*vSpeedMul()));
  try {
    let voice;
    if(!RN){
      await hpWaitForDeviceVoices();
      if(epoch!==hpExampleEpoch||!button.isConnected||!S.sound)return;
      voice=webVoice('zh-CN','n');
      if(!voice){
        note.textContent=hpText('No Mandarin voice is available on this device. Add one in your device’s speech settings, then try again.',
          'لا يتوفر صوت للمندرينية على هذا الجهاز. أضِفه من إعدادات النطق في جهازك ثم حاول مجددًا.');
        return;
      }
    }
    if (RN) {
      const result = await native('speak',{text,lang:'zh-CN',voice:'n',rate});
      if (!result?.ok || result.unavailable) throw Error('voice-unavailable');
    } else {
      await new Promise((resolve,reject) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'zh-CN'; utterance.voice = voice; utterance.rate = rate;
        const timer = setTimeout(()=>reject(Error('voice-timeout')),4000+[...text].length*1000/rate);
        const finish = () => {
          clearTimeout(timer);
          if (hpExampleCancelBrowser===finish) hpExampleCancelBrowser=null;
          resolve();
        };
        hpExampleCancelBrowser = finish;
        utterance.onend = finish;
        utterance.onerror = event => {
          clearTimeout(timer);
          if (hpExampleCancelBrowser===finish) hpExampleCancelBrowser=null;
          ['canceled','interrupted'].includes(event.error)?resolve():reject(Error('voice-unavailable'));
        };
        try { speechSynthesis.speak(utterance); }
        catch(error) { clearTimeout(timer); hpExampleCancelBrowser=null; reject(error); }
      });
    }
    if (epoch===hpExampleEpoch) note.textContent = '';
  } catch {
    if (epoch===hpExampleEpoch) {
      hpExamplePreviousStop();
      note.textContent = hpText('Chinese audio could not play. Check your device’s Mandarin voice and try again.',
        'تعذّر تشغيل الصوت الصيني. تحقّق من توفر صوت المندرينية على جهازك وحاول مجددًا.');
    }
  } finally {
    if (epoch===hpExampleEpoch) {
      hpExampleCancelBrowser?.(); hpExampleCancelBrowser=null;
      hpExampleLabel(button,false); hpExampleButton=null;
    }
  }
}
document.addEventListener('click',event=>{
  const button=event.target.closest?.('button[data-hp-example]');
  if(button){ event.preventDefault(); void hpPlayExample(button); }
});
// Stop a sentence when its card is replaced or a feedback sheet closes.
new MutationObserver(()=>{
  if(hpExampleButton&&!hpExampleButton.isConnected) stopVoice();
}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('pagehide',()=>stopVoice());
