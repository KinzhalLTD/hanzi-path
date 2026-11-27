/* ===== Flex: the controls and details around the core flows =====
   Global search, saved items, quiz tools (50/50, skip, leave, options menu, answer review), free practice,
   dictionary filters, level details, word details, statistics, extra settings, data export/import, help & FAQ.
   State: S.bm {g,c,k} (grammar / culture / conversation bookmarks; words stay in S.book), S.dx {date:xp},
          S.tm {date:seconds}, S.hist [{t,e,k,p}], S.acc {n,r,k:{kind:{n,r}}}, S.sq [recent searches],
          S.rn (review size), S.hidePy, S.autoSay, S.haptics, S.bestStreak. */
const FX=()=>isAr();
const fxYmd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const chips=(id,opts,cur)=>`<div class="chipsrow" id="${id}">${opts.map(([v,l])=>`<button class="chip fchip" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join('')}</div>`;
const chipsBind=(root,id,fn)=>$$(`#${id} .fchip`,root).forEach(b=>b.onclick=()=>{ $$(`#${id} .fchip`,root).forEach(x=>x.setAttribute('aria-pressed',x===b)); SFX.tap(); fn(b.dataset.v); });
const fxDate=ts=>{ const d=new Date(ts), n=Math.round((new Date(today())-new Date(fxYmd(d)))/864e5); return n<=0?(FX()?'اليوم':'Today'):n===1?(FX()?'أمس':'Yesterday'):n<7?(FX()?`قبل ${n} أيام`:`${n} days ago`):d.toLocaleDateString(FX()?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{day:'numeric',month:'short'}); };
const fxDay=ts=>new Date(ts).toLocaleDateString(FX()?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{day:'numeric',month:'short'});
function copyText(s){ const ok=()=>toast(FX()?'نُسخ ✓':'Copied ✓'); try{ navigator.clipboard.writeText(s).then(ok,()=>toast(s)); }catch(e){ toast(s); } }
const fxNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ');
const bkArrow=()=>isAr()?'›':'‹', fwArrow=()=>isAr()?'‹':'›';
/* back to the previous screen when there is one (restores its scroll), else to a fallback */
function fxBack(fallback){ const st=NAV.stack; if(st.length>1){ try{ const [n,a]=JSON.parse(st[st.length-2].k); return go(n,a===null?undefined:a); }catch(e){} } go(fallback||'home'); }
const fxHead=(title,han)=>`<div class="row"><button class="icon-btn" id="bk" aria-label="${t('back')}">${bkArrow()}</button><h1 class="grow">${title}</h1>${han?`<span class="brush" style="font-size:32px;color:var(--gold)">${han}</span>`:''}</div>`;
const fxDoors=list=>`<div class="grid4 fxq">${list.map(([r,ic,l,n])=>`<button class="fxdoor" data-fx="${r}"><span class="fxi" aria-hidden="true">${ic}</span><span>${l}</span>${n?`<em class="num">${n}</em>`:''}</button>`).join('')}</div>`;
function fxDoorsBind(m){ $$('[data-fx]',m).forEach(b=>b.onclick=()=>{ SFX.tap(); b.dataset.fx==='practice'?practiceSetup({from:route.name}):go(b.dataset.fx); }); }

/* ---------- bookmarks (grammar points, culture chapters, conversations); words use the wordbook S.book ---------- */
const bmOf=()=>{ S.bm=S.bm||{}; ['g','c','k'].forEach(k=>S.bm[k]=S.bm[k]||{}); return S.bm; };
const bmHas=(kind,id)=>kind==='w'?inBook(id):!!bmOf()[kind][id];
function bmToggle(kind,id){ if(kind==='w'){ toggleBook(+id); return inBook(+id); } const b=bmOf()[kind]; if(b[id]) delete b[id]; else b[id]=Date.now(); save(); return !!b[id]; }
const bmBtn=(kind,id,cls='')=>`<button class="icon-btn bmb ${cls}" data-bm="${kind}:${esc(id)}" aria-pressed="${bmHas(kind,id)}" aria-label="${FX()?(kind==='w'?'حفظ في دفتر الكلمات':'حفظ في المحفوظات'):(kind==='w'?'Save to wordbook':'Save to bookmarks')}">${bmHas(kind,id)?'★':'☆'}</button>`;
function bmBind(root){ $$('[data-bm]',root).forEach(b=>b.onclick=e=>{ e.stopPropagation(); const j=b.dataset.bm.indexOf(':'), k=b.dataset.bm.slice(0,j), id=b.dataset.bm.slice(j+1); const on=bmToggle(k,id);
  $$(`[data-bm="${b.dataset.bm}"]`).forEach(x=>{ x.textContent=on?'★':'☆'; x.setAttribute('aria-pressed',on); }); toast(on?(FX()?'★ حُفظ':'★ Saved'):(FX()?'أُزيل من المحفوظات':'Removed from saved')); }); }
const bmCount=()=>Object.keys(S.book||{}).length+Object.values(bmOf()).reduce((n,o)=>n+Object.keys(o).length,0);

/* ---------- quiz: header buttons, tools row, options menu, leave, answer review ---------- */
const QK={mean:['المعنى','Meaning'],han:['اختيار الحرف','Pick the character'],listen:['الاستماع','Listening'],tone:['النغمة','Tone'],gap:['أكمل الفراغ','Fill the gap'],slisten:['استماع لجملة','Sentence listening'],pinyin:['كتابة البينيين','Type the pinyin'],build:['ركّب الجملة','Build the sentence'],tonepair:['زوج النغمات','Tone pair'],write:['الكتابة','Writing'],pairs:['المطابقة','Matching']};
const qkName=k=>(QK[k]||[k,k])[FX()?0:1];
const quizHeadBtns=w=>`${w&&w.id?bmBtn('w',w.id,'qhb'):''}<button class="icon-btn qhb" id="qm" aria-label="${FX()?'خيارات التمرين':'Exercise options'}">⋯</button>`;
const hintable=q=>q&&['mean','han','listen','tone','gap'].includes(q.k)&&q.opts&&q.opts.length>=4;
function quizHint(m,q,w,locked){ if(locked()||q._h) return false; if(!spend(5)) return false; q._h=1; SFX.tap();
  const rj=q.opts.findIndex(x=>q.k==='tone'?x===w.p:x.id===w.id);
  shuffle(q.opts.map((x,j)=>j).filter(j=>j!==rj&&!$(`.opt[data-j="${j}"]`,m).classList.contains('sel'))).slice(0,2).forEach(j=>{ const b=$(`.opt[data-j="${j}"]`,m); b.disabled=true; b.classList.add('dim'); });
  $$('#h5',m).forEach(b=>b.disabled=true); return true; }
function quizToolsBind(m,o){ bmBind(m); const ar=FX(), q=o.q, hint=hintable(q)&&!o.gate, ck=$('#ck',m);
  if(ck&&q&&(hint||o.skip)&&!$('.qtools',m)) ck.insertAdjacentHTML('beforebegin',`<div class="qtools">${hint?`<button class="chip fchip" id="h5"${q._h?' disabled':''} aria-label="${ar?'احذف خيارين خاطئين':'Remove two wrong options'}">💡 50/50${S.pro?'':` · <span class="num">5</span> ${coinHTML}`}</button>`:''}<span class="grow"></span>${o.skip?`<button class="chip fchip" id="sk">${ar?'تخطَّ الآن':'Skip for now'}</button>`:''}</div>`);
  const h=$('#h5',m), sk=$('#sk',m); if(h) h.onclick=()=>quizHint(m,q,o.w,o.locked); if(sk) sk.onclick=()=>o.skip();
  const qm=$('#qm',m); if(qm) qm.onclick=()=>{ SFX.tap(); quizMenu(m,o); }; }
function quizMenu(m,o){ const ar=FX(), q=o.q, w=o.w, seg=(id,opts,cur)=>`<div class="seg" id="${id}">${opts.map(([v,l])=>`<button data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;
  const rid=w&&w.id?'w'+w.id+':'+(q?q.k:'intro'):'';
  sheet(`<h2>${ar?'خيارات التمرين':'Exercise options'}</h2>${q?`<div class="sub">${ar?'نوع التمرين':'Exercise type'}: ${qkName(q.k)}</div>`:''}
    <div><div class="sub">🗣️ ${t('vSpeed')}</div>${seg('qmv',[['xslow',t('vXSlow')],['slow',t('vSlow')],['normal',t('vNorm')],['fast',t('vFast')]],S.vSpeed||'normal')}</div>
    <div><div class="sub">${t('sound')}</div>${seg('qms',[['1',t('on')],['0',t('off')]],S.sound?'1':'0')}</div>
    <div><div class="sub">${ar?'البينيين فوق كلمات الجمل':'Pinyin above sentence words'}</div>${seg('qmp',[['0',ar?'إظهار':'Show'],['1',ar?'إخفاء':'Hide']],S.hidePy?'1':'0')}</div>
    ${o.skip?`<button class="btn ghost block" id="qmk">${ar?'تخطَّ هذا السؤال الآن (يعود في النهاية)':'Skip this question for now (it comes back at the end)'}</button>`:''}
    ${rid?`<button class="btn ghost block" id="qmr"${S.reports&&S.reports[rid]?' disabled':''}>⚑ ${ar?'أبلغ عن خطأ في هذا التمرين':'Report a problem with this exercise'}</button>`:''}
    <div class="row"><button class="btn ghost grow" id="qml" style="color:var(--bad)">${ar?'غادر الدرس':'Leave the lesson'}</button><button class="btn grow" id="qmc">${ar?'أكمل':'Keep going'}</button></div>`,el=>{
    const sb=(id,fn)=>$$(`#${id} button`,el).forEach(b=>b.onclick=()=>{ SFX.tap(); fn(b.dataset.v); save(); $$(`#${id} button`,el).forEach(x=>x.setAttribute('aria-pressed',x===b)); });
    sb('qmv',v=>{ S.vSpeed=v; }); sb('qms',v=>{ S.sound=v==='1'; }); sb('qmp',v=>{ S.hidePy=v==='1'; applyPy(); });
    const k=$('#qmk',el); if(k) k.onclick=()=>{ closeSheet(); o.skip(); };
    const r=$('#qmr',el); if(r) r.onclick=()=>{ S.reports=S.reports||{}; S.reports[rid]=Date.now(); save(); try{ track('content_report',{id:rid}); }catch(e){} closeSheet(); toast(ar?'شكرًا! سنراجع هذا التمرين.':'Thanks! We will review this exercise.'); };
    $('#qmc',el).onclick=closeSheet; $('#qml',el).onclick=()=>{ closeSheet(); o.quit(); }; }); }
function quizLeave(quit,i,n){ const ar=FX(); sheet(`<h2>${ar?'تغادر الآن؟':'Leave now?'}</h2><p class="sub" style="margin:0">${ar?`أنجزت <span class="num">${i}</span> من <span class="num">${n}</span>. لن يُحتسب هذا الدرس مكتملًا، لكن إجاباتك حُفظت في ذاكرة الكلمات.`:`You have done ${i} of ${n}. This lesson will not count as finished, but your answers are kept in word memory.`}</p>
  <div class="row"><button class="btn ghost grow" id="lv">${ar?'غادر':'Leave'}</button><button class="btn grow" id="st">${ar?'أكمل الدرس':'Keep going'}</button></div>`,el=>{ $('#st',el).onclick=closeSheet; $('#lv',el).onclick=()=>{ closeSheet(); quit(); }; }); }
function quizReview(m,log){ const box=$('.result',m), dn=$('#dn',m); if(!box||!dn||!log||!log.length) return; const ar=FX(), bad=log.filter(e=>!e.ok).length;
  dn.insertAdjacentHTML('beforebegin',`<button class="btn ghost block" id="rvw">${ar?'راجع إجاباتك':'Review your answers'}${bad?` · <span class="num">${bad}</span> ${ar?'خطأ':'wrong'}`:''}</button>`);
  $('#rvw',box).onclick=()=>{ SFX.tap(); let f=bad?'bad':'all';
    const item=e=>`<div class="rvi ${e.ok?'ok':'no'}"><b class="rvm" aria-hidden="true">${e.ok?'✔':'✘'}</b><button class="rvb grow" data-id="${e.w.id}"><span class="han">${esc(e.w.h)}</span><span class="py">${esc(e.w.p)}</span><span class="rvmean">${mean(e.w)}</span><span class="sub">${qkName(e.k)}</span></button>${bmBtn('w',e.w.id)}</div>`;
    sheet(`<div class="row"><h2 class="grow">${ar?'مراجعة الإجابات':'Answer review'}</h2><span class="sub num">${log.length-bad}/${log.length}</span></div>${chips('rvf',[['all',ar?'الكل':'All'],['bad',ar?'الأخطاء فقط':'Wrong only']],f)}<div class="col" id="rvl" style="gap:8px"></div>
      <div class="sub">${ar?'الكلمات التي أخطأت فيها تُضاف إلى «أخطائي» في بنّاء الكلمات وتعود في المراجعة.':'Words you missed are added to Mistakes in the word builder and come back in review.'}</div><button class="btn block" id="rvx">${t('done')}</button>`,el=>{
      const draw=()=>{ const l=log.filter(e=>f==='all'||!e.ok); $('#rvl',el).innerHTML=l.length?l.map(item).join(''):`<div class="fxempty">${ar?'لا أخطاء. أحسنت!':'No mistakes. Well done!'}</div>`; bmBind(el);
        $$('.rvb',el).forEach(b=>b.onclick=()=>{ const w=byId[b.dataset.id]; if(w) speak(w.h); }); };
      chipsBind(el,'rvf',v=>{ f=v; draw(); }); $('#rvx',el).onclick=closeSheet; draw(); }); }; }
function fxFeedback(f,w){ const h=f.querySelector('h3'); if(!h||!w||!w.id) return; h.insertAdjacentHTML('afterend',bmBtn('w',w.id,'qrep qbk2')); bmBind(f); }
const introNav=(i,steps)=>steps>1?`<div class="row inav">${i>0?`<button class="fxlink" id="ipv">${FX()?'الكلمة السابقة':'Previous word'}</button>`:''}<span class="grow"></span>${steps-i>1?`<button class="fxlink" id="isk">${FX()?'تخطَّ التعريف وابدأ التمارين':'Skip the intro and start exercises'}</button>`:''}</div>`:'';
function fxAcc(k,ok){ try{ const A=S.acc=S.acc||{n:0,r:0}; A.k=A.k||{}; A.n++; if(ok) A.r++; const B=A.k[k]=A.k[k]||{n:0,r:0}; B.n++; if(ok) B.r++; }catch(e){} }
const fxRevN=()=>Math.min(+S.rn||(S.pro?20:10),S.pro?20:10);

/* ---------- dictionary filters ---------- */
const wordStatus=(w,f)=>{ if(f==='all') return true; const r=S.srs[w.id]; return f==='new'?!r:f==='learning'?!!r&&mastery(w.id)<4:f==='known'?!!r&&mastery(w.id)>=4:f==='due'?!!r&&r.d<=Date.now():inBook(w.id); };
function wordSort(l,s){ if(s==='def') return l; l=l.slice(); const n=x=>x._s||''; if(s==='py') l.sort((a,b)=>n(a)<n(b)?-1:n(a)>n(b)?1:0); if(s==='fq') l.sort((a,b)=>(a.fq||9999)-(b.fq||9999)); if(s==='len') l.sort((a,b)=>[...a.h].length-[...b.h].length||a.l-b.l); if(s==='mas') l.sort((a,b)=>mastery(a.id)-mastery(b.id)); return l; }
function dictFilters(cur){ const ar=FX(); return `${chips('dst',[['all',ar?'الكل':'All'],['new',ar?'جديدة':'New'],['learning',ar?'أتعلّمها':'Learning'],['known',ar?'أتقنتها':'Mastered'],['due',ar?'للمراجعة':'Due'],['book',ar?'★ دفتري':'★ Wordbook']],cur||'all')}
  <div class="row" style="gap:8px"><label class="row sub grow" style="gap:8px"><span>${ar?'الترتيب':'Sort'}</span><select class="fxsel" id="dso" aria-label="${ar?'الترتيب':'Sort'}"><option value="def">${ar?'ترتيب المنهج':'Course order'}</option><option value="py">${ar?'البينيين (A–Z)':'Pinyin (A–Z)'}</option><option value="fq">${ar?'الأكثر شيوعًا':'Most common first'}</option><option value="len">${ar?'الأقصر أولًا':'Shortest first'}</option><option value="mas">${ar?'الأضعف حفظًا أولًا':'Weakest first'}</option></select></label><button class="fxlink" id="dall">${ar?'ابحث في كل التطبيق':'Search the whole app'}</button></div>`; }
function dictFiltersBind(m,fn){ let a=($('#dst .fchip[aria-pressed="true"]',m)||{dataset:{v:'all'}}).dataset.v, b='def'; chipsBind(m,'dst',v=>{ a=v; fn(a,b); }); const so=$('#dso',m); if(so) so.onchange=()=>{ b=so.value; fn(a,b); };
  const d=$('#dall',m); if(d) d.onclick=()=>go('search',{q:$('#q',m).value}); }

/* ---------- free practice: choose the words, the exercise type and the length ---------- */
const lvFreeWords=L=>(byLevel[L]||[]).filter((w,j)=>S.pro||L===1||j<FREE_SAMPLE_UNITS*UNIT);
function practiceWords(a){ const ok=l=>l.map(x=>typeof x==='object'?x:byId[+x]).filter(w=>w&&w.l>0);
  if(a.src==='due') return ok(dueIds()); if(a.src==='weak') return ok(Object.keys(S.wrong||{})); if(a.src==='book') return ok(Object.keys(S.book||{}));
  if(a.src==='level') return lvFreeWords(+a.l||1); return ok(learnedIds()); }
function practiceQs(words,pool,type){ if(type==='mix') return makeQuestions(words,pool);
  const pref={mean:['mean','han'],listen:['listen','slisten'],tone:['tone','tonepair'],sent:['gap','build','slisten','pinyin']}[type]||['mean'];
  const others=w=>pick(pool.filter(x=>x.id!==w.id&&x.h!==w.h&&meaning(x)!==meaning(w)),3);
  return shuffle(words).map(w=>{ for(const k of shuffle(pref)){ if(k==='tone'){ if(hasTone(w.p)) return {k,w,opts:toneOptions(w.p)}; continue; }
      if(k==='mean'||k==='han'||k==='listen') return {k,w,opts:shuffle([w,...others(w)])}; if(canQ(k,w)){ const q=makeQ(k,w,pool); if(q) return q; } }
    return {k:'mean',w,opts:shuffle([w,...others(w)])}; }); }
function practiceSetup(a){ a=Object.assign({src:learnedIds().length?'learned':'level',l:curLevel(),type:'mix',n:10},a||{}); const ar=FX();
  sheet(`<h2>🎯 ${ar?'تدريب حر':'Free practice'}</h2><p class="sub" style="margin:0">${ar?'اختر الكلمات ونوع التمرين والعدد. لا يغيّر تقدّمك في الوحدات، لكنه يقوّي ذاكرة الكلمات.':'Choose the words, the exercise type and how many. It does not change your unit progress, but it strengthens word memory.'}</p>
    <b>${ar?'الكلمات':'Words'}</b><div id="pso"></div><div id="psl"></div>
    <b>${ar?'نوع التمرين':'Exercise type'}</b>${chips('pst',[['mix',ar?'منوّع':'Mixed'],['mean',ar?'المعنى والحروف':'Meaning and characters'],['listen',ar?'الاستماع':'Listening'],['tone',ar?'النغمات':'Tones'],['sent',ar?'الجمل':'Sentences']],a.type)}
    <b>${ar?'العدد':'How many'}</b>${chips('psn',[[5,'5'],[10,'10'],[15,'15'],[20,'20']],a.n)}
    <button class="btn block" id="psg"></button>`,el=>{
    const cnt=src=>practiceWords(Object.assign({},a,{src})).length;
    const upd=()=>{ const n=cnt(a.src), b=$('#psg',el); b.disabled=!n; b.innerHTML=n?`${ar?'ابدأ':'Start'} · <span class="num">${Math.min(n,+a.n)}</span> ${t('words')}`:(ar?'لا كلمات في هذه المجموعة بعد':'No words in this set yet');
      $('#psl',el).innerHTML=a.src==='level'?chips('psv',[1,2,3,4,5,6].map(L=>[L,`HSK ${L}${!S.pro&&L>1?' 🔒':''}`]),a.l)+(!S.pro&&a.l>1?`<div class="sub">${ar?`النسخة المجانية: أول ${FREE_SAMPLE_UNITS*UNIT} كلمة من هذا المستوى.`:`Free plan: the first ${FREE_SAMPLE_UNITS*UNIT} words of this level.`}</div>`:''):'';
      chipsBind(el,'psv',v=>{ a.l=+v; upd(); }); };
    $('#pso',el).innerHTML=chips('pss',[['learned',`${ar?'ما تعلّمته':'Learned'} · ${cnt('learned')}`],['due',`${ar?'للمراجعة':'Due'} · ${cnt('due')}`],['weak',`${ar?'أخطائي':'Mistakes'} · ${cnt('weak')}`],['book',`★ ${ar?'دفتري':'Wordbook'} · ${cnt('book')}`],['level',ar?'مستوى HSK':'An HSK level']],a.src);
    chipsBind(el,'pss',v=>{ a.src=v; upd(); }); chipsBind(el,'pst',v=>{ a.type=v; }); chipsBind(el,'psn',v=>{ a.n=+v; upd(); }); upd();
    $('#psg',el).onclick=()=>{ closeSheet(); practiceRun(a); }; }); }
function practiceRun(a){ const all=practiceWords(a); if(!all.length) return toast(FX()?'لا كلمات في هذه المجموعة بعد':'No words in this set yet');
  const set=pick(all,Math.min(all.length,+a.n||10)), mx=Math.max(1,...set.map(w=>w.l)), pool=W.filter(w=>w.l<=mx), from=a.from&&SCREENS[a.from]&&a.from!=='lesson'?a.from:'home';
  route={name:'lesson',arg:{custom:1}}; render();
  runQuiz($('main'),{questions:practiceQs(set,pool.length>=8?pool:W.slice(0,80),a.type),back:()=>go(from,a.fromArg),onDone:()=>{ S.lessonsToday++; track('practice_complete',{src:a.src,n:set.length}); save(); route={name:from,arg:a.fromArg}; }}); }

/* ---------- global search ---------- */
let FX_IDX=null;
function fxIndex(){ if(FX_IDX) return FX_IDX; const I=[]; const add=(ty,o)=>{ o.ty=ty; o.n=fxNorm([o.a,o.e,o.x||''].join(' ')); I.push(o); };
  const st=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/ü/g,'u').toLowerCase();
  [['stats','📈','الإحصاءات','Statistics','تقدم سلسلة دقة وقت progress streak accuracy'],['saved','★','المحفوظات','Saved items','bookmarks wordbook دفتر مفضلة'],['help','?','المساعدة والأسئلة الشائعة','Help and FAQ','support subscription اشتراك دعم'],['review','复','المراجعة','Review','spaced repetition تكرار'],
   ['grammar','语','القواعد','Grammar','نحو'],['talk','💬','محادثات العمل','Workplace conversations','حوار dialogue'],['mock','考','اختبار HSK التجريبي','HSK mock exam','امتحان test'],['writehub','✍','الكتابة','Writing','خط strokes'],['code','💻','الصينية للمبرمجين','Chinese for coders','برمجة'],
   ['sectors','🏭','مفردات القطاعات','Sector vocabulary','مهنة عمل work'],['builder','🧩','بنّاء الكلمات','Word builder','mistakes radicals أخطاء جذور'],['games','戏','الألعاب','Games','play'],['culture','文','الثقافة','Culture','تاريخ history'],['festivals','🏮','التقويم الصيني','Chinese calendar','festival عيد'],
   ['certs','🎓','الشهادات','Certificates',''],['placement','🎯','اختبار تحديد المستوى','Placement test','level'],['me','⚙','الإعدادات','Settings','لغة مظهر صوت تذكير language theme sound reminder music']]
    .forEach(([r,ic,a,e,x])=>{ if(SCREENS[r]) add('app',{ic,a,e,x,run:()=>go(r)}); });
  add('app',{ic:'🎯',a:'تدريب حر',e:'Free practice',x:'practice quiz تمرين',run:()=>practiceSetup({from:'home'})});
  const seen=new Set(); W.concat(CODE_UNITS.flatMap(u=>u._w),SECTORS.flatMap(s=>s._w)).forEach(w=>{ if(seen.has(w.id)||!byId[w.id]) return; seen.add(w.id);
    add('word',{ic:w.h,han:1,a:(w.ar||w.en||[]).slice(0,2).join('، '),e:(w.en&&w.en.length?w.en:w.ar||[]).slice(0,2).join('; '),x:w.h+' '+w.t+' '+st(w.p)+' '+st(w.p).replace(/[\s']/g,'')+' '+(w.ar||[]).join(' ')+' '+(w.en||[]).join(' '),sa:w.p,se:w.p,w,run:()=>{ S._wback={name:'search'}; go('word',w.id); }}); });
  GR().forEach(p=>add('gram',{ic:'语',a:p.ar,e:p.en,x:p.pt+' '+p.mk.join(' ')+' '+p.xa+' '+p.xe,sa:'HSK '+p.l+' · '+p.pt,se:'HSK '+p.l+' · '+p.pt,ltr:1,lock:()=>!grFree(p),run:()=>go('gpoint',{k:p.k})}));
  TALK.forEach(d=>d.scenes.forEach((sc,i)=>add('talk',{ic:d.emo,a:sc.ar,e:sc.en,x:sc.zh+' '+(sc.sa||'')+' '+(sc.se||'')+' '+d.ar+' '+d.en,sa:d.ar,se:d.en,lock:()=>!tkFree(d,i),run:()=>go('talkscene',{d:d.k,i})})));
  CULTURE.forEach((c,i)=>{ add('cult',{ic:c.zh[0],a:c.ar,e:c.en,x:c.zh+' '+c.subAr+' '+c.subEn,sa:c.subAr,se:c.subEn,run:()=>go('section',i)});
    c.cards.forEach((d,j)=>add('cult',{ic:c.zh[0],a:d.ar,e:d.en,x:d.zh+' '+st(d.p)+' '+d.bAr+' '+d.bEn,sa:c.ar,se:c.en,run:()=>go('reader',{i,start:j})})); });
  RECIPES.forEach((r,j)=>add('cult',{ic:'🥢',a:r.ar,e:r.en,x:r.zh+' '+st(r.p),sa:r.zh,se:r.zh,run:()=>go('recipe',j)}));
  SECTORS.forEach((s,i)=>add('more',{ic:s.icon,a:s.ar,e:s.en,x:s.zh+' '+st(s.p)+' '+s.topics.map(tp=>tp.ar+' '+tp.en+' '+tp.zh).join(' '),sa:s.zh,se:s.zh,run:()=>go('sector',i)}));
  CODE_UNITS.forEach((u,i)=>add('more',{ic:'💻',a:u.ar,e:u.en,x:u.zh+' '+st(u.p),sa:u.zh,se:u.zh,lock:()=>!codeFree(i),run:()=>go('codeunit',{i})}));
  GAMES.forEach(([k,zh])=>add('more',{ic:'戏',a:T.ar[k],e:T.en[k],x:zh,sa:zh,se:zh,run:()=>startGame(k)}));
  IDIOMS.forEach(d=>add('more',{ic:'成',a:d.ar,e:d.en,x:d.h+' '+st(d.p),sa:d.h+' · '+d.p,se:d.h+' · '+d.p,ltr:1,run:()=>{ speak(d.h); sheet(`<div class="han" style="font-size:38px;text-align:center">${esc(d.h)}</div><div class="py" style="text-align:center;font-size:18px">${esc(d.p)}</div><p style="text-align:center;margin:0">${esc(FX()?d.ar:d.en)}</p><button class="btn block" id="ix">${t('done')}</button>`,el=>$('#ix',el).onclick=closeSheet); }}));
  FAQ.forEach(f=>add('app',{ic:'?',a:f[0],e:f[1],x:f[2]+' '+f[3],run:()=>go('help',{q:FX()?f[0]:f[1]})}));
  return FX_IDX=I; }
const FX_TY=[['all','الكل','All'],['word','الكلمات','Words'],['gram','القواعد','Grammar'],['talk','المحادثات','Conversations'],['cult','الثقافة','Culture'],['more','القطاعات والألعاب','Sectors and games'],['app','التطبيق','App']];
SCREENS.search=(m,arg)=>{ const ar=FX(); let q=(arg&&arg.q!=null?arg.q:S._sq)||'', f='all', tm=null;
  m.insertAdjacentHTML('beforeend',`<div class="row"><button class="icon-btn" id="bk" aria-label="${t('back')}">${bkArrow()}</button><input class="search grow" id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="${ar?'ابحث في الكلمات والقواعد والدروس':'Search words, grammar and lessons'}" aria-label="${ar?'بحث':'Search'}" value="${esc(q)}"></div>
    ${chips('sf',FX_TY.map(([v,a,e])=>[v,ar?a:e]),f)}<div id="sr" class="col" style="gap:8px"></div>`);
  const sr=$('#sr',m), inp=$('#sq',m);
  const row=(o,j)=>{ const lk=o.lock&&o.lock(); return `<button class="srow${lk?' locked':''}" data-j="${j}"><span class="sic${o.han?' han':''}" aria-hidden="true">${esc(o.ic)}</span><div class="grow"><b dir="auto">${esc(ar?o.a:o.e)}</b>${(ar?o.sa:o.se)?`<div class="sub${o.han?' py':''}"${o.han||o.ltr?' dir="ltr" style="text-align:start"':''}>${esc(ar?o.sa:o.se)}</div>`:''}</div>${lk?'<span class="soon">PRO</span>':o.w&&S.srs[o.w.id]?crownsHTML(mastery(o.w.id),11):`<span aria-hidden="true">${fwArrow()}</span>`}</button>`; };
  let shown=[];
  const draw=()=>{ S._sq=q; const nq=fxNorm(q).trim(); shown=[];
    if(nq.length<1||(nq.length<2&&!/[㐀-鿿]/.test(nq))){ const rec=(S.sq||[]).slice(0,6), sug=ar?['شكرًا','把','مطعم','مهندس','عيد الربيع','gongsi']:['thank you','把','restaurant','engineer','Spring Festival','gongsi'];
      sr.innerHTML=`${rec.length?`<div class="row"><b class="grow">${ar?'عمليات بحث سابقة':'Recent searches'}</b><button class="fxlink" id="scl">${ar?'امسح':'Clear'}</button></div><div class="chipsrow">${rec.map(x=>`<button class="chip fchip" data-q="${esc(x)}" dir="auto">${esc(x)}</button>`).join('')}</div>`:''}
        <b>${ar?'جرّب':'Try'}</b><div class="chipsrow">${sug.map(x=>`<button class="chip fchip" data-q="${esc(x)}" dir="auto">${esc(x)}</button>`).join('')}</div>
        <div class="fxempty">${ar?`يبحث في ${fmt(HSK_N)} كلمة من قوائم HSK الرسمية، وكل نقاط القواعد والمحادثات والثقافة والقطاعات، بالعربية أو الإنجليزية أو الصينية أو البينيين (بلا نغمات).`:`Searches all ${fmt(HSK_N)} official HSK words and every grammar point, conversation, culture card and sector, in Arabic, English, Chinese or pinyin (no tone marks needed).`}</div>`;
      $$('[data-q]',sr).forEach(b=>b.onclick=()=>{ q=inp.value=b.dataset.q; draw(); }); const c=$('#scl',sr); if(c) c.onclick=()=>{ S.sq=[]; save(); draw(); }; return; }
    const words=nq.split(' ').filter(Boolean), tight=nq.replace(/\s/g,''), hit=fxIndex().filter(o=>words.every(w=>o.n.includes(w))||(o.ty==='word'&&o.n.includes(tight)));
    const score=o=>{ if(o.w){ if(o.w.h===q.trim()) return 0; const p=fxNorm(o.w.p).replace(/\s/g,''); if(p===tight) return 1; if(p.startsWith(tight)||o.w.h.startsWith(q.trim())) return 2; }
      const tt=fxNorm(ar?o.a:o.e); return tt===nq?1:tt.startsWith(nq)?2:new RegExp('(^|[\\s،;,(])'+nq.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(tt)?3:tt.includes(nq)?4:5; };
    hit.forEach(o=>o._s2=score(o)+(o.w?(o.w.l||7)/10:0)); hit.sort((a,b)=>a._s2-b._s2);
    if(!hit.length){ sr.innerHTML=`<div class="fxempty">${ar?'لا نتائج. جرّب كلمة أقصر أو بلغة أخرى.':'No results. Try a shorter word or another language.'}</div>`; return; }
    let h='';
    FX_TY.slice(1).forEach(([ty,a,e])=>{ if(f!=='all'&&f!==ty) return; const g=hit.filter(o=>o.ty===ty); if(!g.length) return; const lim=f==='all'?5:60, part=g.slice(0,lim);
      h+=`<div class="row"><b class="grow">${ar?a:e}</b><span class="sub num">${fmt(g.length)}</span></div>`+part.map(o=>row(o,shown.push(o)-1)).join('')+(g.length>lim&&f==='all'?`<button class="fxlink" data-more="${ty}" style="align-self:flex-start">${ar?`اعرض كل النتائج (${fmt(g.length)})`:`Show all ${fmt(g.length)}`}</button>`:''); });
    sr.innerHTML=h||`<div class="fxempty">${ar?'لا نتائج في هذا القسم.':'Nothing in this section.'}</div>`;
    $$('[data-more]',sr).forEach(b=>b.onclick=()=>{ f=b.dataset.more; $$('#sf .fchip',m).forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===f)); draw(); window.scrollTo(0,0); }); };
  sr.onclick=e=>{ const b=e.target.closest('.srow'); if(!b) return; const o=shown[+b.dataset.j]; SFX.tap(); const s=q.trim(); if(s){ S.sq=[s].concat((S.sq||[]).filter(x=>x!==s)).slice(0,8); save(); }
    if(o.lock&&o.lock()) return paywall('search'); o.run(); };
  inp.oninput=()=>{ q=inp.value; clearTimeout(tm); tm=setTimeout(draw,160); }; chipsBind(m,'sf',v=>{ f=v; draw(); });
  $('#bk',m).onclick=()=>fxBack('home'); draw(); if(!q) setTimeout(()=>{ try{ inp.focus(); }catch(e){} },60); };

/* ---------- saved items ---------- */
SCREENS.saved=(m,arg)=>{ const ar=FX(); let tab=(arg&&arg.tab)||S._svT||'w', so='new'; const B=bmOf(), n=k=>k==='w'?Object.keys(S.book||{}).length:Object.keys(B[k]).length;
  m.insertAdjacentHTML('beforeend',`${topbar()}${fxHead('★ '+(ar?'المحفوظات':'Saved'),'藏')}
    <div class="seg" id="svt">${[['w',ar?'كلمات':'Words'],['g',ar?'قواعد':'Grammar'],['k',ar?'محادثات':'Conversations'],['c',ar?'ثقافة':'Culture']].map(([k,l])=>`<button data-v="${k}" aria-pressed="${k===tab}">${l} · <span class="num">${n(k)}</span></button>`).join('')}</div><div id="svl" class="col" style="gap:8px"></div>`);
  const box=$('#svl',m), by=k=>Object.entries(B[k]).sort((a,b)=>b[1]-a[1]), empty=(a,e)=>`<div class="fxempty">${ar?a:e}</div>`;
  const draw=()=>{ S._svT=tab;
    if(tab==='w'){ let l=Object.entries(S.book||{}).map(([id,ts])=>byId[id]?{w:byId[id],ts}:null).filter(Boolean); l.sort((a,b)=>so==='new'?b.ts-a.ts:so==='lvl'?a.w.l-b.w.l:mastery(a.w.id)-mastery(b.w.id));
      box.innerHTML=l.length?`<div class="row" style="gap:8px"><button class="btn grow" id="svp">🎯 ${ar?'تدرّب عليها':'Practise these'} · <span class="num">${l.length}</span></button><select class="fxsel" id="svs" aria-label="${ar?'الترتيب':'Sort'}"><option value="new">${ar?'الأحدث':'Newest'}</option><option value="lvl">${ar?'المستوى':'Level'}</option><option value="mas">${ar?'الأضعف':'Weakest'}</option></select></div>`+l.map(o=>`<div class="row svrow"><button class="srow grow" data-w="${o.w.id}"><span class="sic han" aria-hidden="true">${esc(o.w.h)}</span><div class="grow"><div class="py" dir="ltr" style="text-align:start">${esc(o.w.p)}</div><div>${mean(o.w)}</div><div class="sub">${o.w.l?'HSK '+o.w.l+' · ':''}${fxDate(o.ts)}</div></div></button>${bmBtn('w',o.w.id)}</div>`).join(''):empty('لا كلمات محفوظة. اضغط ☆ على أي كلمة أو أثناء التمرين.','No saved words. Tap ☆ on any word or during an exercise.');
      const ss=$('#svs',box); if(ss){ ss.value=so; ss.onchange=()=>{ so=ss.value; draw(); }; } const sp=$('#svp',box); if(sp) sp.onclick=()=>practiceSetup({src:'book',from:'saved'}); }
    if(tab==='g'){ const l=by('g').map(([k,ts])=>grByKey(k)?{p:grByKey(k),ts}:null).filter(Boolean);
      box.innerHTML=l.length?l.map(o=>`<div class="row svrow"><button class="srow grow" data-g="${o.p.k}"><span class="sic" aria-hidden="true">语</span><div class="grow"><b>${esc(grT(o.p))}</b><div class="sub" dir="ltr" style="text-align:start">HSK ${o.p.l} · ${esc(o.p.pt)}</div></div></button>${bmBtn('g',o.p.k)}</div>`).join(''):empty('لا نقاط قواعد محفوظة. افتح أي نقطة واضغط ☆.','No saved grammar points. Open any point and tap ☆.'); }
    if(tab==='k'){ const l=by('k').map(([id,ts])=>{ const [dk,sk]=id.split('/'), d=TALK.find(x=>x.k===dk), i=d?d.scenes.findIndex(s=>s.k===sk):-1; return i>=0?{id,d,i,s:d.scenes[i],ts}:null; }).filter(Boolean);
      box.innerHTML=l.length?l.map(o=>`<div class="row svrow"><button class="srow grow" data-k="${o.id}"><span class="sic" aria-hidden="true">${o.d.emo}</span><div class="grow"><b>${esc(tkL(o.s,'ar','en'))}</b><div class="sub">${esc(tkL(o.d,'ar','en'))} · ${fxDate(o.ts)}</div></div></button>${bmBtn('k',o.id)}</div>`).join(''):empty('لا محادثات محفوظة. افتح أي محادثة واضغط ☆.','No saved conversations. Open any conversation and tap ☆.'); }
    if(tab==='c'){ const l=by('c').map(([k,ts])=>{ const i=CULTURE.findIndex(c=>c.k===k); return i>=0?{k,i,c:CULTURE[i],ts}:null; }).filter(Boolean);
      box.innerHTML=l.length?l.map(o=>`<div class="row svrow"><button class="srow grow" data-c="${o.i}"><span class="sic" aria-hidden="true">${o.c.zh[0]}</span><div class="grow"><b>${esc(ar?o.c.ar:o.c.en)}</b><div class="sub">${esc(ar?o.c.subAr:o.c.subEn)}</div></div></button>${bmBtn('c',o.k)}</div>`).join(''):empty('لا فصول ثقافة محفوظة. افتح أي فصل واضغط ☆.','No saved culture chapters. Open any chapter and tap ☆.'); }
    bmBind(box);
    $$('[data-w]',box).forEach(b=>b.onclick=()=>{ SFX.tap(); S._wback={name:'saved'}; go('word',+b.dataset.w); });
    $$('[data-g]',box).forEach(b=>b.onclick=()=>{ SFX.tap(); go('gpoint',{k:b.dataset.g}); });
    $$('[data-k]',box).forEach(b=>b.onclick=()=>{ SFX.tap(); const [dk,sk]=b.dataset.k.split('/'), d=TALK.find(x=>x.k===dk); go('talkscene',{d:dk,i:d.scenes.findIndex(s=>s.k===sk)}); });
    $$('[data-c]',box).forEach(b=>b.onclick=()=>{ SFX.tap(); go('section',+b.dataset.c); }); };
  $$('#svt button',m).forEach(b=>b.onclick=()=>{ tab=b.dataset.v; $$('#svt button',m).forEach(x=>x.setAttribute('aria-pressed',x===b)); SFX.tap(); draw(); });
  $('#bk',m).onclick=()=>fxBack('me'); draw(); };
/* ☆ on grammar points, culture chapters and conversations */
{ const star=(rn,kind,idOf)=>{ const _f=SCREENS[rn]; SCREENS[rn]=(m,a)=>{ const r=_f(m,a); try{ const id=idOf(a), h=$('.row',m)||$('.qhead',m); if(id&&h&&route.name===rn&&!$('[data-bm]',h)){ h.insertAdjacentHTML('beforeend',bmBtn(kind,id)); bmBind(h); } }catch(e){} return r; }; };
  star('gpoint','g',a=>a&&grByKey(a.k)?a.k:null); star('section','c',i=>CULTURE[i]?CULTURE[i].k:null);
  star('talkscene','k',a=>{ const d=a&&TALK.find(x=>x.k===a.d), s=d&&d.scenes[a.i]; return s?tkKey(d,s):null; }); }

/* ---------- statistics: recorded as you learn ---------- */
{ const _ax=addXP; addXP=function(n){ const r=_ax.apply(this,arguments); try{ S.dx=S.dx||{}; const d=today(); S.dx[d]=(S.dx[d]||0)+n; S.bestStreak=Math.max(S.bestStreak||0,S.streak||0); save(); }catch(e){} return r; };
  const HE=['lesson_complete','review_complete','practice_complete','gate','mock_done','talk_done','grammar_practice','culture_complete','code_unit_complete','game_start','placement_done'];
  const _tk=track; track=function(ev,p){ try{ if(HE.includes(ev)){ p=p||{}; S.hist=S.hist||[]; S.hist.unshift({t:Date.now(),e:ev,k:p.scene||p.k||p.chapter||p.unit&&ev==='code_unit_complete'&&p.unit||p.game||(p.level?'HSK '+p.level+(ev==='lesson_complete'?' · '+(p.unit+1):''):''),p:p.pct!=null?p.pct:p.score!=null?p.score:p.stars!=null?'★'.repeat(p.stars):null}); S.hist.length=Math.min(S.hist.length,80); } }catch(e){} return _tk.apply(this,arguments); };
  let tick=0; setInterval(()=>{ if(document.hidden||!S.lang) return; S.tm=S.tm||{}; const d=today(); S.tm[d]=(S.tm[d]||0)+15; if(++tick%4===0) save(); },15000); }
const fxDur=s=>{ const m=Math.round(s/60), N=v=>`<span class="num">${v}</span>`; return m<60?`${N(m)} ${FX()?'د':'min'}`:`${N(Math.floor(m/60))} ${FX()?'س':'h'} ${N(m%60)} ${FX()?'د':'min'}`; };
SCREENS.stats=m=>{ const ar=FX(), dx=S.dx||{}, tm=S.tm||{}, A=S.acc||{n:0,r:0}; let span=14;
  const xpOf=d=>dx[d]||((S.days||{})[d]?1:0), dayAt=n=>fxYmd(new Date(Date.now()-n*864e5));
  const totalT=Object.values(tm).reduce((a,b)=>a+b,0), activeDays=new Set(Object.keys(dx).concat(Object.keys(S.days||{}))).size, pct=(r,n)=>n?Math.round(r/n*100)+'%':'–';
  const wk=ar?['ح','ن','ث','ر','خ','ج','س']:['S','M','T','W','T','F','S'], pad=6-new Date().getDay(), cells=[];
  for(let i=34-pad;i>=-pad;i--){ const d=dayAt(i), x=xpOf(d); cells.push(i<0?'<i class="fut"></i>':`<i class="l${x<=0?0:x<S.goal*.5?1:x<S.goal?2:3}${i===0?' now':''}" title="${d}"></i>`); }
  const lw=learnedIds().map(id=>byId[id]).filter(Boolean), mas=[1,2,3,4,5].map(k=>lw.filter(w=>mastery(w.id)===k).length), mmax=Math.max(1,...mas);
  const HN={lesson_complete:['📖','درس','Lesson'],review_complete:['复','مراجعة','Review'],practice_complete:['🎯','تدريب حر','Free practice'],gate:['关','بوابة فصل','Chapter gate'],mock_done:['考','اختبار HSK تجريبي','HSK mock exam'],talk_done:['💬','محادثة','Conversation'],grammar_practice:['语','تمرين قواعد','Grammar practice'],culture_complete:['文','فصل ثقافة','Culture chapter'],code_unit_complete:['💻','وحدة برمجة','Coding unit'],game_start:['戏','لعبة','Game'],placement_done:['🎯','تحديد المستوى','Placement test']};
  const hname=h=>{ if(!h.k) return ''; const g=grByKey(h.k); if(g) return grT(g); if(T.en[h.k]&&GAMES.some(x=>x[0]===h.k)) return t(h.k); const c=CULTURE.find(x=>x.k===h.k); if(c) return ar?c.ar:c.en; const u=CODE_UNITS.find(x=>x.k===h.k); if(u) return ar?u.ar:u.en;
    if(String(h.k).includes('/')){ const [dk,sk]=h.k.split('/'), d=TALK.find(x=>x.k===dk), s=d&&d.scenes.find(x=>x.k===sk); if(s) return tkL(s,'ar','en'); } return String(h.k); };
  const others=[['语',t('grTitle'),Object.keys(S.gram||{}).filter(k=>grByKey(k)).length,GR().length,'grammar'],['💬',ar?'المحادثات':'Conversations',Object.keys(S.talk||{}).length,TALK.reduce((a,d)=>a+d.scenes.length,0),'talk'],['文',t('culture'),Object.keys(S.cult||{}).length,CULTURE.length,'culture'],
    ['💻',ar?'وحدات البرمجة':'Coding units',CODE_UNITS.filter(unitDoneC).length,CODE_UNITS.length,'code'],['🏭',ar?'كلمات القطاعات':'Sector words',SECTORS.reduce((a,s)=>a+secLearned(s),0),SECTORS.reduce((a,s)=>a+s._w.length,0),'sectors']];
  const mockBest=[1,2,3,4,5,6].map(L=>{ const h=(S.mocks||{})[L]||[]; return h.length?[L,Math.max(...h.map(x=>x.score||0)),h.length]:null; }).filter(Boolean);
  m.insertAdjacentHTML('beforeend',`${topbar()}${fxHead(ar?'الإحصاءات':'Statistics','统计')}
  <div class="statgrid"><div><b class="num">🔥 ${S.streak}</b><span>${ar?'السلسلة (أيام)':'Streak (days)'}</span></div><div><b class="num">${Math.max(S.bestStreak||0,S.streak)}</b><span>${ar?'أطول سلسلة':'Longest streak'}</span></div><div><b class="num">${activeDays}</b><span>${ar?'أيام نشطة':'Active days'}</span></div>
    <div><b class="num">${fmtK(S.xp)}</b><span>${t('xp')}</span></div><div><b>${fxDur(totalT)}</b><span>${ar?'وقت التعلّم':'Time learning'}</span></div><div><b class="num">${pct(A.r,A.n)}</b><span>${ar?'دقة الإجابات':'Accuracy'}</span></div></div>
  <div class="card col" style="gap:10px"><div class="row"><b class="grow">${ar?'آخر 5 أسابيع':'Last 5 weeks'}</b><span class="callegend sub">${ar?'أقل':'Less'} <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i> ${ar?'أكثر':'More'}</span></div>
    <div class="cal" dir="ltr" aria-hidden="true">${wk.map(d=>`<span>${d}</span>`).join('')}${cells.join('')}</div><div class="sub">${ar?`اللون الأغمق = بلغت هدفك اليومي (<span class="num">${S.goal}</span> نقطة).`:`Darkest = you reached your daily goal (${S.goal} XP).`}</div></div>
  <div class="card col" style="gap:10px"><b>${ar?'نقاط الخبرة يوميًا':'XP per day'}</b>${chips('sxs',[[7,ar?'7 أيام':'7 days'],[14,ar?'14 يومًا':'14 days'],[30,ar?'30 يومًا':'30 days']],span)}<div id="sxc"></div></div>
  <div class="card col" style="gap:10px"><div class="row"><b class="grow">${ar?'مستويات HSK':'HSK levels'}</b><span class="sub"><span class="num">${fmt(lw.filter(w=>w.l>0).length)}</span>/<span class="num">${fmt(HSK_N)}</span> ${t('words')}</span></div>
    ${[1,2,3,4,5,6].map(L=>{ const ws=byLevel[L]||[], u=unitsOf(L), ud=u.filter((_,i)=>unitDone(L,i)).length, ln=ws.filter(w=>S.srs[w.id]).length, mk=ws.filter(w=>mastery(w.id)>=4).length;
      return `<button class="srow" data-lv="${L}"><span class="sic" aria-hidden="true">${L}</span><div class="grow"><b>HSK ${L}</b><div class="sub">${ar?'الوحدات':'Units'} <span class="num">${ud}/${u.length}</span> · ${ar?'تعلّمت':'learned'} <span class="num">${ln}/${ws.length}</span> · ${ar?'أتقنت':'mastered'} <span class="num">${mk}</span></div><div class="bar" style="margin-top:5px"><i style="width:${(ud/u.length*100).toFixed(1)}%"></i></div></div><span aria-hidden="true">${fwArrow()}</span></button>`; }).join('')}</div>
  <div class="card col" style="gap:10px"><div class="row"><b class="grow">${ar?'ذاكرة الكلمات':'Word memory'}</b><span class="sub">${ar?'للمراجعة':'due'} <span class="num">${dueIds().length}</span> · ${ar?'أخطاء':'mistakes'} <span class="num">${Object.keys(S.wrong||{}).length}</span></span></div>
    <div class="bars sm" dir="ltr">${mas.map((n,j)=>`<div><span class="num">${n||''}</span><i style="height:${n/mmax*100}%"></i><em class="num">${j+1}</em></div>`).join('')}</div><div class="sub">${ar?'الإتقان من 1 (جديدة) إلى 5 (راسخة). كل إجابة صحيحة ترفع الكلمة وتؤخّر مراجعتها.':'Mastery from 1 (new) to 5 (solid). Each right answer moves a word up and spaces out its review.'}</div></div>
  <div class="card col" style="gap:8px"><b>${ar?'الدقة حسب نوع التمرين':'Accuracy by exercise type'}</b>${Object.keys(A.k||{}).length?Object.entries(A.k).sort((a,b)=>b[1].n-a[1].n).map(([k,B])=>`<div class="row"><span class="grow">${qkName(k)}</span><span class="sub num">${B.r}/${B.n}</span><b class="num" style="min-width:3.2em;text-align:end">${pct(B.r,B.n)}</b></div><div class="bar"><i style="width:${B.n?B.r/B.n*100:0}%"></i></div>`).join(''):`<div class="sub">${ar?'تُحسب من الآن فصاعدًا مع كل تمرين تجيب عنه.':'Counted from now on, with every exercise you answer.'}</div>`}</div>
  <div class="card col" style="gap:8px"><b>${ar?'بقية المسارات':'Other paths'}</b>${others.map(([ic,l,a,b,r])=>`<button class="fxrow" data-go="${r}"><span class="row"><span class="grow">${ic} ${l}</span><span class="num">${fmt(a)}/${fmt(b)}</span></span><span class="bar"><i style="width:${Math.min(100,a/b*100)}%"></i></span></button>`).join('')}
    <div class="row"><span class="grow">✍️ ${t('wWritten')}</span><span class="num">${Object.keys(S.written||{}).length}</span></div><div class="row"><span class="grow">🎤 ${t('xSay')}</span><span class="num">${S.pron||0}</span></div><div class="row"><span class="grow">戏 ${ar?'ألعاب لُعبت':'Games played'}</span><span class="num">${S.games||0}</span></div>
    ${mockBest.map(([L,sc,n])=>`<div class="row"><span class="grow">考 ${ar?'أفضل اختبار تجريبي':'Best mock exam'} HSK ${L}</span><span class="sub num">×${n}</span><b class="num">${sc}</b></div>`).join('')}</div>
  <div class="card col" style="gap:8px"><b>${ar?'النشاط الأخير':'Recent activity'}</b>${(S.hist||[]).length?(S.hist||[]).slice(0,15).map(h=>{ const K=HN[h.e]||['•',h.e,h.e]; return `<div class="row"><span aria-hidden="true" style="min-width:22px;text-align:center">${K[0]}</span><div class="grow"><b>${ar?K[1]:K[2]}</b>${hname(h)?`<div class="sub" dir="auto">${esc(hname(h))}</div>`:''}</div>${h.p!=null?`<span class="num">${esc(h.p)}${typeof h.p==='number'&&h.e!=='mock_done'?'%':''}</span>`:''}<span class="sub">${fxDate(h.t)}</span></div>`; }).join(''):`<div class="sub">${ar?'سيظهر هنا ما تنجزه: الدروس والمراجعات والاختبارات والمحادثات.':'What you finish shows up here: lessons, reviews, tests and conversations.'}</div>`}</div>`);
  const chart=()=>{ const ds=[]; for(let i=span-1;i>=0;i--) ds.push(dayAt(i)); const mx=Math.max(S.goal,...ds.map(d=>dx[d]||0)), sum=ds.reduce((a,d)=>a+(dx[d]||0),0);
    $('#sxc',m).innerHTML=`<div class="bars${span>14?' dense':''}" dir="ltr">${ds.map(d=>{ const v=dx[d]||0; return `<div><span class="num">${span<=14&&v?v:''}</span><i class="${v>=S.goal?'hit':''}" style="height:${v/mx*100}%"></i><em class="num">${span<=14||+d.slice(8)%5===0?+d.slice(8):''}</em></div>`; }).join('')}</div>
      <div class="row sub"><span class="grow">${ar?'المجموع':'Total'}: <b class="num">${fmt(sum)}</b></span><span>${ar?'المتوسط اليومي':'Daily average'}: <b class="num">${Math.round(sum/span)}</b></span></div>`; };
  chipsBind(m,'sxs',v=>{ span=+v; chart(); }); $$('[data-lv]',m).forEach(b=>b.onclick=()=>{ SFX.tap(); go('level',+b.dataset.lv); }); $$('[data-go]',m).forEach(b=>b.onclick=()=>{ SFX.tap(); go(b.dataset.go); });
  $('#bk',m).onclick=()=>fxBack('me'); chart(); };

/* ---------- help, FAQ, subscription ---------- */
const FAQ=[
 ['كيف أبدأ؟','How do I start?','اضغط «تابع» في الرئيسية لتبدأ أول وحدة من HSK 1، أو أجرِ اختبار تحديد المستوى إن كنت تعرف بعض الصينية. كل وحدة 10 كلمات: بطاقات تعريف ثم تمارين.','Tap Continue on Home to start the first HSK 1 unit, or take the placement test if you already know some Chinese. Each unit is 10 words: intro cards, then exercises.'],
 ['ما الذي أحصل عليه مجانًا؟','What is free?','كل HSK 1، وأول وحدتين من كل مستوى آخر، وكل قواعد HSK 1 وأول 3 نقاط من كل مستوى، واختبار HSK تجريبي واحد أسبوعيًا، وأول محادثة في كل مجال، وأول موضوع في كل قطاع، وأول 3 وحدات برمجة، و3 جولات لعب يوميًا.','All of HSK 1, the first two units of every other level, all HSK 1 grammar plus the first 3 points of each level, one HSK mock exam a week, the first conversation in each field, the first topic of each sector, the first 3 coding units and 3 game plays a day.'],
 ['ماذا يضيف PRO؟','What does PRO add?','كل مستويات HSK 1–6 وكل القواعد والمحادثات والقطاعات والكتابة، واختبارات تجريبية بلا حد، وبلا إعلانات، ومراجعة 20 كلمة في الجلسة، وعملات أكثر بمرة ونصف.','Every HSK 1–6 level, all grammar, conversations, sectors and writing, unlimited mock exams, no ads, 20 words per review session and 1.5× coins.'],
 ['كيف ألغي الاشتراك أو أديره؟','How do I cancel or manage my subscription?','الاشتراك يُدار من حسابك في Apple. اضغط «إدارة الاشتراك» أدناه، أو افتح إعدادات الآيفون ثم اسمك ثم الاشتراكات. الإلغاء يسري في نهاية الفترة المدفوعة.','Subscriptions are managed in your Apple account. Tap Manage subscription below, or open iPhone Settings, your name, then Subscriptions. Cancelling takes effect at the end of the paid period.'],
 ['اشتريت PRO ولا يظهر.','I bought PRO but it does not show.','اضغط «استعادة المشتريات» أدناه وأنت مسجّل في الهاتف بنفس حساب Apple الذي اشتريت به.','Tap Restore purchases below while the phone is signed in with the same Apple account you bought with.'],
 ['هل يُحفظ تقدّمي إن غيّرت الهاتف؟','Is my progress kept if I change phones?','نعم إن سجّلت الدخول بحساب Apple أو Google من صفحة «أنا». يمكنك أيضًا نسخ تقدّمك كرمز من «إدارة البيانات» ولصقه في الهاتف الجديد.','Yes, if you sign in with Apple or Google on the Me page. You can also copy your progress as a code under Manage data and paste it on the new phone.'],
 ['كيف تعمل المراجعة؟','How does review work?','كل كلمة تجيب عنها صحيحًا ترتفع درجة وتعود بعد فترة أطول (يوم، يومان، 4، 7، 15، 30، 60 يومًا). الخطأ يعيدها إلى البداية ويضيفها إلى «أخطائي».','Each word you get right moves up a step and returns after a longer gap (1, 2, 4, 7, 15, 30, 60 days). A wrong answer sends it back to the start and adds it to Mistakes.'],
 ['ما تيجان الإتقان؟','What are the mastery crowns?','من 0 إلى 5 تيجان لكل كلمة. كلما ارتفع الإتقان صارت التمارين أصعب: من التعرّف على المعنى، إلى الجمل والاستماع، ثم كتابة البينيين وتركيب الجملة.','0 to 5 crowns per word. As mastery rises the exercises get harder: from recognising the meaning, to sentences and listening, then typing pinyin and building the sentence.'],
 ['كيف أتدرّب على ما أريد فقط؟','How do I practise only what I want?','افتح «تدريب حر» من الرئيسية: اختر الكلمات (ما تعلّمته، المستحقة، أخطاؤك، دفترك أو مستوى HSK)، ونوع التمرين والعدد.','Open Free practice on Home: choose the words (learned, due, your mistakes, your wordbook or an HSK level), the exercise type and how many.'],
 ['ما العملات وكيف أستخدمها؟','What are coins and how do I use them?','تكسب العملات من الدروس والمهام والصندوق اليومي، وتنفقها في المتجر على تجميد السلسلة وأشكال قطع الماهجونغ، وعلى تلميح 50/50 أثناء التمارين.','You earn coins from lessons, quests and the daily chest, and spend them in the shop on streak freezes and mahjong tile styles, and on the 50/50 hint during exercises.'],
 ['وجدت خطأ في كلمة أو تمرين.','I found a mistake in a word or exercise.','اضغط ⚑ بعد الإجابة، أو افتح قائمة ⋯ أعلى التمرين واختر «أبلغ عن خطأ». تصلنا البلاغات ونراجعها.','Tap ⚑ after answering, or open the ⋯ menu at the top of the exercise and choose Report a problem. Reports reach us and get reviewed.'],
 ['لا أسمع الصوت.','I cannot hear audio.','تأكد أن الهاتف ليس على الوضع الصامت وأن «الصوت» مفعّل في الإعدادات، ثم جرّب زر 🔊 بجانب «سرعة النطق».','Check the phone is not on silent and that Sound is on in settings, then try the 🔊 button next to Voice speed.'],
 ['كيف أخفي البينيين؟','How do I hide pinyin?','من «أنا» ثم الإعدادات: «البينيين في القوائم والجمل». أخفِه لتختبر قراءتك للحروف؛ يبقى ظاهرًا في صفحة الكلمة وبعد الإجابة.','Under Me, in settings: Pinyin in lists and sentences. Hide it to test your character reading; it still shows on the word page and after you answer.']];
SCREENS.help=(m,arg)=>{ const ar=FX(); let q=(arg&&arg.q)||'';
  m.insertAdjacentHTML('beforeend',`${topbar()}${fxHead(ar?'المساعدة':'Help','帮助')}
  <input class="search" id="hq" type="search" placeholder="${ar?'ابحث في الأسئلة الشائعة':'Search the FAQ'}" aria-label="${ar?'ابحث في الأسئلة الشائعة':'Search the FAQ'}" value="${esc(q)}">
  <div class="col" id="hf" style="gap:8px"></div>
  <h2>${ar?'الاشتراك':'Subscription'}</h2>
  <div class="card col" style="gap:10px"><div class="row"><span class="chip" style="color:var(--gold2)">PRO</span><b class="grow">${S.pro?(ar?'اشتراكك مفعّل':'Your PRO is active'):(ar?'أنت على الخطة المجانية':'You are on the free plan')}</b></div>
    <ul class="fxlist">${(ar?[`كل مستويات HSK 1–6: ${fmt(HSK_N)} كلمة رسمية`,`كل نقاط القواعد الـ${GR().length}`,'كل محادثات العمل ومفردات القطاعات','اختبارات HSK تجريبية بلا حد','الكتابة بترتيب الخطوط لكل الحروف','بلا إعلانات']:[`Every HSK 1–6 level: all ${fmt(HSK_N)} official words`,`All ${GR().length} grammar points`,'Every workplace conversation and sector vocabulary','Unlimited HSK mock exams','Stroke-order writing for every character','No ads']).map(x=>`<li>${x}</li>`).join('')}</ul>
    ${S.pro?'':`<div class="fxprices">${[['monthly',ar?'شهري':'Monthly'],['yearly',ar?'سنوي':'Yearly']].map(([k,l])=>`<div><span class="sub">${l}</span><b class="num">${esc(price(k))}</b></div>`).join('')}</div><div class="sub">${ar?'الأسعار كما تظهر في متجر Apple لبلدك. الاشتراك يتجدد تلقائيًا حتى تلغيه.':'Prices as shown by the App Store for your country. Subscriptions renew until you cancel.'}</div><button class="btn block" id="hp">✦ ${t('proTitle')}</button>`}
    <button class="btn ghost block" id="hm">${ar?'إدارة الاشتراك':'Manage subscription'}</button><button class="btn ghost block" id="hr">${t('restore')}</button></div>
  <h2>${ar?'البيانات والخصوصية':'Data and privacy'}</h2>
  <div class="card col" style="gap:8px"><button class="btn ghost block" id="hd">${ar?'إدارة البيانات: نسخ، استعادة، مسح جزئي':'Manage data: copy, restore, partial reset'}</button><button class="btn ghost block" id="hv">${t('privacy')}</button><button class="btn ghost block" id="ht">${ar?'شروط الاستخدام':'Terms of use'}</button><button class="btn ghost block" id="hs">${ar?'موقع الدعم':'Support website'}</button></div>
  <div class="fine">Hanzi Path · Kinzhal</div>`);
  const draw=()=>{ const nq=fxNorm(q).trim(), l=FAQ.filter(f=>!nq||fxNorm(f.join(' ')).includes(nq));
    $('#hf',m).innerHTML=l.length?l.map(f=>`<details class="faq"${nq&&l.length===1?' open':''}><summary>${esc(ar?f[0]:f[1])}</summary><p>${esc(ar?f[2]:f[3])}</p></details>`).join(''):`<div class="fxempty">${ar?'لا نتائج. جرّب كلمة أخرى.':'No results. Try another word.'}</div>`; };
  $('#hq',m).oninput=e=>{ q=e.target.value; draw(); }; draw();
  const hp=$('#hp',m); if(hp) hp.onclick=()=>paywall('help'); $('#hm',m).onclick=()=>openUrl('https://apps.apple.com/account/subscriptions');
  $('#hr',m).onclick=async()=>{ const r=await restorePurchases(); toast(r&&r.active?t('proOn'):t('restored')); };
  $('#hd',m).onclick=()=>{ SFX.tap(); dataSheet(); }; $('#hv',m).onclick=()=>openUrl(LEGAL.privacy); $('#ht',m).onclick=()=>openUrl(LEGAL.terms); $('#hs',m).onclick=()=>openUrl(LEGAL.privacy.replace(/privacy\.html$/,'')); $('#bk',m).onclick=()=>fxBack('me'); };

/* ---------- data: export / import code and selective resets ---------- */
const FX_KEEP=['pro','user','guest','cid','inst','org','pwv','syncedAt','pushOk','refCode','owned'];   // never taken from an imported code
function dataSheet(){ const ar=FX();
  const R=[['book',ar?'دفتر الكلمات والمحفوظات':'Wordbook and saved items',()=>{ S.book={}; S.bm={g:{},c:{},k:{}}; }],['wrong',ar?'قائمة أخطائي':'My mistakes list',()=>{ S.wrong={}; }],
    ['srs',ar?'ذاكرة الكلمات (الإتقان والمراجعات)':'Word memory (mastery and reviews)',()=>{ S.srs={}; S.wrong={}; }],['gram',ar?'تقدّم القواعد':'Grammar progress',()=>{ S.gram={}; }],['talk',ar?'تقدّم المحادثات':'Conversation progress',()=>{ S.talk={}; }],
    ['st',ar?'الإحصاءات وسجل النشاط والبحث':'Statistics, activity log and searches',()=>{ S.dx={}; S.tm={}; S.hist=[]; S.acc={n:0,r:0}; S.sq=[]; }]];
  sheet(`<h2>${ar?'إدارة البيانات':'Manage data'}</h2>
    <b>${ar?'انقل تقدّمك':'Move your progress'}</b><p class="sub" style="margin:0">${ar?'انسخ الرمز واحفظه، ثم ألصقه في هاتف آخر لاستعادة تقدّمك. الاشتراك لا ينتقل بالرمز؛ استخدم «استعادة المشتريات».':'Copy the code and keep it, then paste it on another phone to restore your progress. PRO does not travel with the code; use Restore purchases.'}</p>
    <div class="row"><button class="btn ghost grow" id="dex">${ar?'انسخ رمز التقدّم':'Copy progress code'}</button><button class="btn ghost grow" id="dim">${ar?'ألصق رمزًا':'Paste a code'}</button></div>
    <div id="dimb" hidden class="col" style="gap:8px"><textarea class="search" id="dtx" rows="3" placeholder="${ar?'ألصق الرمز هنا':'Paste the code here'}" aria-label="${ar?'رمز التقدّم':'Progress code'}"></textarea><button class="btn block" id="dgo">${ar?'استعد التقدّم':'Restore progress'}</button></div>
    <b>${ar?'امسح جزءًا فقط':'Reset one part only'}</b><div class="col" style="gap:6px">${R.map(([k,l])=>`<div class="row"><span class="grow">${l}</span><button class="btn ghost sm" data-rz="${k}">${ar?'امسح':'Reset'}</button></div>`).join('')}</div>
    <div class="sub">${ar?'لمسح مستوى HSK واحد افتح صفحة المستوى. لمسح كل شيء استخدم «إعادة ضبط» في الإعدادات.':'To reset one HSK level, open that level. To erase everything, use Reset in settings.'}</div>
    <button class="btn block" id="dxx">${t('done')}</button>`,el=>{
    $('#dex',el).onclick=()=>{ const o=Object.assign({},S); FX_KEEP.concat(['kpi','adsDay','adCount','inbox']).forEach(k=>delete o[k]); copyText('HP1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o))))); };
    $('#dim',el).onclick=()=>{ $('#dimb',el).hidden=false; $('#dtx',el).focus(); };
    $('#dgo',el).onclick=()=>{ try{ const raw=$('#dtx',el).value.trim().replace(/^HP1:/,''); const j=JSON.parse(decodeURIComponent(escape(atob(raw)))); if(!j||typeof j.xp!=='number'||typeof j.srs!=='object'||typeof j.units!=='object') throw 0;
        const keep={}; FX_KEEP.forEach(k=>{ delete j[k]; if(S[k]!==undefined) keep[k]=S[k]; }); S=Object.assign({},DEFAULT,j,keep); save(); applyTheme(); applyPy(); closeSheet(); go('home'); toast(ar?'استُعيد التقدّم ✓':'Progress restored ✓'); }catch(e){ toast(ar?'الرمز غير صالح':'That code is not valid'); } };
    $$('[data-rz]',el).forEach(b=>{ let armed=false; b.onclick=()=>{ if(!armed){ armed=true; b.textContent=ar?'تأكيد؟':'Confirm?'; b.style.color='var(--bad)'; setTimeout(()=>{ if(b.disabled) return; armed=false; b.textContent=ar?'امسح':'Reset'; b.style.color=''; },3500); return; }
      R.find(r=>r[0]===b.dataset.rz)[2](); save(); b.disabled=true; b.textContent='✔'; toast(ar?'تم المسح':'Reset done'); }; });
    $('#dxx',el).onclick=()=>{ closeSheet(); render(); }; }); }
function fxResetLevel(L){ (byLevel[L]||[]).forEach(w=>{ delete S.srs[w.id]; if(S.wrong) delete S.wrong[w.id]; }); Object.keys(S.units).forEach(k=>{ if(k.startsWith(L+'-')) delete S.units[k]; }); if(S.gates) Object.keys(S.gates).forEach(k=>{ if(k.startsWith(L+'-')) delete S.gates[k]; }); }

/* ---------- level page: details, free practice, word list, reset ---------- */
{ const _l=SCREENS.level; SCREENS.level=(m,L)=>{ _l(m,L); try{ const a=$('#glk',m); if(!a) return; const ar=FX(), ws=byLevel[L]||[], u=unitsOf(L), ud=u.filter((_,i)=>unitDone(L,i)).length, ln=ws.filter(w=>S.srs[w.id]).length, mk=ws.filter(w=>mastery(w.id)>=4).length,
      due=ws.filter(w=>S.srs[w.id]&&S.srs[w.id].d<=Date.now()).length, left=u.length-ud, mb=((S.mocks||{})[L]||[]).reduce((x,h)=>Math.max(x,h.score||0),0);
    a.insertAdjacentHTML('afterend',`<div class="card col mdet" style="gap:10px"><b>${ar?'عن هذا المستوى':'About this level'}</b>
      <div class="mfacts"><div><b class="num">${ud}/${u.length}</b><span>${ar?'وحدات منجزة':'units done'}</span></div><div><b class="num">${ln}/${ws.length}</b><span>${ar?'كلمات تعلّمتها':'words learned'}</span></div><div><b class="num">${mk}</b><span>${ar?'كلمات أتقنتها':'words mastered'}</span></div>
        <div><b class="num">${due}</b><span>${ar?'للمراجعة الآن':'due for review'}</span></div><div><b class="num">${left?'~'+left*5:'0'}</b><span>${ar?'دقيقة متبقية':'minutes left'}</span></div><div><b class="num">${mb||'–'}</b><span>${ar?'أفضل اختبار تجريبي':'best mock score'}</span></div></div>
      <div class="row"><button class="btn ghost sm grow" id="lfp">🎯 ${ar?'تدريب حر':'Free practice'}</button><button class="btn ghost sm grow" id="lwl">${ar?'قائمة الكلمات':'Word list'}</button><button class="btn ghost sm grow" id="lmk">考 ${ar?'اختبار تجريبي':'Mock exam'}</button></div>
      ${ud||ln?`<button class="fxlink" id="lrz" style="align-self:center">${ar?'أعد هذا المستوى من البداية':'Start this level over'}</button>`:''}</div>`);
    $('#lfp',m).onclick=()=>{ SFX.tap(); practiceSetup({src:'level',l:L,from:'level',fromArg:L}); }; $('#lwl',m).onclick=()=>{ SFX.tap(); go('dict',{l:L}); }; $('#lmk',m).onclick=()=>{ SFX.tap(); go('mock',{l:L}); };
    const rz=$('#lrz',m); if(rz) rz.onclick=()=>sheet(`<h2>${ar?`تعيد HSK ${L} من البداية؟`:`Start HSK ${L} over?`}</h2><p class="sub" style="margin:0">${ar?'تُمسح وحدات هذا المستوى وبواباته وذاكرة كلماته. تبقى نقاط الخبرة والعملات ودفتر الكلمات وبقية المستويات.':'This clears the units, gates and word memory of this level. XP, coins, your wordbook and the other levels stay.'}</p><div class="row"><button class="btn ghost grow" id="rn">${t('no')}</button><button class="btn red grow" id="ry">${ar?'أعده':'Start over'}</button></div>`,el=>{ $('#rn',el).onclick=closeSheet; $('#ry',el).onclick=()=>{ fxResetLevel(L); save(); closeSheet(); render(); toast(ar?'أُعيد المستوى':'Level reset'); }; });
  }catch(e){} }; }

/* ---------- word page: memory details, copy, share ---------- */
{ const _w=SCREENS.word; SCREENS.word=(m,id)=>{ const r0=_w(m,id); try{ const w=byId[id], p=$('.paper',m); if(!w||!p||route.name!=='word') return r0; const ar=FX(), r=S.srs[w.id], wr=(S.wrong||{})[w.id]||0;
    p.insertAdjacentHTML('afterend',`<div class="tmeta">${r?`<div class="row sub"><span class="grow">${ar?'درجة الحفظ':'Memory step'}</span><span class="lvl" aria-label="${r.b}/7">${[1,2,3,4,5,6,7].map(n=>`<i class="${n<=r.b?'on':''}"></i>`).join('')}</span></div>
      <div class="row sub"><span class="grow">${ar?'المراجعة القادمة':'Next review'}</span><span>${r.d<=Date.now()?(ar?'الآن':'Due now'):fxDay(r.d)}</span></div>`:`<div class="sub">${ar?'لم تتدرب على هذه الكلمة بعد.':'You have not practised this word yet.'}</div>`}
      ${wr?`<div class="row sub"><span class="grow">${ar?'مرات الخطأ':'Times missed'}</span><span class="num">${wr}</span></div>`:''}${w.fq&&w.fq<9999?`<div class="row sub"><span class="grow">${ar?'ترتيب الشيوع':'Frequency rank'}</span><span class="num">#${fmt(w.fq)}</span></div>`:''}
      <div class="row" style="gap:8px"><button class="btn ghost sm grow" id="wcp">${ar?'انسخ الكلمة':'Copy word'}</button><button class="btn ghost sm grow" id="wsh">${ar?'شارك':'Share'}</button>${w.l>0?`<button class="btn ghost sm grow" id="wpr">🎯 ${ar?'تدرّب':'Practise'}</button>`:''}</div></div>`);
    const txt=`${w.h} (${w.p}) – ${meaning(w,3)}`; $('#wcp',m).onclick=()=>copyText(txt);
    $('#wsh',m).onclick=()=>{ if(RN) RN.postMessage(JSON.stringify({type:'share',text:txt+' · Hanzi Path'})); else copyText(txt); };
    const pr=$('#wpr',m); if(pr) pr.onclick=()=>{ SFX.tap(); const pool=W.filter(x=>x.l<=Math.max(1,w.l)); route={name:'lesson',arg:{custom:1}}; render();
      runQuiz($('main'),{questions:['mean','listen','gap','tone','pinyin','build'].map(k=>k==='tone'?(hasTone(w.p)?{k,w,opts:toneOptions(w.p)}:null):k==='mean'||k==='listen'?{k,w,opts:shuffle([w,...pick(pool.filter(x=>x.id!==w.id&&x.h!==w.h&&meaning(x)!==meaning(w)),3)])}:canQ(k,w)?makeQ(k,w,pool):null).filter(Boolean),back:()=>go('word',w.id),onDone:()=>{ save(); route={name:'word',arg:w.id}; }}); };
  }catch(e){} return r0; }; }

/* ---------- home: quick actions ---------- */
{ const _h=SCREENS.home; SCREENS.home=(m,a)=>{ _h(m,a); try{ const g=$('.stats',m); if(!g) return; const ar=FX();
    g.insertAdjacentHTML('afterend',fxDoors([['search','🔍',ar?'بحث':'Search'],['practice','🎯',ar?'تدريب حر':'Practice'],['saved','★',ar?'المحفوظات':'Saved',bmCount()],['stats','📈',ar?'الإحصاءات':'Stats']])); fxDoorsBind(m);
  }catch(e){} }; }

/* ---------- Me: doors and more settings ---------- */
function applyPy(){ document.documentElement.classList.toggle('nopy',!!S.hidePy); }
applyPy();
{ const _me=SCREENS.me; SCREENS.me=(m,a)=>{ _me(m,a); try{ const ar=FX(), g=$('.statgrid',m), ns=$('#notifset',m);
    if(g) g.insertAdjacentHTML('afterend',fxDoors([['stats','📈',ar?'الإحصاءات':'Stats'],['saved','★',ar?'المحفوظات':'Saved',bmCount()],['search','🔍',ar?'بحث':'Search'],['help','?',ar?'المساعدة':'Help']]));
    const seg=(id,opts,cur)=>`<div class="seg" id="${id}">${opts.map(([v,l])=>`<button data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;
    if(ns){ const n=nset(); ns.insertAdjacentHTML('beforeend',`<label class="row sub" style="gap:8px"><span class="grow">${ar?'أو اختر وقتًا آخر':'Or pick another time'}</span><input class="fxsel num" type="time" id="rtm" value="${esc(n.time)}" aria-label="${ar?'وقت التذكير':'Reminder time'}"></label>`);
      ns.insertAdjacentHTML('afterend',`<h2>${ar?'التعلّم':'Learning'}</h2><div class="card col" style="gap:16px" id="fxset">
      <div><div class="sub">${ar?'عدد كلمات جلسة المراجعة':'Words per review session'}</div>${seg('rvn',[[5,'5'],[10,'10'],[15,'15'+(S.pro?'':' 🔒')],[20,'20'+(S.pro?'':' 🔒')]],fxRevN())}</div>
      <div><div class="sub">${ar?'البينيين في القوائم والجمل':'Pinyin in lists and sentences'}</div>${seg('hpy',[['0',ar?'إظهار':'Show'],['1',ar?'إخفاء':'Hide']],S.hidePy?'1':'0')}<div class="sub" style="margin-top:6px">${ar?'أخفِه لتختبر قراءتك للحروف. يبقى ظاهرًا في صفحة الكلمة وبعد الإجابة.':'Hide it to test your character reading. It still shows on the word page and after you answer.'}</div></div>
      <div><div class="sub">${ar?'نطق الكلمة تلقائيًا عند فتحها':'Speak a word when it opens'}</div>${seg('asy',[['1',t('on')],['0',t('off')]],S.autoSay===false?'0':'1')}</div>
      <div><div class="sub">${ar?'الاهتزاز عند اللمس':'Haptic feedback'}</div>${seg('hpt',[['1',t('on')],['0',t('off')]],S.haptics===false?'0':'1')}</div>
      <button class="btn ghost block" id="fxp">🎯 ${ar?'تدريب حر':'Free practice'}</button>
      <button class="btn ghost block" id="fxd">${ar?'إدارة البيانات: نسخ، استعادة، مسح جزئي':'Manage data: copy, restore, partial reset'}</button></div>`); }
    fxDoorsBind(m);
    const sb=(id,fn)=>$$(`#${id} button`,m).forEach(b=>b.onclick=()=>{ SFX.tap(); if(fn(b.dataset.v)===false) return; save(); $$(`#${id} button`,m).forEach(x=>x.setAttribute('aria-pressed',x===b)); });
    sb('rvn',v=>{ if(+v>10&&!S.pro){ paywall('review'); return false; } S.rn=+v; }); sb('hpy',v=>{ S.hidePy=v==='1'; applyPy(); }); sb('asy',v=>{ S.autoSay=v==='1'; }); sb('hpt',v=>{ S.haptics=v==='1'; if(S.haptics) haptic('medium'); });
    const rt=$('#rtm',m); if(rt) rt.onchange=()=>{ if(!/^\d\d:\d\d$/.test(rt.value)) return; nset().time=rt.value; save(); try{ scheduleNative(); }catch(e){} $$('#ntime button',m).forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===rt.value)); toast((ar?'التذكير اليومي: ':'Daily reminder: ')+rt.value); };
    const fd=$('#fxd',m); if(fd) fd.onclick=()=>{ SFX.tap(); dataSheet(); }; const fp=$('#fxp',m); if(fp) fp.onclick=()=>{ SFX.tap(); practiceSetup({from:'me'}); };
  }catch(e){} }; }

/* ---------- invite: a link to share on WhatsApp, WeChat or anywhere ----------
   The link opens the invite page (server/dashboard/hp.html on the kinzhal-teams Hosting site), which shows the code and
   the App Store button. WhatsApp: wa.me opens the app with the message ready. WeChat has no web share link, so the
   message is copied and WeChat is opened (weixin://) for the learner to paste it into a chat. */
const INVITE_BASE='https://kinzhal-teams.web.app/hp.html';
const inviteLink=()=>INVITE_BASE+'?c='+encodeURIComponent(S.refCode||'');
const inviteMsg=()=>isAr()?`تعلّم الصينية معي في «مسار هانزي» 🇨🇳\nدروس HSK بالعربية، وكتابة الحروف، ومحادثات عمل حقيقية.\nرمز الدعوة: ${S.refCode}\n${inviteLink()}`
  :`Learn Chinese with me on Hanzi Path 🇨🇳\nHSK lessons, character writing and real workplace conversations.\nInvite code: ${S.refCode}\n${inviteLink()}`;
function inviteCard(){ const ar=isAr(); return `<div class="invlink"><span class="grow" dir="ltr">${esc(inviteLink().replace(/^https:\/\//,''))}</span><button class="btn sm ghost" id="cp">${t('copy')}</button></div>
  <div class="row sub" style="gap:6px"><span>${ar?'رمز الدعوة':'Invite code'}</span><b class="num" dir="ltr" style="color:var(--text);letter-spacing:.08em">${esc(S.refCode)}</b></div>
  <div class="invbtns"><button class="btn sm invwa" id="iwa">💬 ${ar?'واتساب':'WhatsApp'}</button><button class="btn sm invwc" id="iwc">💬 ${ar?'وي تشات':'WeChat'}</button><button class="btn sm ghost" id="imo">${ar?'المزيد':'More'}</button></div>`; }
function inviteBind(m){ const ar=isAr(), cp=$('#cp',m); if(!cp) return;
  cp.onclick=()=>{ track('invite_share',{via:'copy'}); copyText(inviteLink()); };
  $('#iwa',m).onclick=()=>{ SFX.tap(); track('invite_share',{via:'whatsapp'}); openUrl('https://wa.me/?text='+encodeURIComponent(inviteMsg())); };
  $('#iwc',m).onclick=()=>{ SFX.tap(); track('invite_share',{via:'wechat'}); const msg=inviteMsg();
    try{ navigator.clipboard.writeText(msg).catch(()=>{}); }catch(e){}
    sheet(`<h2>${ar?'شارك في وي تشات':'Share on WeChat'}</h2><p class="sub" style="margin:0">${ar?'نسخنا رسالة الدعوة مع الرابط. افتح وي تشات، اختر المحادثة، ثم اضغط مطوّلًا على خانة الكتابة واختر «لصق».':'We copied the invite message with the link. Open WeChat, choose a chat, then press and hold the text box and tap Paste.'}</p>
      <div class="paper invmsg" dir="auto">${esc(msg).replace(/\n/g,'<br>')}</div>
      <button class="btn block invwc" id="iwo">${ar?'افتح وي تشات':'Open WeChat'}</button><button class="btn ghost block" id="iwx">${ar?'انسخ الرسالة مرة أخرى':'Copy the message again'}</button>`,el=>{
      $('#iwo',el).onclick=()=>{ closeSheet(); if(RN) RN.postMessage(JSON.stringify({type:'openUrl',url:'weixin://'})); else toast(ar?'افتح وي تشات في هاتفك والصق الرسالة':'Open WeChat on your phone and paste the message'); };
      $('#iwx',el).onclick=()=>copyText(msg); }); };
  $('#imo',m).onclick=async()=>{ SFX.tap(); track('invite_share',{via:'more'}); const msg=inviteMsg();
    if(RN) return RN.postMessage(JSON.stringify({type:'share',text:msg}));
    try{ if(navigator.share) return await navigator.share({text:msg}); }catch(e){ return; } copyText(msg); }; }
