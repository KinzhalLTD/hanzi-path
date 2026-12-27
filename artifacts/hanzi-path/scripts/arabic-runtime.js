// Modern Standard Arabic for Chinese speakers. Data remains lazy JSON, never
// executable vocabulary literals. This course does not read Chinese progress.
var hpArCatalogue,hpArUnitIndex,hpArWordIndex;
const HP_AR_LEVELS=['A1','A2','B1','B2','C1'];
function hpArData(){
  if(!hpArCatalogue){
    // One pass builds the lookups: the course has thousands of words, so no screen scans the list per unit.
    hpArCatalogue=JSON.parse($('#d-ar').textContent);
    hpArUnitIndex=new Map(hpArCatalogue.units.map(u=>[u.id,u]));
    hpArWordIndex=new Map();
    for(const u of hpArCatalogue.units)u.count=0;
    for(const w of hpArCatalogue.words){
      hpArWordIndex.set(w.id,w);
      const u=hpArUnitIndex.get(w.unit);
      if(u&&!u.count++)u.glyph=String(w.ar).split(/\s+/)[0];
    }
  }
  return hpArCatalogue;
}
function hpArUnitWords(id){return hpArData().words.filter(w=>w.unit===id);}
function hpArProgress(){return S.courseProgress.ar;}
function hpArAllowed(unit){return hpArUnitAllowed(unit,hpArContentAccess());}
function hpArUnit(id){hpArData();return hpArUnitIndex.get(id);}
function hpArWord(id){hpArData();return hpArWordIndex.get(id);}
function hpArAvailableWords(){return hpArData().words.filter(w=>hpArAllowed(hpArUnit(w.unit)));}
function hpArDue(){
  const progress=hpArProgress(),words=hpArAvailableWords();
  // Field terms join the review once the learner has practised them (their pack loads on demand).
  if(typeof hpArPlusTerms==='function'&&Object.keys(progress.srs).some(id=>id.startsWith('ar-s-')))words.push(...hpArPlusTerms());
  return hpArDueWords({words},progress);
}
function hpArLevelOf(unitId){return hpArUnit(unitId)?.level||'A1';}
var hpArHomeLevel=null,hpArHomeShown={},hpArGrammarLevel=null;
function hpArNext(){return hpArData().units.find(u=>hpArAllowed(u)&&!hpArIsDone(hpArProgress().units[u.id]))?.id;}
function hpArDraft(){return hpNormalizeCourseState(JSON.parse(JSON.stringify(S)));}
function hpArMissing(m){
  m.innerHTML=`<p role="alert">${tx('المحتوى غير موجود.','Content not found.','未找到该内容。')}</p><button class="btn" data-ar-route="arhome">${tx('الرئيسية','Home','首页')}</button>`;
  hpArBind(m);
}
var hpArTraceController=null,hpArEpoch=0;
const hpArBeforeGo=go;
go=function(name,arg){
  if(hpReplacingProgress)return;
  stopVoice();
  hpArEpoch++;hpArTraceController?.destroy();hpArTraceController=null;
  $$('.hp-ar-feedback').forEach(f=>f.closest('.feedback')?.remove());
  return hpArBeforeGo(name,arg);
};
function hpArUnavailableAudio(element,text){
  let note=element.querySelector?.('.hp-ar-voice-note');
  if(!note){note=document.createElement('p');note.className='hp-ar-voice-note';note.setAttribute('role','status');element.appendChild(note);}
  note.textContent=tx('الصوت العربي غير متاح. فعّل الصوت وثبّت صوتًا عربيًا في إعدادات الجهاز. النص: ',
    'Arabic audio is unavailable. Enable sound and install an Arabic device voice. Text: ',
    '阿拉伯语音暂不可用，请开启声音并在设备设置中安装阿拉伯语语音。文字：')+text;
  note.dir='auto';
}
async function hpArSpeak(text,rate=.8,element=$('#app'),source){
  const epoch=hpArEpoch;
  if(!S.sound){hpArUnavailableAudio(element,text);return false;}
  stopVoice();
  element.querySelector?.('.hp-ar-voice-note')?.remove();
  const voiceGeneration=VOICE.gen;
  const tracking=typeof hpArFollowStart==='function'?hpArFollowStart(text,element,source):null;
  try{
    if(window.ReactNativeWebView){
      const result=await native('speak',{text,lang:'ar-SA',rate,...(tracking?{trackingToken:tracking.token}:{})});
      tracking?.finish(!!result?.ok);
      if(epoch!==hpArEpoch||voiceGeneration!==VOICE.gen)return false;
      if(!result?.ok)hpArUnavailableAudio(element,text);
      return !!result?.ok;
    }
    const installed=await hpWaitForDeviceVoices();
    if(epoch!==hpArEpoch||voiceGeneration!==VOICE.gen||!element.isConnected||!S.sound){tracking?.finish(false);return false;}
    const voices=installed.filter(v=>/^ar(?:[-_]|$)/i.test(v.lang)&&v.localService)
      .sort((a,b)=>Number(/^ar-SA$/i.test(b.lang))-Number(/^ar-SA$/i.test(a.lang)));
    if(!voices?.length){tracking?.finish(false);hpArUnavailableAudio(element,text);return false;}
    const utterance=new SpeechSynthesisUtterance(text);utterance.voice=voices[0];utterance.lang=voices[0].lang;utterance.rate=rate;
    utterance.onboundary=event=>{if(event.name==='word'||!event.name)tracking?.boundary(event.charIndex);};
    utterance.onend=()=>tracking?.finish(true);
    utterance.onerror=event=>{
      tracking?.finish(false);
      if(!['canceled','interrupted'].includes(event.error)&&epoch===hpArEpoch
        &&voiceGeneration===VOICE.gen&&element.isConnected)hpArUnavailableAudio(element,text);
    };
    speechSynthesis.speak(utterance);return true;
  }catch{tracking?.finish(false);if(epoch===hpArEpoch&&voiceGeneration===VOICE.gen&&element.isConnected)hpArUnavailableAudio(element,text);return false;}
}
function hpArAudioBind(m){
  $$('[data-ar-audio]',m).forEach(b=>b.onclick=()=>hpArSpeak(b.dataset.arAudio,Number(b.dataset.arRate)||.8,m,b));
  $$('[data-ar-stop]',m).forEach(b=>b.onclick=()=>stopVoice());
}
function hpArBind(m,context={}){
  hpArAudioBind(m);
  $$('[data-ar-route]',m).forEach(b=>b.onclick=()=>{
    const name=b.dataset.arRoute,id=b.dataset.arId||context.unitId;
    if(name==='arreview'&&hpArWord(id))return go('arword',{id});
    go(name,{id});
  });
  $$('[data-ar-action]',m).forEach(b=>b.onclick=()=>{
    const action=b.dataset.arAction,id=b.dataset.arId||context.unitId;
    if(action==='pro')return hpCoursePro(b);
    if(action==='start-unit')return go('arlesson',{id,mode:'unit'});
    if(action==='practice-letter')return go('arlesson',{id,mode:'letter'});
    if(action==='practice-point')return go('arlesson',{id,mode:'grammar'});
    if(action==='practice-sound')return go('arlesson',{id,mode:'sound'});
    if(action==='start-review')return go('arlesson',{mode:'review'});
    if(action==='clear-trace')return hpArTraceController?.reset();
    if(action==='home')return go('arhome');
  });
}
SCREENS.arhome=m=>{
  const p=hpArProgress(),all=hpArData().units,nextUnit=hpArNext();
  const current=hpArLevelOf(nextUnit||all[all.length-1].id);
  if(!HP_AR_LEVELS.includes(hpArHomeLevel))hpArHomeLevel=current;
  const level=hpArHomeLevel,inLevel=all.filter(u=>u.level===level);
  const at=Math.max(0,inLevel.findIndex(u=>u.id===nextUnit));
  const shown=Math.min(inLevel.length,Math.max(hpArHomeShown[level]||0,at+8,12));
  const levels=HP_AR_LEVELS.map(k=>{const us=all.filter(u=>u.level===k);return {k,total:us.length,done:us.filter(u=>hpArIsDone(p.units[u.id])).length};});
  m.innerHTML=hpArView('home',{progress:{...p,...hpArLevel(p.xp),due:hpArDue().length,courseLevel:current,
    lettersDone:Object.values(p.letters).filter(hpArIsDone).length,unitsDone:inLevel.filter(u=>hpArIsDone(p.units[u.id])).length},
    level,levels,unitsTotal:inLevel.length,more:inLevel.length-shown,
    units:inLevel.slice(0,shown).map(u=>({...u,done:hpArIsDone(p.units[u.id]),stars:p.units[u.id]?.stars||0,locked:!hpArAllowed(u)})),nextUnit});
  hpArBind(m);
  $$('[data-ar-level]',m).forEach(b=>b.onclick=()=>{hpArHomeLevel=b.dataset.arLevel;const y=scrollY;SCREENS.arhome(m);scrollTo(0,y);});
  const more=$('[data-ar-more-units]',m);
  if(more)more.onclick=()=>{hpArHomeShown[level]=shown+30;const y=scrollY;SCREENS.arhome(m);scrollTo(0,y);};
};
SCREENS.arletters=m=>{
  m.innerHTML=hpArView('letters',{letters:hpArData().letters.map(l=>({...l,done:hpArIsDone(hpArProgress().letters[l.id])})),
    topics:hpArData().phonics.map(p=>({...p,done:hpArIsDone(hpArProgress().quests[p.id])}))});hpArBind(m);
};
SCREENS.arletter=async(m,arg)=>{
  const letter=hpArData().letters.find(l=>l.id===arg?.id);if(!letter)return hpArMissing(m);
  m.innerHTML=hpArView('letter',{letter,coverage:hpArProgress().letters[letter.id]?.coverage||0});hpArBind(m);
  const epoch=hpArEpoch;
  const controller=await hpArTrace($('#hp-ar-trace',m),letter,async coverage=>{
    if(epoch!==hpArEpoch)return false;
    const next=hpArDraft(),p=next.courseProgress.ar,old=p.letters[letter.id]||{};
    p.letters[letter.id]={...old,done:true,coverage:Math.max(old.coverage||0,coverage)};
    const coins=!hpArIsDone(old)?hpArAddRewards(p,8,3,today()):0;
    const ok=await hpReplaceProgress(next,{element:$('#hp-ar-trace',m)});
    if(ok&&!hpArIsDone(old)){
      SFX.ok();haptic('success');
      toast(tx('إتقان التتبع','Tracing passed','描写达标')+': +8 XP · +'+coins+' '+tx('عملات','coins','金币'));
    }
    return ok;
  });
  if(epoch===hpArEpoch)hpArTraceController=controller;else controller.destroy();
};
SCREENS.arunit=(m,arg)=>{
  const unit=hpArUnit(arg?.id||hpArNext()||'ar-a1-u01');if(!unit)return hpArMissing(m);
  m.innerHTML=hpArView('unit',{unit,words:hpArAllowed(unit)?hpArUnitWords(unit.id):[],locked:!hpArAllowed(unit)});
  hpArBind(m,{unitId:unit.id});
};
function hpArShowWord(m,word,index,total,advance,unitId,from){
  let visible=false;
  function draw(){
    m.innerHTML=hpArView('word',{word:{...word,index,total},translitVisible:visible});
    m.insertAdjacentHTML('afterbegin',`<button type="button" class="hp-ar-back" data-ar-route="${from==='ardictionary'?'ardictionary':from==='arsectopic'?'arsectopic':'arunit'}" data-ar-id="${esc(unitId)}">${tx('رجوع','Back','返回')}</button>`);
    hpArBind(m,{unitId});
    $('[data-ar-action="transliteration"]',m).onclick=()=>{visible=!visible;draw();};
    $('#hp-ar-word-next',m).onclick=()=>{stopVoice();advance();};
  }
  draw();
}
SCREENS.arword=(m,arg)=>{
  const word=hpArWord(arg?.id);if(!word)return hpArMissing(m);
  const unit=hpArUnit(word.unit);if(!hpArAllowed(unit))return SCREENS.arunit(m,{id:unit.id});
  const words=hpArUnitWords(unit.id),index=words.findIndex(w=>w.id===word.id);
  hpArShowWord(m,word,index,words.length,()=>index+1<words.length?go('arword',{id:words[index+1].id,from:arg?.from}):arg?.from==='ardictionary'?go('ardictionary'):go('arlesson',{id:unit.id,mode:'unit',practiceOnly:true}),unit.id,arg?.from);
};
SCREENS.arphonics=m=>{m.innerHTML=hpArView('phonics',{topics:hpArData().phonics.map(p=>({...p,done:hpArIsDone(hpArProgress().quests[p.id])}))});hpArBind(m);};
SCREENS.arsound=(m,arg)=>{
  const topic=hpArData().phonics.find(p=>p.id===arg?.id);if(!topic)return hpArMissing(m);
  m.innerHTML=hpArView('sound',{topic});hpArBind(m);
};
SCREENS.argrammar=m=>{
  const all=hpArData().grammar,done=p=>hpArIsDone(hpArProgress().grammar[p.key]);
  if(!HP_AR_LEVELS.includes(hpArGrammarLevel))hpArGrammarLevel=(all.find(p=>!done(p))||all[0]).level;
  const level=hpArGrammarLevel;
  m.innerHTML=hpArView('grammar',{level,levels:HP_AR_LEVELS.map(k=>{const ps=all.filter(p=>p.level===k);return {k,total:ps.length,done:ps.filter(done).length};}),
    points:all.filter(p=>p.level===level).map(p=>({key:p.key,titleZh:p.titleZh,explanationZh:p.explanationZh,done:done(p),locked:!hpArContentAccess()}))});
  hpArBind(m);
  $$('[data-ar-level]',m).forEach(b=>b.onclick=()=>{hpArGrammarLevel=b.dataset.arLevel;SCREENS.argrammar(m);});
};
SCREENS.arpoint=(m,arg)=>{
  const point=hpArData().grammar.find(p=>p.key===arg?.id);if(!point)return hpArMissing(m);
  m.innerHTML=hpArView('point',{point:hpArContentAccess()?point:{key:point.key,titleZh:point.titleZh},locked:!hpArContentAccess()});hpArBind(m);
};
SCREENS.arreview=m=>{
  const words=hpArDue();
  m.innerHTML=hpArView('review',{words,progress:{due:words.length}});
  if(words.length)m.insertAdjacentHTML('beforeend',`<button class="hp-ar-btn hp-ar-primary" data-ar-action="start-review">${tx('ابدأ المراجعة','Start review','开始复习')}</button>`);
  hpArBind(m);
};
