/* Pure, additive catalogue assembly. Old article IDs and indexed glossary
   entries remain stable, so acknowledged completions and saved words survive. */
function hpArCompleteCultureLibrary(base, library) {
  const fail = message => { throw new Error('Arabic culture library: ' + message); };
  const text = s => typeof s === 'string' && s.trim().length > 0;
  if (library?.schemaVersion !== 1 || library.languageReview !== 'pending') fail('invalid manifest');
  const out=JSON.parse(JSON.stringify(base)),sets=library.sets;
  const legacyEnglish={
    zarqa:['see','tree','far'],hatim:['generous','guest','live'],
    diriyah:['state','foundation','celebrate'],coffee:['coffee','small coffee cup','cardamom'],
    riyadh:['capital','city','large'],hegra:['ancient','rock','tomb'],kalila:['turtle','duck','fall']
  };
  for(const [id,c] of Object.entries(library.cards)){
    if(!/^[a-z][a-z0-9-]*$/.test(id))fail('invalid ID '+id);
    for(const f of ['ar','en','zh','read','readEn','readzh','body','bodyAr','bodyEn','src'])if(!text(c[f]))fail(id+'.'+f);
    if(!/^https:\/\//.test(c.src))fail('unsafe source '+id);
    for(const f of ['q','qEn','qAr'])if(c[f]?.length!==4||c[f].some(x=>!text(x))||new Set(c[f].slice(1)).size!==3)fail('invalid quiz '+id);
    if(!c.words?.length||c.words.some(w=>w.length!==3||w.some(x=>!text(x))))fail('incomplete glossary '+id);
    if(c.photo&&!out.photos[c.photo])fail('unknown photo '+id);
    if(!c.photo&&!c.artOnly)fail('missing illustration decision '+id);
    const old=out.cards[id];
    if(old&&!legacyEnglish[id])fail('unapproved article replacement '+id);
    const card=JSON.parse(JSON.stringify(c));
    if(old){
      const original=old.words.map((w,i)=>[w[0],w[1],w[2]||legacyEnglish[id][i]]);
      card.words=[...original,...card.words.filter(w=>!original.some(v=>v[0]===w[0]))];
    }
    if(card.recipeData){
      const r=card.recipeData;
      if(r.servings!==4||r.ingredients.length<3||r.steps.length<4)fail('incomplete recipe '+id);
      for(const v of [...r.ingredients,...r.steps,r.safety])for(const lang of ['ar','en','zh'])if(!text(v[lang]))fail('recipe translation '+id);
    }
    out.cards[id]=card;
  }
  const groups=[
    ['待客之道','الضيافة',['coffee','culture-date-palm','majlis','incense','greetings','dallah'],[],'Hospitality'],
    ['十三个地区','المناطق',sets.regions,[],'Thirteen provinces'],
    ['世界遗产','التراث العالمي',sets.heritage,[],'World Heritage'],
    ['服饰与手工','اللباس والحرف',['thobe','bisht','abaya','culture-sadu-patterns','qatt','khus'],[],'Dress and crafts'],
    ['艺术与传统','الفنون والتقاليد',['ardah','mizmar','nabati','calligraphy','falconry','camels','arabian-horse'],[],'Arts and traditions'],
    ['日常生活','الحياة اليومية',['right-hand','majlis-manners','saudi-dialects','weekend','shared-meals','visitor-dress'],[],'Everyday life'],
    ['延伸阅读','قراءات إضافية',['culture-coffee-etiquette'],[],'Further reading']
  ];
  const chapterIds={
    legends:sets.legends,people:[...sets.people,'zarqa'],
    history:[...sets.history,'culture-earthen-homes'],saudi:[...new Set(groups.flatMap(g=>g[2]))],
    classics:sets.classics,proverbs:sets.proverbs,kitchen:sets.food,calendar:sets.occasions
  };
  for(const c of out.chapters){
    c.cards=(chapterIds[c.k]||c.cards).slice();c.more=[];c.libraryComplete=true;
    if(c.k==='saudi')c.sub6=groups;
    if(!c.cards.length||new Set(c.cards).size!==c.cards.length)fail('invalid chapter '+c.k);
    for(const id of c.cards)if(!out.cards[id])fail('missing reading '+id);
  }
  const reachable=new Set(out.chapters.flatMap(c=>c.cards));
  if(Object.keys(out.cards).some(id=>!reachable.has(id)))fail('unreachable article');
  // Keep the original six quick-list rows verbatim, append the other 54.
  out.proverbs=[...out.proverbs,...library.proverbs.slice(6)];
  out.recipe.sub='常见的沙特鸡肉米饭，家常做法各异';
  out.recipe.more=[];
  out.occasions=out.occasions.map(row=>{
    const copy=row.slice(),card=out.cards['occasion-'+row[0]];
    copy[4]=card.readzh;return copy;
  });
  const periods=[
    ['عصور ما قبل التاريخ وأزمنة لاحقة','Prehistory and later periods','史前及以后多个时期'],
    ['اتصالات قديمة في الخليج','Ancient Gulf connections','古代海湾联系'],
    ['شبكات التجارة القديمة','Ancient trading networks','古代商路网络'],
    ['ممالك قديمة في العلا','Ancient AlUla kingdoms','欧拉的古代王国'],
    ['العصر النبطي','Nabataean period','纳巴泰时期'],
    ['فترات قديمة متعددة','Multiple ancient periods','多个古代时期'],
    ['ما قبل الإسلام','Before Islam','伊斯兰教以前'],
    ['القرن السابع؛ الهجرة 622','Seventh century; Hijra 622','七世纪；622年迁徙'],
    ['انتقال تدريجي عبر آسيا','Gradual transmission across Asia','经亚洲逐渐传播'],
    ['العصر العباسي','Abbasid period','阿拔斯时期'],
    ['فترات متعددة من الاتصال البحري','Successive periods of maritime contact','不同时期的海上交流'],
    ['1727','1727','1727年'],['1824','1824','1824年'],['1932','1932','1932年'],['1938','1938','1938年']
  ];
  out.timeline=out.timeline.map((row,i)=>[row[0],row[1],row[2],sets.history[i],periods[i]]);
  // Source sort keys are retained, but avoid presenting debated exact dates as facts.
  const captions={0:'史前至多个时期',1:'古代多个时期',2:'古代商路网络',6:'伊斯兰教以前',8:'逐步传播，非单一事件',9:'阿拔斯时期',10:'多个时期的海上联系'};
  for(const [i,label] of Object.entries(captions))out.timeline[i][1]=label;
  out.enrichment={...out.enrichment,readings:Object.keys(out.cards).length};
  out.library={complete:true,readings:Object.keys(out.cards).length,chapters:out.chapters.length,languageReview:'pending'};
  return out;
}
if(typeof module!=='undefined'&&module.exports)module.exports={hpArCompleteCultureLibrary};
