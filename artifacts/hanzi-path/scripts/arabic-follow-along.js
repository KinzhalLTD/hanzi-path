// Character offsets come from the speech engine (UTF-16, including vowel marks),
// never from a reading-speed timer. No recordings or microphone permissions.
var hpArFollowCurrent=null,hpArFollowSequence=0;
function hpArFollowStart(text,host,source){
  if(!host?.querySelectorAll)return null;
  host.querySelector('.hp-ar-follow-note')?.remove();
  const token='ar-follow-'+(++hpArFollowSequence),words=[],parents=new Set();
  let active=null,heardBoundary=false,finished=false;
  const scope=source?.closest('.hp-arex-tl,.hp-arex-para,.hp-arex-read,li')||host;
  const candidates=[...scope.querySelectorAll('.hp-arex-passage,.hp-arex-tl-ar,.hp-arex-gl-ar,[lang="ar"],.hp-arx-ar')]
    .filter(el=>!el.children.length&&el.textContent.trim()&&text.includes(el.textContent.trim()));
  const passages=candidates.filter(el=>el.classList.contains('hp-arex-passage'));
  const targets=passages.length?passages:candidates;
  let cursor=0;
  for(const el of targets){
    const value=el.textContent,start=text.indexOf(value,cursor);
    const offset=start>=0?start:text.indexOf(value);
    if(offset<0)continue;
    cursor=offset+value.length;
    const fragment=document.createDocumentFragment();let end=0;
    for(const match of value.matchAll(/\S+/gu)){
      fragment.append(document.createTextNode(value.slice(end,match.index)));
      const span=document.createElement('span');
      span.className='hp-ar-follow-word';span.textContent=match[0];
      const begin=offset+match.index;
      words.push({node:span,start:begin,end:begin+match[0].length});
      fragment.append(span);end=match.index+match[0].length;
    }
    fragment.append(document.createTextNode(value.slice(end)));
    el.replaceChildren(fragment);parents.add(el);
  }
  function finish(completed){
    if(finished)return;finished=true;
    const wasCurrent=hpArFollowCurrent?.token===token;
    for(const word of words)if(word.node.isConnected)word.node.replaceWith(document.createTextNode(word.node.textContent));
    parents.forEach(el=>el.normalize());
    if(hpArFollowCurrent?.token===token)hpArFollowCurrent=null;
    if(completed&&wasCurrent&&words.length&&!heardBoundary&&host.isConnected){
      let note=host.querySelector('.hp-ar-follow-note');
      if(!note){note=document.createElement('p');note.className='hp-ar-follow-note';note.setAttribute('role','status');host.append(note);}
      note.textContent=tx('هذا الصوت لا يرسل توقيت الكلمات؛ جرّب صوتًا عربيًا آخر في إعدادات الجهاز.',
        'This voice does not provide word timing. Try another Arabic voice in device settings.',
        '此语音未提供逐词时间信息，请在设备设置中尝试另一种阿拉伯语语音。');
    }
  }
  const controller={token,finish,isAttached(){
    return host.isConnected&&(!source||source.isConnected)&&(!words.length||words.some(w=>w.node.isConnected));
  },boundary(index){
    if(hpArFollowCurrent!==controller||!Number.isInteger(index)||index<0||index>=text.length)return;
    heardBoundary=true;
    const word=words.find(w=>index>=w.start&&index<w.end)||words.find(w=>w.start>=index);
    if(!word||word.node===active)return;
    active?.classList.remove('is-speaking');active=word.node;
    active.classList.add('is-speaking');
    const r=active.getBoundingClientRect();
    if(r.top<72||r.bottom>innerHeight-100)active.scrollIntoView({block:'center',behavior:'auto'});
  }};
  hpArFollowCurrent=controller;return controller;
}
const hpArFollowPreviousStop=stopVoice;
stopVoice=()=>{hpArFollowCurrent?.finish(false);hpArFollowPreviousStop();};
const hpArFollowPreviousNative=window.__fromNative;
window.__fromNative=message=>{
  let value=message;
  try{if(typeof value==='string')value=JSON.parse(value);}catch{return hpArFollowPreviousNative(message);}
  if(value?.type==='hp:speech-boundary'){
    if(value.token===hpArFollowCurrent?.token)hpArFollowCurrent.boundary(value.charIndex);
    return;
  }
  return hpArFollowPreviousNative(message);
};
new MutationObserver(()=>{
  // Listening questions deliberately hide their Arabic answer: zero spans is
  // valid, not evidence of navigation. Only cancel a detached playback scope.
  if(hpArFollowCurrent&&!hpArFollowCurrent.isAttached())stopVoice();
}).observe(document.body,{childList:true,subtree:true});
window.addEventListener('pagehide',()=>stopVoice());
