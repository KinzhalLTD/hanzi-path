// The upload supplies three sample units, not a complete A2/B1 curriculum.
// Keep its exercises in separate Arabic quest keys; never renumber core lessons,
// grant paid access, import demonstration progress or invent recorded audio.
function hpArReferenceText(value){return String(value||'').replace(/<[^>]*>/g,'');}
function hpArReferenceTitle(){return tx('دروس وتدريبات إضافية','Supplementary lessons','补充课程');}
function hpArReferenceUnitTitle(u){return u.titles?tx(u.titles.ar,u.titles.en,u.titles.zh):u.n;}
function hpArReferenceMeaning(u,w){return u.expansion?tx(w[9],w[7],w[2]):w[2];}
function hpArReferenceExample(u,w){return u.expansion?tx('',w[8],w[6]):w[6];}
function hpArReferencePos(u,w){
  const names={'名词':['اسم','Noun','名词'],'表达':['تعبير','Expression','表达']};
  return u.expansion&&names[w[3]]?tx(...names[w[3]]):w[3];
}
function hpArReferenceLocked(key){
  if(!key.startsWith('uploaded:'))return false;
  const [,kind,id]=key.split(':');
  if(kind==='unit'){
    if(!Object.hasOwn(hpArExtraData().referenceUnits,id)||key!=='uploaded:unit:'+id)return true;
    const unit=hpArExtraData().referenceUnits[id];
    return !unit||(unit.lv!=='A1'&&!hpArContentAccess());
  }
  if(kind==='grammar')return !/^[0-2]$/.test(id)||key!=='uploaded:grammar:'+id||!hpArContentAccess();
  if(kind==='dialogue')return !Object.prototype.hasOwnProperty.call(hpArExtraData().dialogues,id)
    ||key!=='uploaded:dialogue:'+id||!hpArContentAccess();
  return key!=='uploaded:checkpoint';
}
function hpArReferenceDone(key){return hpArIsDone(hpArProgress().quests['extra:'+key]);}
function hpArReferenceLink(route,id,title,meta,key){
  const locked=hpArReferenceLocked(key),done=hpArReferenceDone(key);
  return `<button class="hp-arx-card hp-ar-btn hp-ar-upload-link" data-arx-route="${route}" data-arx-id="${esc(id)}"><span><b dir="auto">${esc(title)}</b><small>${esc(meta)}</small></span><span>${window.hpArIcon(locked?'lock':done?'check':'forward')}</span></button>`;
}
SCREENS.arreference=m=>{
  const d=hpArExtraData(),intro=tx(
    'يحتوي الملف على ثلاثة دروس نموذجية من A1 وA2 وB1، وليست مقررًا كاملًا لهذه المستويات. تبقى وحدات A1 الأساسية الثلاثون كما هي. الشرح التعليمي بالصينية، والصوت من الجهاز؛ لا توجد تسجيلات استوديو في الملف.',
    'The upload supplies three sample lessons across A1, A2 and B1, not complete courses at these levels. Your 30 core A1 units are unchanged. Teaching notes are in Chinese. Audio uses the device voice; the upload contains no studio recordings.',
    '上传文件提供 A1、A2、B1 各一节示例课，并非完整的三级课程。现有 30 个 A1 核心单元保持不变。讲解为中文，朗读使用设备语音；文件未提供录音音轨。');
  hpArXLessonPage(m,hpArReferenceTitle(),`<p class="hp-ar-sub">${esc(intro)}</p><h2>${tx('المفردات والتطبيق','Vocabulary and practice','词汇与练习')}</h2>`+
    (d.enrichment?`<p class="hp-ar-sub">${esc(tx('أُضيفت '+d.enrichment.units+' تدريبات موضوعية و'+d.enrichment.readings+' قراءة ثقافية وقصة حكمة. هذه إضافات وليست من الملف الأصلي، ولا تعني اكتمال A2 أو B1.',d.enrichment.units+' added themed practice lessons and '+d.enrichment.readings+' culture/wisdom readings. These are new supplements, not items from the upload or complete A2/B1 courses.','新增 '+d.enrichment.units+' 节主题练习及 '+d.enrichment.readings+' 篇文化与智慧阅读。这些是新编补充材料，不是原文件内容，也不表示 A2、B1 课程已完成。'))}</p>`:'')+
    Object.entries(d.referenceUnits).map(([id,u])=>hpArReferenceLink('arrefunit',id,hpArReferenceUnitTitle(u),`${u.lv} · ${u.words.length} `+tx('كلمات','words','个词'),'uploaded:unit:'+id)).join('')+
    `<h2>${tx('دروس القواعد المرفقة','Supplied grammar lessons','文件中的语法课')}</h2>`+
    d.referenceGrammar.map((g,i)=>hpArReferenceLink('arrefgrammar',i,hpArReferenceText(g.t),g.lv,'uploaded:grammar:'+i)).join('')+
    hpArReferenceLink('arrefcheckpoint','',tx('اختبار الحروف التمهيدي','Alphabet checkpoint','字母基础检查'),d.checkpoint.length+' '+tx('أسئلة','questions','题'),'uploaded:checkpoint'));
};
function hpArReferenceUnit(m,id){
  if(!Object.hasOwn(hpArExtraData().referenceUnits,id)){hpArMissing(m);return null;}
  const u=hpArExtraData().referenceUnits[id];
  if(!u){hpArMissing(m);return null;}
  if(hpArReferenceLocked('uploaded:unit:'+id)){
    SCREENS.arreference(m);hpCoursePro(m);return null;
  }
  return u;
}
function hpArReferencePage(m,title,html,bind,back='arreference',id=''){
  hpArXLessonPage(m,title,html,bind);
  const button=m.querySelector('[data-arx-route="arhome"]');
  if(button){button.dataset.arxRoute=back;button.dataset.arxId=id;}
}
SCREENS.arrefunit=(m,arg)=>{
  const id=arg?.id,u=hpArReferenceUnit(m,id);if(!u)return;
  hpArReferencePage(m,hpArReferenceUnitTitle(u),`<p class="hp-ar-sub">${esc(u.lv)} · ${u.words.length} ${tx('كلمات في هذا الدرس','words in this lesson','个词')}</p>`+
    (u.photo?window.hpArContentPhoto(u.photo):'')+
    u.words.map((w,i)=>`<button class="hp-ar-btn hp-arx-card hp-ar-upload-link" data-arx-route="arrefword" data-arx-id="${esc(id+':'+i)}"><span><b lang="ar" dir="rtl" class="hp-ar-learning">${esc(w[0])}</b><small dir="auto">${esc(w[1])} · ${esc(hpArReferenceMeaning(u,w))}</small></span>${window.hpArIcon('forward')}</button>`).join('')+
    `<button class="hp-ar-btn hp-ar-primary" id="hp-ar-upload-practice">${tx('تدرّب على الكلمات','Practise these words','练习这些词')}</button>`,
    ()=>{$('#hp-ar-upload-practice',m).onclick=()=>{
      if(hpArReferenceLocked('uploaded:unit:'+id))return hpCoursePro(m);
      const questions=u.words.map(w=>({prompt:w[0],hint:w[1],answer:hpArReferenceMeaning(u,w),
        options:[hpArReferenceMeaning(u,w),...hpArXShuffle(u.words.filter(x=>x[2]!==w[2])).slice(0,3).map(x=>hpArReferenceMeaning(u,x))]}));
      hpArXPlayQuiz(m,{key:'uploaded:unit:'+id,title:{ar:'تدريب المفردات',en:'Vocabulary practice',zh:u.n}},questions);
    }});
};
SCREENS.arrefword=(m,arg)=>{
  const [id,index]=String(arg?.id||'').split(':'),u=hpArReferenceUnit(m,id);if(!u)return;
  const i=Number(index);if(!Number.isInteger(i)||i<0||i>=u.words.length)return hpArMissing(m);
  const w=u.words[i],T=(...a)=>esc(tx(...a));
  hpArReferencePage(m,hpArReferenceMeaning(u,w),`<section class="hp-ar-big-card"><p>${i+1} / ${u.words.length} · ${esc(u.lv)}</p><h2 class="hp-ar-learning" lang="ar" dir="rtl">${esc(w[0])}</h2><p dir="auto">${esc(w[1])}</p><p dir="auto">${esc(hpArReferencePos(u,w))}</p>${w[4]?`<p lang="zh-Hans" dir="auto">${esc(w[4])}</p>`:''}</section>`+
    `<div class="hp-ar-upload-actions"><button class="hp-ar-btn hp-ar-primary" data-ar-audio="${esc(w[0])}">${window.hpArIcon('speaker')}${T('استمع','Listen','播放')}</button><button class="hp-ar-btn" data-ar-audio="${esc(w[0])}" data-ar-rate=".55">${T('ببطء','Slow','慢速')}</button></div>`+
    (w[5]?`<section class="hp-arx-card"><h3>${T('مثال','Example','例句')}</h3><p class="hp-ar-learning" lang="ar" dir="rtl">${esc(w[5])}</p>${hpArReferenceExample(u,w)?`<p dir="auto">${esc(hpArReferenceExample(u,w))}</p>`:''}<button class="hp-ar-btn" data-ar-audio="${esc(w[5])}">${window.hpArIcon('speaker')}${T('استمع للمثال','Hear the example','播放例句')}</button><button class="hp-ar-btn" data-ar-audio="${esc(w[5])}" data-ar-rate=".55">${T('ببطء','Slow','慢速')}</button></section>`:'')+
    `<div class="hp-ar-upload-actions">${i>0?`<button class="hp-ar-btn" data-arx-route="arrefword" data-arx-id="${esc(id+':'+(i-1))}">${T('السابق','Previous','上一个词')}</button>`:''}${i<u.words.length-1?`<button class="hp-ar-btn" data-arx-route="arrefword" data-arx-id="${esc(id+':'+(i+1))}">${T('التالي','Next','下一个词')}</button>`:''}<button class="hp-ar-btn" data-arx-route="arrefunit" data-arx-id="${esc(id)}">${T('كل كلمات الدرس','All lesson words','本课全部词汇')}</button></div>`,null,'arrefunit',id);
};
SCREENS.arrefgrammar=(m,arg)=>{
  const id=String(arg?.id??'');if(!/^[0-2]$/.test(id))return hpArMissing(m);
  const g=hpArExtraData().referenceGrammar[id];if(!g)return hpArMissing(m);
  if(hpArReferenceLocked('uploaded:grammar:'+id)){SCREENS.arreference(m);return hpCoursePro(m);}
  const E=v=>esc(hpArReferenceText(v)),audio=(ar,zh)=>`<section class="hp-arx-card"><p class="hp-ar-learning" lang="ar" dir="rtl">${E(ar)}</p><p lang="zh-Hans" dir="auto">${E(zh)}</p><button class="hp-ar-btn" data-ar-audio="${E(ar)}">${window.hpArIcon('speaker')}${tx('استمع','Listen','播放')}</button><button class="hp-ar-btn" data-ar-audio="${E(ar)}" data-ar-rate=".55">${tx('ببطء','Slow','慢速')}</button></section>`;
  hpArReferencePage(m,hpArReferenceText(g.t),`<p class="hp-ar-sub">${esc(g.lv)}</p><section class="hp-arx-card"><p class="hp-ar-upload-pattern" dir="auto">${g.pat.map(E).join(' · ')}</p><p lang="zh-Hans" dir="auto">${E(g.ex)}</p></section>`+
    (g.table?`<div class="hp-ar-upload-table"><table><caption>${tx('أوزان الأفعال','Verb forms','派生动词形式')}</caption><tbody>${g.table.map(row=>`<tr>${row.map(v=>`<td dir="auto">${E(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'')+
    g.eg.map(row=>audio(row[0],row[1])).join('')+
    `<section class="hp-arx-card"><h2>${tx('صحّح الخطأ','Correct the mistake','常见错误')}</h2><p lang="ar" dir="rtl">${tx('غير صحيح: ','Incorrect: ','错误：')}${E(g.bad[0])}</p><p lang="ar" dir="rtl">${tx('الصحيح: ','Correct: ','正确：')}${E(g.bad[1])}</p><p lang="zh-Hans" dir="auto">${E(g.bad[2])}</p><button class="hp-ar-btn" data-ar-audio="${E(g.bad[1])}">${tx('استمع للصحيح','Hear the correct form','播放正确说法')}</button></section><button class="hp-ar-btn hp-ar-primary" id="hp-ar-upload-grammar-practice">${tx('تطبيق القاعدة','Practise this rule','练习语法')}</button>`,
    ()=>{$('#hp-ar-upload-grammar-practice',m).onclick=()=>{
      if(hpArReferenceLocked('uploaded:grammar:'+id))return hpCoursePro(m);
      hpArXPlayQuiz(m,{key:'uploaded:grammar:'+id,title:{ar:'تدريب القواعد',en:'Grammar practice',zh:hpArReferenceText(g.t)}},
        [{prompt:tx('اختر الصياغة الصحيحة','Choose the correct form','选择正确的说法'),answer:g.bad[1],options:g.bad.slice(0,2)}]);
    }});
};
SCREENS.arrefcheckpoint=m=>hpArXPlayQuiz(m,{
  key:'uploaded:checkpoint',title:{ar:'اختبار الحروف التمهيدي',en:'Alphabet checkpoint',zh:'字母基础检查'}
},hpArExtraData().checkpoint.map(q=>({prompt:hpArReferenceText(q.q),answer:q.o.find(x=>x[1])[0],options:q.o.map(x=>x[0])})));
// Preserve the supplied reply choices, not just a read-only transcript.
const hpArReferenceDialogue=SCREENS.ardialogues;
SCREENS.ardialogues=(m,arg)=>{
  hpArReferenceDialogue(m,arg);
  const id=arg?.id,d=hpArExtraData().dialogues[id];
  if(!d||hpArReferenceLocked('uploaded:dialogue:'+id))return;
  const questions=d.lines.map((line,i)=>({line,i})).filter(x=>x.line[0]==='B'&&x.line[4]?.length)
    .map(({line,i})=>({prompt:i?d.lines[i-1][1]:tx('اختر الرد المناسب','Choose the appropriate reply','选择合适的回答'),
      hint:i?d.lines[i-1][3]:'',answer:line[1],options:[line[1],...line[4]]}));
  if(!questions.length)return;
  m.insertAdjacentHTML('beforeend',`<button class="hp-ar-btn hp-ar-primary" id="hp-ar-upload-dialogue-practice">${tx('تدرّب على الحوار','Practise the dialogue','练习对话')}</button>`);
  $('#hp-ar-upload-dialogue-practice',m).onclick=()=>{
    if(hpArReferenceLocked('uploaded:dialogue:'+id))return hpCoursePro(m);
    hpArXPlayQuiz(m,{key:'uploaded:dialogue:'+id,title:{ar:'تدريب الحوار',en:'Dialogue practice',zh:d.t}},questions);
  };
};

// Make the supplied lessons discoverable without replacing the owner's map.
const hpArReferenceHome=SCREENS.arhome;
SCREENS.arhome=(m,arg)=>{
  hpArReferenceHome(m,arg);
  const count=Object.keys(hpArExtraData().referenceUnits).length;
  const h=m.querySelector('.hp-ar-doors')||m.querySelector('h1'),card=`<section class="hp-ar-upload-entry"><button class="hp-ar-btn hp-arx-card hp-ar-upload-link" data-arx-route="arreference"><span><b>${esc(hpArReferenceTitle())}</b><small>${esc(tx(count+' دروس · قواعد · اختبار الحروف',count+' lessons · grammar · alphabet checkpoint',count+' 节课程 · 语法 · 字母检查'))}</small></span>${window.hpArIcon('book')}</button></section>`;
  if(h)h.insertAdjacentHTML('afterend',card);else m.insertAdjacentHTML('beforeend',card);
  hpArXBind(m);
};
const hpArReferenceLetter=SCREENS.arletter;
SCREENS.arletter=async(m,arg)=>{
  const epoch=hpArEpoch;await hpArReferenceLetter(m,arg);
  if(epoch!==hpArEpoch||!m.isConnected)return;
  const letter=hpArData().letters.find(l=>l.id===arg?.id),r=hpArExtraData().referenceLetters.find(l=>l[0]===letter?.letter);
  if(!r)return;
  m.insertAdjacentHTML('beforeend',`<details class="hp-arx-card hp-ar-upload-letter"><summary>${tx('ملاحظات وأمثلة إضافية للحرف','More letter notes and examples','补充字母讲解与例词')}</summary><p dir="auto"><span lang="ar">${esc(r[1])}</span> · ${esc(r[2])}</p><p lang="zh-Hans">${esc(r[4])}</p><p>${r[3]?tx('يتصل بالحرف التالي.','Joins to the following letter.','可与后一个字母连接。'):tx('لا يتصل بالحرف التالي.','Does not join to the following letter.','不与后一个字母连接。')}</p><button class="hp-ar-btn" data-ar-audio="${esc(r[5])}"><span class="hp-ar-learning" lang="ar">${esc(r[5])}</span>${window.hpArIcon('speaker')}</button><p dir="auto">${esc(r[6])} · ${esc(r[7])}</p></details>`);
  hpArAudioBind(m);
};
const hpArReferenceWords=hpArXWords;
hpArXWords=function(){
  const words=hpArReferenceWords(),seen=new Set(words.map(w=>hpArXPlain(w.ar)+'|'+w.zh));
  Object.entries(hpArExtraData().referenceUnits).forEach(([id,u])=>u.words.forEach((w,i)=>{
    const key=hpArXPlain(w[0])+'|'+w[2];if(seen.has(key))return;seen.add(key);words.push({
    id:`uploaded-${id}-${i}`,ar:w[0],translit:w[1],zh:w[2],en:w[7]||'',level:u.lv,kind:'reference',
    locked:hpArReferenceLocked('uploaded:unit:'+id)
  });}));
  return words;
};
