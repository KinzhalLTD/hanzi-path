// Arabic-only destinations. Source material is data, not the preview's engine.
var hpArXCatalogue, hpArXTimerInterval;
function hpArExtraData() {
  if(!hpArXCatalogue){
    const pack=JSON.parse($('#d-ar-expansion').textContent);
    hpArXCatalogue=hpArCompleteCultureLibrary(hpArExpandedCatalogue(JSON.parse($('#d-ar-reference').textContent),pack),pack.library);
    hpArXCatalogue.proverbs6=hpArXCatalogue.proverbs;
  }
  return hpArXCatalogue;
}
function hpArXText(ar,en,zh) { return tx(ar,en,zh); }
function hpArXView(m,kind,model) {
  m.innerHTML=window.hpArTabView(kind,model);
  hpArXBind(m);
}
function hpArXChapterCards(chapter) {
  const ids=chapter.cards || (chapter.sub6||[]).flatMap(g=>g[2]);
  return ids.filter(id=>hpArExtraData().cards[id]).map(id=>({id,...hpArExtraData().cards[id],
    done:hpArIsDone(hpArProgress().quests['extra:culture:'+id])}));
}
function hpArXChapters() {
  const icons={legends:'legends',people:'people',history:'history',saudi:'saudi',
    classics:'classics',wisdom:'classics',proverbs:'proverbs',kitchen:'kitchen',calendar:'calendar'};
  return hpArExtraData().chapters.map(c=>({...c,icon:icons[c.k],count:
    c.libraryComplete?hpArXChapterCards(c).length:c.k==='proverbs'?hpArExtraData().proverbs.length:c.k==='kitchen'?1:
    c.k==='calendar'?hpArExtraData().occasions.length:hpArXChapterCards(c).length}));
}
function hpArXWords() {
  const core=hpArData().words.map(w=>({...w,level:w.level||'A1',kind:'course',
    locked:!hpArAllowed(hpArUnit(w.unit))}));
  const seen=new Set(core.map(w=>hpArXPlain(w.ar)));
  // Field terms keep their own entry: the meaning and the example belong to the profession.
  if(typeof hpArPlus==='function'){
    const paid=hpArContentAccess(),plus=hpArPlus();
    for(const t of plus.terms)core.push({...t,level:'work',kind:'sector',locked:!t.free&&!paid});
  }
  for (const [cardId,c] of Object.entries(hpArExtraData().cards)) c.words.forEach(([ar,zh,en],i)=>{
    const key=hpArXPlain(ar);
    if (!seen.has(key)) { core.push({id:'culture-'+cardId+'-'+i,ar,zh,en:en||'',translit:'',pos:'',level:'culture',kind:'culture',locked:false}); seen.add(key); }
  });
  return core;
}
// Session-only dictionary order. Search results always put exact and
// prefix matches first, so typing a word finds it on page one.
let hpArDictSort='course';
const hpArDictCollators={};
function hpArDictCollator(locale){
  if(!hpArDictCollators[locale]){
    try{hpArDictCollators[locale]=new Intl.Collator(locale,{sensitivity:'base',numeric:true});}
    catch(e){hpArDictCollators[locale]=new Intl.Collator(undefined,{sensitivity:'base'});}
  }
  return hpArDictCollators[locale];
}
function hpArDictOrder(words,query,sort){
  const indexed=words.map((w,i)=>({w,i}));
  const q=hpArXPlain(query);
  const rank=w=>{
    if(!q)return 0;
    const fields=[w.ar,w.zh,w.en,w.translit].map(hpArXPlain);
    if(fields.some(f=>f===q))return 0;
    if(fields.some(f=>f.startsWith(q)||f.split(/[\s,;/·]+/).some(part=>part===q)))return 1;
    return 2;
  };
  const ar=hpArDictCollator('ar'),zh=hpArDictCollator('zh-Hans-u-co-pinyin');
  const by={course:()=>0,arabic:(a,b)=>ar.compare(hpArXPlain(a.ar),hpArXPlain(b.ar)),chinese:(a,b)=>zh.compare(String(a.zh||''),String(b.zh||''))}[sort]||(()=>0);
  return indexed.map(x=>({...x,r:rank(x.w)})).sort((a,b)=>a.r-b.r||by(a.w,b.w)||a.i-b.i).map(x=>x.w);
}
SCREENS.ardictionary=m=>{
  const all=hpArXWords(), counts={all:all.length,culture:all.filter(w=>w.kind==='culture').length};
  for(const level of ['A1','A2','B1','B2','C1','work'])counts[level]=all.filter(w=>w.level===level).length;
  let filter='all',page=0;
  const model=()=>{
    const query=$('#hp-ar-dict-query',m)?.value||'';
    const matches=hpArDictOrder(hpArXSearch(all,query,filter),query,hpArDictSort),pages=Math.max(1,Math.ceil(matches.length/24));
    page=Math.max(0,Math.min(page,pages-1));
    return {words:matches.slice(page*24,page*24+24),filter,counts,total:matches.length,page,pages,sort:hpArDictSort};
  };
  hpArXView(m,'dictionary',model());
  const draw=()=>{
    const results=$('#hp-ar-dict-results',m);
    results.innerHTML=window.hpArTabView('dictionaryResults',model());
    hpArXBind(results);
    $$('[data-ar-dict-page]',results).forEach(button=>button.onclick=()=>{
      page=Number(button.dataset.arDictPage);draw();results.scrollIntoView({block:'start',behavior:'auto'});
      results.setAttribute('tabindex','-1');results.focus({preventScroll:true});
    });
    $$('[data-arx-filter]',m).forEach(b=>{b.classList.toggle('on',b.dataset.arxFilter===filter);b.setAttribute('aria-pressed',String(b.dataset.arxFilter===filter));});
  };
  $('#hp-ar-dict-query',m).oninput=()=>{page=0;draw();};
  $$('[data-arx-filter]',m).forEach(b=>b.onclick=()=>{filter=b.dataset.arxFilter;page=0;draw();});
  $$('[data-ar-dict-sort]',m).forEach(b=>b.onclick=()=>{
    hpArDictSort=b.dataset.arDictSort;page=0;
    $$('[data-ar-dict-sort]',m).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();
  });
  // Install the first page's controls through the same binding path.
  draw();
};
SCREENS.arculture=m=>hpArXView(m,'culture',{chapters:hpArXChapters()});
SCREENS.archapter=(m,arg)=>{
  const c=hpArXChapters().find(c=>c.k===arg?.id);
  if (!c) return hpArMissing(m);
  // Planned titles in the mockup are not products for sale. Only real cards
  // are exposed; no subscription button promises an unwritten article.
  const chapter={...c,groups:c.sub6||[]},cards=hpArXChapterCards(c);
  hpArXView(m,'chapter',{chapter,cards,stats:{total:cards.length,
    completed:cards.filter(x=>x.done).length,words:cards.reduce((n,x)=>n+(x.words?.length||0),0),
    quizzes:cards.filter(x=>x.q).length}});
};
SCREENS.arcard=(m,arg)=>{
  const card=hpArExtraData().cards[arg?.id]; if (!card) return hpArMissing(m);
  const chapter=hpArXChapters().find(c=>hpArXChapterCards(c).some(item=>item.id===arg.id));
  hpArXView(m,'card',{id:arg.id,card,backChapter:card.expansion?chapter?.k:undefined,done:hpArIsDone(hpArProgress().quests['extra:culture:'+arg.id])});
  if(arg?.from==='ardictionary'){
    const back=$('[data-arx-route="arculture"],[data-arx-route="archapter"]',m);if(back)back.onclick=()=>go('ardictionary');
  }
};
SCREENS.arproverbs=m=>hpArXView(m,'proverbs',{proverbs:hpArExtraData().proverbs});
SCREENS.arkitchen=m=>hpArXView(m,'kitchen',{recipe:{...hpArExtraData().recipe,more:[]}});
SCREENS.arrecipe=m=>{
  hpArXView(m,'recipe',{recipe:hpArExtraData().recipe});
  hpArXRecipeTimers(m);
};
var hpArXHijriFormatter;
function hpArXHijri(date) {
  try {
    const f=hpArXHijriFormatter||(hpArXHijriFormatter=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{year:'numeric',month:'numeric',day:'numeric'}));
    if (f.resolvedOptions().calendar!=='islamic-umalqura') return null;
    const parts=f.formatToParts(date),n=t=>Number(parts.find(p=>p.type===t)?.value);
    return {year:n('year'),month:n('month'),day:n('day')};
  } catch { return null; }
}
function hpArXCalendar(now=new Date()) {
  // Search in UTC noon to avoid DST and midnight date-boundary errors.
  const date=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate(),12)), h=hpArXHijri(date);
  const occasions=hpArExtraData().occasions.map(([id,zh,ar,when,noteZh])=>{
    let daysUntil=null,dateLabel='';
    if (when.gm) {
      let d=new Date(Date.UTC(date.getUTCFullYear(),when.gm-1,when.gd,12));
      if (d<date) d=new Date(Date.UTC(date.getUTCFullYear()+1,when.gm-1,when.gd,12));
      daysUntil=Math.round((d-date)/86400000); dateLabel=d.toISOString().slice(0,10);
    } else if(h) for(let i=0;i<390;i++){
      const d=new Date(date.getTime()+i*86400000),parts=hpArXHijri(d);
      if(parts?.month===when.hm&&parts.day===when.hd){daysUntil=i;dateLabel=d.toISOString().slice(0,10);break;}
    }
    if (!dateLabel) dateLabel=hpArXText('تاريخ هجري · '+when.hm+'/'+when.hd,'Hijri date · '+when.hm+'/'+when.hd,'伊斯兰历 · '+when.hm+'/'+when.hd);
    return {id,zh,ar,noteZh,dateLabel,daysUntil};
  }).sort((a,b)=>(a.daysUntil??Infinity)-(b.daysUntil??Infinity));
  return {occasions,todayGregorian:date.toISOString().slice(0,10),
    todayHijri:h?h.year+'/'+h.month+'/'+h.day:null};
}
SCREENS.arcalendar=m=>hpArXView(m,'calendar',hpArXCalendar());
function hpArXGames() {
  const t=(ar,en,zh)=>({ar,en,zh});
  return [
    {key:'mancala',title:t('المنقلة','Mancala','曼卡拉播棋'),desc:t('انثر البذور واجمعها · قواعد كالا مبسطة','Sow and collect seeds · simplified Kalah','播种、收获 · 简化规则'),icon:'mancala'},
    {key:'siga',title:t('السيجة','Siga','西加石子棋'),desc:t('ضع الحجارة ثم حاصر خصمك','Place stones, then capture by sandwiching','布子、移动、夹吃对手'),icon:'siga'},
    {key:'riddles',title:t('حزازير','Arabic riddles','阿拉伯谜语'),desc:t('اقرأ اللغز واختر الجواب','Read the riddle and choose its answer','读谜面，选答案'),icon:'riddles'},
    {key:'proverb',title:t('أكمل المثل','Complete the proverb','补全谚语'),desc:t('اختر النصف الصحيح','Find the correct second half','找出谚语的后半句'),icon:'proverbs'},
    {key:'root',title:t('ابن الكلمة','Root builder','词根造词'),desc:t('جذر ووزن يصنعان كلمة','Combine a root and a pattern','一个词根，不同词形'),icon:'classics'},
    {key:'camel',title:t('سباق الهجن','Camel race','骆驼赛跑'),desc:t('تقدّم بإجابات المفردات الصحيحة','Move forward with correct vocabulary answers','答对词汇，让骆驼前进'),icon:'camel'}
  ].map((g,i)=>({...g,requiresPro:i>1,locked:i>1&&!hpArContentAccess()}));
}
SCREENS.argames=m=>hpArXView(m,'games',{games:hpArXGames()});
SCREENS.argame=(m,arg)=>{
  const game=hpArXGames().find(g=>g.key===arg?.id);
  if(!game)return hpArMissing(m);
  if(game.locked){hpArXView(m,'games',{games:hpArXGames()});return hpCoursePro(m);}
  hpArXStartGame(m,game);
};
function hpArXBind(m) {
  hpArAudioBind(m);
  $$('[data-arx-route]',m).forEach(b=>b.onclick=()=>{
    const id=b.dataset.arxId,name=b.dataset.arxRoute;
    if(name==='arword'&&id?.startsWith('uploaded-')){const split=id.lastIndexOf('-');return go('arrefword',{id:id.slice(9,split)+':'+id.slice(split+1)});}
    if(name==='arword'&&id?.startsWith('ar-s-'))return go('arterm',{id,from:'ardictionary'});
    if(name==='arword'&&id?.startsWith('culture-'))return go('arcard',{id:id.slice(8,id.lastIndexOf('-')),from:'ardictionary'});
    if(name==='argame'&&hpArXGames().find(g=>g.key===id)?.locked)return hpCoursePro(b);
    go(name,{id,from:b.dataset.arxFrom,...(name==='argame'?{immersive:true}:{})});
  });
  $$('[data-arx-action]',m).forEach(b=>b.onclick=async()=>{
    const a=b.dataset.arxAction,id=b.dataset.arxId;
    if(a==='pro')return hpCoursePro(b);
    if(a==='photo-source'||a==='photo-license'){
      const photo=hpArExtraData().photos?.[id];
      const url=a==='photo-source'?photo?.source:photo?.licenseUrl;
      if(typeof url==='string'&&/^https:\/\/(?:commons\.wikimedia\.org|creativecommons\.org)\//.test(url))return openUrl(url);
      return toast(hpArXText('رابط الصورة غير متاح','Photo credit link unavailable','图片署名链接不可用'));
    }
    if(a==='source'){
      const src=hpArExtraData().cards[id]?.src;
      try { if(new URL(src).protocol==='https:')return openUrl(src); } catch {}
      return toast(hpArXText('رابط المصدر غير متاح','Source link unavailable','来源链接不可用'));
    }
    if(a==='culture-quiz'){
      if(b.dataset.arxCorrect!=='1'){b.classList.add('no');b.setAttribute('aria-pressed','true');SFX.bad();return;}
      return hpArXFinish(m,'culture:'+id,1,hpArXText('إجابة صحيحة','Correct answer','回答正确'));
    }
    if(a==='story')return hpArXStory(id);
    if(a==='timeline')return hpArXTimeline();
  });
}
function hpArXStory(id) {
  const c=hpArExtraData().cards[id]; if(!c?.story?.length)return;
  let i=0;
  const draw=()=>sheet(`<h2>${esc(c.zh)}</h2><p>${i+1} / ${c.story.length}</p><p dir="rtl" lang="ar" class="hp-ar-learning">${esc(c.story[i][1])}</p><p lang="zh-Hans">${esc(c.story[i][0])}</p><button class="btn block" id="arx-story-audio">${tx('استمع','Listen','朗读')}</button><button class="btn block" id="arx-story-next">${i+1<c.story.length?tx('التالي','Next','下一页'):tx('إغلاق','Close','关闭')}</button>`,panel=>{
    $('#arx-story-audio',panel).onclick=()=>hpArSpeak(c.story[i][1],.8,panel);
    $('#arx-story-next',panel).onclick=()=>{stopVoice();closeSheet();if(++i<c.story.length)draw();};
  });
  draw();
}
function hpArXTimeline() {
  sheet(`<h2>${tx('خط زمني','Timeline','时间线')}</h2><ol>${hpArExtraData().timeline.map(r=>`<li><b>${esc(r[1])}</b> · ${esc(r[2])}</li>`).join('')}</ol><button class="btn block" id="arx-timeline-close">${t('close')}</button>`,p=>{$('#arx-timeline-close',p).onclick=closeSheet;});
}
function hpArXRecipeTimers(m) {
  const buttons=$$('[data-arx-action="timer"]',m);
  const draw=()=>buttons.forEach((b,i)=>{
    const end=hpArProgress().quests['recipe-timers']?.deadlines?.[i];
    if(!b.dataset.original)b.dataset.original=b.textContent;
    if(end){
      const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
      b.textContent=seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' · '+tx('إلغاء','Cancel','取消'):tx('اكتمل · أعد التشغيل','Done · restart','完成 · 重新计时');
      b.setAttribute('aria-label',b.textContent);
    }else b.textContent=b.dataset.original;
  });
  buttons.forEach((b,i)=>b.onclick=async()=>{
    const epoch=hpArEpoch,draft=hpArDraft(),q=draft.courseProgress.ar.quests;
    const deadlines={...q['recipe-timers']?.deadlines};
    if(deadlines[i]>Date.now())delete deadlines[i];
    else deadlines[i]=Date.now()+Number(b.dataset.arxSeconds)*1000;
    q['recipe-timers']={deadlines};
    b.disabled=true;
    const ok=await hpReplaceProgress(draft,{element:b});b.disabled=false;
    if(ok&&epoch===hpArEpoch)draw();
  });
  draw();clearInterval(hpArXTimerInterval);
  const tick=setInterval(()=>{if(!m.isConnected)return clearInterval(tick);draw();},1000);
  hpArXTimerInterval=tick;
}
