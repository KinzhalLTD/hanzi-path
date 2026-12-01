// Complete culture library: chapter navigation, search, groups, pagination.
// Loaded after arabic-tabs-runtime.js. Uses existing routes only.
var hpArCLIndexCache=null;
const HP_AR_CL_PAGE=8;
const HP_AR_CL_TITLES={
  legends:{ar:'أساطير وحكايات',en:'Legends and folk tales',zh:'传说与民间故事',dAr:'حكايات شعبية عربية معروفة بمصادرها.',dEn:'Well-known Arab folk tales, each with its source.',dZh:'有出处的阿拉伯民间故事。'},
  people:{ar:'أعلام وشخصيات',en:'Notable people',zh:'人物',dAr:'شخصيات بين التاريخ والأدب والحكاية.',dEn:'Figures from history, literature and storytelling.',dZh:'历史、文学与民间叙事中的人物。'},
  history:{ar:'التاريخ',en:'History',zh:'历史',dAr:'محطات من تاريخ العالم العربي.',dEn:'Milestones in the history of the Arab world.',dZh:'阿拉伯世界历史要点。'},
  saudi:{ar:'الثقافة السعودية',en:'Saudi culture',zh:'沙特文化',dAr:'التراث والحياة اليومية في المملكة.',dEn:'Heritage and daily life in the Kingdom.',dZh:'沙特的传统与日常生活。'},
  classics:{ar:'روائع الأدب',en:'Classical literature',zh:'文学经典',dAr:'قراءات تعريفية أصلية بالكتب والشعر الكلاسيكي.',dEn:'Original introductions to classical books and poetry.',dZh:'古典书籍与诗歌的原创简化导读。'},
  wisdom:{ar:'قصص الحكمة',en:'Wisdom stories',zh:'智慧故事',dAr:'قصص تعليمية خيالية أصلية.',dEn:'Original fictional teaching stories.',dZh:'原创虚构的教学故事。'},
  proverbs:{ar:'الأمثال',en:'Proverbs',zh:'谚语',dAr:'أمثال عربية مع معانيها ومقابلها الصيني.',dEn:'Arabic proverbs with meanings and Chinese parallels.',dZh:'阿拉伯谚语、含义与对应的中文说法。'},
  kitchen:{ar:'المطبخ السعودي',en:'Saudi kitchen',zh:'沙特厨房',dAr:'وصفات حلال بخطوات ومكونات كاملة.',dEn:'Halal recipes with full ingredients and steps.',dZh:'清真菜谱，含完整材料与步骤。'},
  calendar:{ar:'المناسبات',en:'Occasions',zh:'节日与日历',dAr:'مناسبات التقويم الهجري والوطني.',dEn:'Hijri and national occasions.',dZh:'伊斯兰历与国家节日。'}
};
function hpArCLTitle(c){
  const k=HP_AR_CL_TITLES[c.k]||{},t=c.titles||{};
  return {ar:t.ar||c.ar||k.ar||'',en:t.en||c.en||k.en||'',zh:t.zh||c.zh||k.zh||'',
    descAr:c.descAr||c.subAr||k.dAr||'',descEn:c.descEn||c.subEn||k.dEn||'',descZh:c.sub||c.descZh||k.dZh||''};
}
function hpArCLDone(id){return hpArIsDone(hpArProgress().quests['extra:culture:'+id]);}
function hpArCLIndex(){
  const d=hpArExtraData();
  if(hpArCLIndexCache&&hpArCLIndexCache.d===d)return hpArCLIndexCache;
  const map={},order=[];
  hpArXChapters().forEach(c=>{
    const ids=c.cards||(c.sub6||[]).flatMap(g=>g[2]);
    ids.forEach(id=>{
      const k=d.cards[id];if(!k||map[id])return;
      const sec=(k.sections||[]).map(s=>[s.title?.ar,s.title?.en,s.title?.zh,s.text?.ar,s.text?.en,s.text?.zh].join(' ')).join(' ');
      map[id]={chapter:c.k,text:hpArXPlain([k.ar,k.en,k.zh,k.tag,k.body,k.bodyEn,k.bodyAr,k.read,k.readEn,k.readzh,
        (k.words||[]).map(w=>w.join(' ')).join(' '),sec].join(' '))};
      order.push(id);
    });
  });
  return hpArCLIndexCache={d,map,order};
}
function hpArCLItem(id){
  const k=hpArExtraData().cards[id];
  return k?{id,card:k,done:hpArCLDone(id),chapter:hpArCLIndex().map[id]?.chapter}:null;
}
function hpArCLFilter(ids,query){
  const q=hpArXPlain(query||''),idx=hpArCLIndex().map;
  if(!q)return ids;
  const terms=q.split(/\s+/).filter(Boolean);
  return ids.filter(id=>{const s=idx[id]?.text||'';return terms.every(t=>s.includes(t));});
}
function hpArCLPage(ids,page){
  const pages=Math.max(1,Math.ceil(ids.length/HP_AR_CL_PAGE)),p=Math.min(Math.max(0,page|0),pages-1);
  return {items:ids.slice(p*HP_AR_CL_PAGE,(p+1)*HP_AR_CL_PAGE).map(hpArCLItem).filter(Boolean),page:p,pages,total:ids.length};
}
function hpArCLChapterModels(){
  return hpArXChapters().map(c=>{
    const ids=c.libraryComplete?(c.cards||(c.sub6||[]).flatMap(g=>g[2])).filter(id=>hpArExtraData().cards[id]):[];
    return {...c,title:hpArCLTitle(c),complete:!!c.libraryComplete,
      total:c.libraryComplete?ids.length:c.count,done:ids.filter(hpArCLDone).length};
  });
}
// Results list re-rendering keeps the search input focused.
function hpArCLWire(m,state,idsFor){
  const draw=()=>{
    const box=$('#hp-cl-results',m);if(!box)return;
    box.innerHTML=window.hpArTabView('libraryResults',{...hpArCLPage(idsFor(),state.page),query:state.query,scope:state.scope,show:state.show});
    hpArXBind(box);
    $$('[data-arx-route="arcard"]',box).forEach(b=>b.onclick=()=>go('arcard',{id:b.dataset.arxId,chapter:state.scope==='all'?hpArCLIndex().map[b.dataset.arxId]?.chapter:state.scope}));
    $$('[data-cl-page]',box).forEach(b=>b.onclick=()=>{state.page=Number(b.dataset.clPage);draw();$('#hp-cl-results',m)?.scrollIntoView({block:'start'});});
  };
  const input=$('#hp-cl-query',m);
  if(input)input.oninput=()=>{state.query=input.value;state.page=0;draw();};
  $$('[data-cl-group]',m).forEach(b=>b.onclick=()=>{
    state.group=b.dataset.clGroup;state.page=0;
    $$('[data-cl-group]',m).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    draw();
  });
  m.hpArCLDraw=draw;
  draw();
}
function hpArCLRedraw(m){if(typeof m.hpArCLDraw==='function')m.hpArCLDraw();}
const hpArCLOld={arculture:SCREENS.arculture,archapter:SCREENS.archapter,arcard:SCREENS.arcard,
  arproverbs:SCREENS.arproverbs,arkitchen:SCREENS.arkitchen,arcalendar:SCREENS.arcalendar};
SCREENS.arculture=m=>{
  const chapters=hpArCLChapterModels(),all=hpArCLIndex().order;
  const done=all.filter(hpArCLDone).length;
  hpArXView(m,'library',{chapters,total:all.length,done});
  const state={query:'',page:0,scope:'all'};
  const input=$('#hp-cl-query',m),wrap=$('#hp-cl-search-wrap',m);
  hpArCLWire(m,state,()=>state.query.trim()?hpArCLFilter(all,state.query):[]);
  if(input)input.addEventListener('input',()=>{if(wrap)wrap.classList.toggle('is-on',!!input.value.trim());});
};
function hpArCLOpenChapter(m,key){
  const c=hpArCLChapterModels().find(x=>x.k===key);
  if(!c)return hpArMissing(m);
  if(!c.complete)return hpArCLOld.archapter(m,{id:key});
  const groups=(c.sub6||[]).map((g,i)=>({key:String(i),zh:g[0],ar:g[1],en:g[4]||g.en||'',
    ids:(g[2]||[]).filter(id=>hpArExtraData().cards[id])})).filter(g=>g.ids.length);
  const ids=c.cards?c.cards.filter(id=>hpArExtraData().cards[id]):groups.flatMap(g=>g.ids);
  const words=new Set(ids.flatMap(id=>(hpArExtraData().cards[id].words||[]).map(w=>hpArXPlain(w[0])))).size;
  hpArXView(m,'libraryChapter',{chapter:c,groups,stats:{total:ids.length,done:c.done,words,
    quizzes:ids.filter(id=>(hpArExtraData().cards[id].q||[]).length>=3).length},
    hasRecipe:key==='kitchen'&&!!hpArExtraData().recipe?.zh,hasDates:key==='calendar',hasList:key==='proverbs'});
  const state={query:'',page:0,group:'all',scope:key,show:'all'};
  // Reading status narrows the list without changing the chapter's order.
  const byStatus=list=>state.show==='all'?list:list.filter(id=>hpArCLDone(id)===(state.show==='done'));
  $$('[data-cl-show]',m).forEach(b=>b.onclick=()=>{
    state.show=b.dataset.clShow;state.page=0;
    $$('[data-cl-show]',m).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    hpArCLRedraw(m);
  });
  hpArCLWire(m,state,()=>byStatus(hpArCLFilter(state.group==='all'?ids:(groups.find(g=>g.key===state.group)?.ids||[]),state.query)));
}
SCREENS.archapter=(m,arg)=>hpArCLOpenChapter(m,arg?.id);
const hpArCLComplete=k=>!!hpArXChapters().find(c=>c.k===k)?.libraryComplete;
SCREENS.arproverbs=(m,arg)=>arg?.id==='list'&&hpArCLComplete('proverbs')?
  hpArXView(m,'libraryProverbs',{items:hpArExtraData().proverbs.map((p,i)=>({id:'proverb-'+String(i+1).padStart(2,'0'),p,card:hpArExtraData().cards['proverb-'+String(i+1).padStart(2,'0')]}))}):
  hpArCLComplete('proverbs')?hpArCLOpenChapter(m,'proverbs'):hpArCLOld.arproverbs(m,arg);
SCREENS.arkitchen=(m,arg)=>hpArCLComplete('kitchen')?hpArCLOpenChapter(m,'kitchen'):hpArCLOld.arkitchen(m,arg);
SCREENS.arcalendar=(m,arg)=>arg?.id==='dates'&&hpArCLComplete('calendar')?
  hpArXView(m,'libraryDates',{...hpArXCalendar(),cards:hpArExtraData().cards}):
  hpArCLComplete('calendar')?hpArCLOpenChapter(m,'calendar'):hpArCLOld.arcalendar(m,arg);
SCREENS.arcard=(m,arg)=>{
  const card=hpArExtraData().cards[arg?.id];
  if(!card||!card.expansion)return hpArCLOld.arcard(m,arg);
  const chapter=hpArXChapters().some(c=>c.k===arg.chapter&&c.cards.includes(arg.id))?arg.chapter:hpArCLIndex().map[arg.id]?.chapter;
  hpArXView(m,'card',{id:arg.id,card,backChapter:chapter,done:hpArCLDone(arg.id)});
  if(arg?.from==='ardictionary'){
    const back=$('[data-arx-route="arculture"],[data-arx-route="archapter"]',m);if(back)back.onclick=()=>go('ardictionary');
  }
};
// Every timeline stop opens its completed reading; no title-only dead ends.
hpArXTimeline=()=>{
  const d=hpArExtraData();
  sheet('<h2>'+esc(tx('الخط الزمني','Timeline','时间线'))+'</h2><p>'+esc(tx('الفترات القديمة تقريبية؛ افتح القراءة للتفاصيل.','Early periods are approximate. Open a reading for context.','早期年代为近似值，点击阅读了解背景。'))+'</p><ol>'+d.timeline.map(r=>{
    const c=d.cards[r[3]];
    return '<li><p>'+esc(tx(r[4][0],r[4][1],r[4][2]))+'</p><button class="btn block" data-cl-time="'+esc(r[3])+'">'+esc(tx(c.ar,c.en,c.zh))+'</button></li>';
  }).join('')+'</ol><button class="btn block" id="arx-timeline-close">'+t('close')+'</button>',p=>{
    $('#arx-timeline-close',p).onclick=closeSheet;
    $$('[data-cl-time]',p).forEach(b=>b.onclick=()=>{closeSheet();go('arcard',{id:b.dataset.clTime,chapter:'history'});});
  });
};
