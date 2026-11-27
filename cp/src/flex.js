/* ===== Flex: the controls and details around the core flows =====
   Global search, bookmarks (lessons / terms / questions), quiz tools (50/50, skip, leave, review), free practice,
   lesson menu, module details, statistics, extra settings, data export/import, help & FAQ.
   State: S.bm {l,t,q}, S.dx {date:xp}, S.tm {date:seconds}, S.hist [{t,e,k,p}], S.acc {n,r,se:{n,r},cy:{n,r}},
          S.last {k,i,s}, S.sq [recent searches], S.pn (term session size), S.hidePy, S.autoSay, S.remindM. */
ICON.search=svg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',18);
const FX=()=>isAr();

/* ---------- bookmarks ---------- */
const bmOf=()=>{ S.bm=S.bm||{}; ['l','t','q'].forEach(k=>S.bm[k]=S.bm[k]||{}); return S.bm; };
const bmHas=(kind,id)=>!!bmOf()[kind][id];
function bmToggle(kind,id){ const b=bmOf()[kind]; if(b[id]) delete b[id]; else b[id]=Date.now(); save(); try{ haptic('light'); }catch(e){} return !!b[id]; }
const bmBtn=(kind,id,cls='')=>`<button class="icon-btn bmb ${cls}" data-bm="${kind}:${esc(id)}" aria-pressed="${bmHas(kind,id)}" aria-label="${FX()?'حفظ في المحفوظات':'Save to bookmarks'}">${bmHas(kind,id)?'★':'☆'}</button>`;
function bmBind(root){ $$('[data-bm]',root).forEach(b=>b.onclick=e=>{ e.stopPropagation(); const j=b.dataset.bm.indexOf(':'), k=b.dataset.bm.slice(0,j), id=b.dataset.bm.slice(j+1); const on=bmToggle(k,id);
  $$(`[data-bm="${b.dataset.bm}"]`).forEach(x=>{ x.textContent=on?'★':'☆'; x.setAttribute('aria-pressed',on); }); toast(on?(FX()?'★ حُفظ في المحفوظات':'★ Saved'):(FX()?'أُزيل من المحفوظات':'Removed from saved')); }); }
const chips=(id,opts,cur)=>`<div class="chipsrow" id="${id}">${opts.map(([v,l])=>`<button class="chip fchip" data-v="${v}" aria-pressed="${String(v)===String(cur)}">${l}</button>`).join('')}</div>`;
const chipsBind=(root,id,fn)=>$$(`#${id} .fchip`,root).forEach(b=>b.onclick=()=>{ $$(`#${id} .fchip`,root).forEach(x=>x.setAttribute('aria-pressed',x===b)); SFX.tap(); fn(b.dataset.v); });
const plain=h=>{ const d=document.createElement('div'); d.innerHTML=h; return d.textContent; };
const fxDate=ts=>{ const d=new Date(ts), n=Math.round((new Date(today())-new Date(ymd(d)))/864e5); return n<=0?(FX()?'اليوم':'Today'):n===1?(FX()?'أمس':'Yesterday'):n<7?(FX()?`قبل ${n} أيام`:`${n} days ago`):d.toLocaleDateString(FX()?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{day:'numeric',month:'short'}); };
const minLbl=n=>FX()?`<span class="num">${n}</span> د`:`~${n} min`;
const readMin=l=>{ const txt=L(l,'a','e')+' '+(l.x||[]).map(d=>L(d,'a','e')).join(' '); return Math.max(1,Math.round(txt.split(/\s+/).length/150)+1); };

/* ---------- quiz tools: 50/50, skip for now, save; confirm before leaving; review at the end ---------- */
function quizTools(q,o){ const ar=FX(); return `<div class="qtools">${o.exam?'':`<button class="chip fchip" id="h5"${q._h?' disabled':''} aria-label="${ar?'احذف خيارين خاطئين':'Remove two wrong options'}">💡 50/50${S.pro?'':` · <span class="num">5</span> ${coinHTML}`}</button>`}${o.boss||o.last||q._sk?'':`<button class="chip fchip" id="sk">⏭ ${ar?'تخطَّ الآن':'Skip for now'}</button>`}<span class="grow"></span>${q.id?bmBtn('q',q.id):''}</div>`; }
function quizToolsBind(m,q,o){ bmBind(m); const h=$('#h5',m), sk=$('#sk',m); if(sk) sk.onclick=()=>{ if(m.dataset.lock) return; o.skip(); };
  if(h) h.onclick=()=>{ if(m.dataset.lock||q._h) return; if(!spend(5)) return; q._h=1; h.disabled=true; SFX.tap();
    shuffle(q.opts.map((x,j)=>x.ok?-1:j).filter(j=>j>=0)).slice(0,Math.max(1,q.opts.length-2)).forEach(j=>{ const b=$(`.opt[data-j="${j}"]`,m); if(b){ b.disabled=true; b.classList.add('dim'); } }); }; }
function quizLeave(quit,i,n){ const ar=FX(); sheet(`<h2>${ar?'تغادر الآن؟':'Leave now?'}</h2><p class="sub">${ar?`أجبت عن <span class="num">${i}</span> من <span class="num">${n}</span>. لن تُحتسب هذه الجولة.`:`You have answered ${i} of ${n}. This round will not count.`}</p>
  <div class="row"><button class="btn ghost grow" id="lv">${ar?'غادر':'Leave'}</button><button class="btn grow" id="st">${ar?'أكمل الجولة':'Keep going'}</button></div>`,el=>{ $('#st',el).onclick=()=>closeSheet(); $('#lv',el).onclick=()=>{ closeSheet(); quit(); }; }); }
function quizReview(m,log){ const box=$('.result',m); if(!box||!log||!log.length) return; const ar=FX(), bad=log.filter(e=>!e.ok).length;
  box.insertAdjacentHTML('beforeend',`<button class="btn ghost block" id="rvw">📋 ${ar?'راجع إجاباتك':'Review your answers'}${bad?` · <span class="num">${bad}</span> ${ar?'خطأ':'wrong'}`:''}</button>`);
  $('#rvw',box).onclick=()=>{ SFX.tap(); let f=bad?'bad':'all';
    const item=e=>{ const r=e.q.opts.find(o=>o.ok); return `<div class="rvi ${e.ok?'ok':'no'}"><div class="row" style="align-items:flex-start;gap:8px"><b class="rvm" aria-hidden="true">${e.ok?'✓':'✗'}</b><div class="grow"><div class="rvq">${e.q.q}</div>
      <div class="sub">${ar?'إجابتك':'Your answer'}: <bdi class="${e.ok?'rvok':'rvno'}">${e.pick.h}</bdi></div>${e.ok?'':`<div class="sub">${ar?'الصحيحة':'Correct'}: <bdi class="rvok">${r.h}</bdi></div>`}<div class="rvw sub">${e.q.why}</div></div>${e.q.id?bmBtn('q',e.q.id):''}</div></div>`; };
    sheet(`<div class="row"><h2 class="grow">📋 ${ar?'مراجعة الإجابات':'Answer review'}</h2><span class="sub num">${log.length-bad}/${log.length}</span></div>${chips('rvf',[['all',ar?'الكل':'All'],['bad',ar?'الأخطاء فقط':'Wrong only']],f)}<div class="col" id="rvl" style="gap:10px"></div><button class="btn block" id="rvx">${t('done')}</button>`,el=>{
      const draw=()=>{ const l=log.filter(e=>f==='all'||!e.ok); $('#rvl',el).innerHTML=l.length?l.map(item).join(''):`<div class="empty">${ar?'لا أخطاء. أحسنت!':'No mistakes. Well done!'}</div>`; bmBind(el); };
      chipsBind(el,'rvf',v=>{ f=v; draw(); }); $('#rvx',el).onclick=()=>closeSheet(); draw(); }); }; }

/* ---------- free practice: any module / track, chosen source and length, no hearts ---------- */
function practicePool(a){ const mods=a.k?[MOD[a.k]]:a.tr?TRACK(a.tr):MODS; let pool=[]; mods.filter(x=>x&&modFree(x)).forEach(x=>x.Q.forEach((q,j)=>pool.push([q,x,x.k+'#'+j])));
  const qa=S.qa||{}; if(a.src==='missed') pool=pool.filter(p=>qa[p[2]]&&qa[p[2]].w>0); if(a.src==='saved') pool=pool.filter(p=>bmHas('q',p[2])); if(a.src==='new') pool=pool.filter(p=>!qa[p[2]]); return pool; }
function practiceSetup(a){ a=Object.assign({src:'all',n:10},a||{}); const ar=FX();
  sheet(`<h2>🎯 ${ar?'تدريب حر':'Free practice'}</h2><p class="sub">${ar?'بلا قلوب ولا وحش: اختر الأسئلة وعددها، واحصل على الشرح بعد كل إجابة.':'No hearts, no boss: choose the questions and how many, and get the explanation after each answer.'}</p>
    <b>${ar?'الأسئلة':'Questions'}</b><div id="pso"></div><b>${ar?'العدد':'How many'}</b>${chips('psn',[[5,'5'],[10,'10'],[20,'20'],['all',ar?'الكل':'All']],a.n)}
    <button class="btn block" id="psg">${ar?'ابدأ':'Start'} ${fwdA()}</button>`,el=>{
    const cnt=src=>practicePool(Object.assign({},a,{src})).length;
    const drawSrc=()=>{ $('#pso',el).innerHTML=chips('pss',[['all',`${ar?'الكل':'All'} · ${cnt('all')}`],['new',`${ar?'لم أرها':'Unseen'} · ${cnt('new')}`],['missed',`${ar?'أخطأت فيها':'Missed'} · ${cnt('missed')}`],['saved',`★ ${ar?'المحفوظة':'Saved'} · ${cnt('saved')}`]],a.src); chipsBind(el,'pss',v=>{ a.src=v; upd(); }); };
    const upd=()=>{ const n=cnt(a.src), b=$('#psg',el); b.disabled=!n; b.innerHTML=n?`${ar?'ابدأ':'Start'} · <span class="num">${a.n==='all'?n:Math.min(n,+a.n)}</span> ${fwdA()}`:(ar?'لا أسئلة في هذه المجموعة':'No questions in this set'); };
    drawSrc(); chipsBind(el,'psn',v=>{ a.n=v==='all'?'all':+v; upd(); }); upd(); $('#psg',el).onclick=()=>{ closeSheet(); go('qpractice',a); }; }); }
SCREENS.qpractice=(m,a)=>{ a=a||{}; const ar=FX(), pool=practicePool(a), back=()=>a.k?go('module',a.k):a.from==='saved'?go('saved'):go('learn');
  if(!pool.length){ m.innerHTML=`<div class="qhead"><button class="icon-btn" id="qx" aria-label="${t('close')}">${ICON.close}</button></div><div class="empty">${ar?'لا أسئلة في هذه المجموعة بعد.':'No questions in this set yet.'}</div>`; $('#qx',m).onclick=back; return; }
  const qs=pick(pool,a.n==='all'?pool.length:(+a.n||10)).map(([q,x])=>qFrom(q,x));
  runQuiz(m,{qs,title:ar?'تدريب حر':'Free practice',onQuit:back,onDone:(r,n)=>{ addXP(r); save(); const p=r/n; if(p>=.8) confetti(50); p>=.6?SFX.win():SFX.bad();
    m.innerHTML=`<div class="result rise">${dragon(p>=.8?'cool':p>=.6?'happy':'sad',96)}<span class="eyebrow">🎯 ${ar?'تدريب حر':'Free practice'}</span><div class="big num">${Math.round(p*100)}%</div>
      <div class="kv"><div><span class="sub">${t('score')}</span><b class="num">${r}/${n}</b></div><div><span class="sub">${t('earned')}</span><b class="num">+${r}</b></div><div><span class="sub">${ar?'أخطاء':'Missed'}</span><b class="num">${n-r}</b></div></div>
      <div class="row" style="width:100%"><button class="btn ghost grow" id="ag">↺ ${t('again')}</button><button class="btn grow" id="dn">${t('done')} ✓</button></div></div>`;
    $('#ag',m).onclick=()=>go('qpractice',Object.assign({},a,{_r:Date.now()})); $('#dn',m).onclick=back; }}); };

/* ---------- lesson menu: jump to any lesson or step, restart, text size, report ---------- */
function lessonMenu(x,i,s,st,goStep){ const ar=FX(), l=x.L[i];
  const stepName=(q,j)=>q.t==='fun'?(ar?'استراحة مرح':'Fun break'):q.t==='check'?(ar?'فحص سريع':'Quick check'):q.xk?(ar?XK[q.xk][1]:XK[q.xk][2]):`${ar?'الشرح':'Explanation'} ${j+1}`;
  sheet(`<div class="row"><h2 class="grow">${esc(L(l,'ta','te'))}</h2><span class="sub">${minLbl(readMin(l))}</span></div>
    <b>${ar?'انتقل إلى جزء من هذا الدرس':'Jump to a part of this lesson'}</b><div class="chipsrow" id="lms">${st.map((q,j)=>`<button class="chip fchip" data-j="${j}" aria-pressed="${j===s}">${stepName(q,j)}</button>`).join('')}</div>
    <b>${ar?'دروس الوحدة':'Lessons in this module'}</b><div class="col" style="gap:6px">${x.L.map((y,j)=>`<button class="lrow${j===i?' cur':''}" data-i="${j}"><span class="sn num">${S.lq&&S.lq[lqId(x.k,j)]?'✓':j+1}</span><span class="grow">${esc(L(y,'ta','te'))}</span><span class="sub">${minLbl(readMin(y))}</span></button>`).join('')}</div>
    <b>${ar?'حجم النص':'Text size'}</b>${chips('lmf',[['1',ar?'عادي':'Standard'],['1.15',ar?'كبير':'Large'],['1.3',ar?'كبير جدًا':'Extra large']],String(+S.fs||1))}
    <div class="row"><button class="btn ghost grow" id="lmr">↺ ${ar?'أعد الدرس':'Restart lesson'}</button><button class="btn ghost grow" id="lmu">📋 ${ar?'ملخص الوحدة':'Summary'}</button></div>
    <button class="link" id="lmp" style="align-self:center">⚑ ${ar?'أبلغ عن خطأ في هذا الدرس':'Report a problem with this lesson'}</button>`,el=>{
    $$('#lms .fchip',el).forEach(b=>b.onclick=()=>{ closeSheet(); goStep(i,+b.dataset.j); });
    $$('.lrow',el).forEach(b=>b.onclick=()=>{ closeSheet(); goStep(+b.dataset.i,0); });
    chipsBind(el,'lmf',v=>{ S.fs=+v; save(); applyTextSize(); });
    $('#lmr',el).onclick=()=>{ closeSheet(); goStep(i,0); }; $('#lmu',el).onclick=()=>{ closeSheet(); go('msum',x.k); };
    $('#lmp',el).onclick=()=>{ reportQ('L:'+lqId(x.k,i)); closeSheet(); }; }); }

/* ---------- term details and filters ---------- */
function termMeta(w){ const ar=FX(), r=S.srs[w.id], rel=TERMS.filter(o=>o.id!==w.id&&o.mod===w.mod&&[...w.h].some(c=>o.h.includes(c))).slice(0,5);
  return `<div class="tmeta">${r?`<div class="row sub"><span class="grow">${ar?'مستوى الحفظ':'Memory level'}</span><span class="lvl" aria-label="${r.b}/7">${[1,2,3,4,5,6,7].map(n=>`<i class="${n<=r.b?'on':''}"></i>`).join('')}</span></div>
    <div class="row sub"><span class="grow">${ar?'المراجعة القادمة':'Next review'}</span><span>${r.d<=Date.now()?(ar?'الآن':'Due now'):new Date(r.d).toLocaleDateString(ar?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{day:'numeric',month:'short'})}</span></div>`:`<div class="sub">${ar?'لم تتدرب على هذا المصطلح بعد.':'You have not practised this term yet.'}</div>`}
    <div class="row sub"><span class="grow">${ar?'عدد الحروف':'Characters'}</span><span class="num">${[...w.h].length}</span></div>
    ${rel.length?`<div class="sub">${ar?'مصطلحات قريبة':'Related terms'}</div><div class="chipsrow">${rel.map(o=>`<button class="chip fchip han" data-rt="${o.id}">${esc(o.h)}</button>`).join('')}</div>`:''}
    <button class="btn ghost sm" id="tcp" style="align-self:flex-start">⧉ ${ar?'انسخ المصطلح':'Copy term'}</button></div>`; }
function termMetaBind(el,w){ $$('[data-rt]',el).forEach(b=>b.onclick=()=>termSheet(byId[b.dataset.rt])); const c=$('#tcp',el); if(c) c.onclick=()=>copyText(`${w.h} (${w.p}) – ${mean(w)}`); }
function copyText(s){ const ok=()=>toast(FX()?'نُسخ ✓':'Copied ✓'); try{ navigator.clipboard.writeText(s).then(ok,()=>toast(s)); }catch(e){ toast(s); } }
function termFilters(){ const ar=FX(); return `<div class="row" style="gap:8px;align-items:center">${chips('tst',[['all',ar?'الكل':'All'],['new',ar?'جديدة':'New'],['learned',ar?'تعلّمتها':'Learned'],['due',ar?'للمراجعة':'Due'],['saved',ar?'★ المحفوظة':'★ Saved']],'all')}</div>
  <label class="row sub" style="gap:8px"><span>${ar?'الترتيب':'Sort'}</span><select class="field sm" id="tso" aria-label="${ar?'الترتيب':'Sort'}"><option value="def">${ar?'ترتيب المنهج':'Course order'}</option><option value="py">${ar?'البينيين (أ–ي)':'Pinyin (A–Z)'}</option><option value="mean">${ar?'المعنى (أ–ي)':'Meaning (A–Z)'}</option><option value="len">${ar?'الأقصر أولًا':'Shortest first'}</option></select></label>`; }
function termFiltersBind(m,fn){ let a='all', b='def'; chipsBind(m,'tst',v=>{ a=v; fn(a,b); }); const so=$('#tso',m); if(so) so.onchange=()=>{ b=so.value; fn(a,b); }; }
const termStatus=(w,f)=>f==='all'||(f==='new'?!S.srs[w.id]:f==='learned'?!!S.srs[w.id]:f==='due'?!!(S.srs[w.id]&&S.srs[w.id].d<=Date.now()):bmHas('t',w.id));
function termSort(list,s){ if(s==='def') return list; const l=list.slice(), n=x=>x.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  if(s==='py') l.sort((a,b)=>n(a.p).localeCompare(n(b.p))); if(s==='mean') l.sort((a,b)=>mean(a).localeCompare(mean(b),FX()?'ar':'en')); if(s==='len') l.sort((a,b)=>[...a.h].length-[...b.h].length); return l; }

/* ---------- global search ---------- */
const fxNorm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0655\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ');
let FX_IDX=null;
function fxIndex(){ if(FX_IDX) return FX_IDX; const I=[]; const add=(ty,o)=>{ o.ty=ty; o.n=fxNorm([o.a,o.e,o.x||''].join(' ')); I.push(o); };
  [['stats','📊','الإحصاءات','Statistics','تقدم سلسلة دقة وقت'],['saved','★','المحفوظات','Saved items','bookmarks favourites مفضلة'],['help','❓','المساعدة والأسئلة الشائعة','Help and FAQ','support contact subscription اشتراك دعم'],['exam','📝','الاختبار التجريبي','Mock exam','امتحان test'],
   ['certs','🎓','الشهادات','Certificates',''],['careers','🧭','المسارات المهنية','Career paths','وظيفة مقابلة interview job'],['tutor','🐉','المعلّم الذكي','AI tutor','اسأل ask'],['weak','🎯','نقاط الضعف','Weak spots','أخطاء mistakes'],['talk','💬','محادثات العمل','Workplace conversations','صينية chinese'],
   ['me','⚙️','الإعدادات','Settings','لغة سمة صوت تذكير حجم النص language theme sound reminder text size music'],['festivals','🏮','التقويم الصيني','Chinese calendar','festival عيد']].forEach(([r,ic,a,e,x])=>{ if(SCREENS[r]) add('app',{ic,a,e,x,run:()=>go(r)}); });
  MODS.forEach(x=>{ add('mod',{ic:x.ic,a:x.ar,e:x.en,x:x.zh+' '+x.py+' '+x.sa+' '+x.se,sa:x.sa,se:x.se,lock:()=>!modFree(x),run:()=>go('module',x.k)});
    x.L.forEach((l,i)=>add('les',{ic:x.ic,a:l.ta,e:l.te,x:l.a+' '+l.e+' '+(l.x||[]).map(d=>d.a+' '+d.e).join(' '),sa:x.ar+' · '+(i+1),se:x.en+' · '+(i+1),lock:()=>!modFree(x),run:()=>go('lesson',{k:x.k,i})})); });
  TERMS.forEach(w=>add('term',{ic:w.h,a:w.ar,e:w.en,x:w.h+' '+w.p,sa:w.p,se:w.p,han:1,run:()=>termSheet(w)}));
  CODE_LABS.forEach(l=>add('lab',{ic:'{ }',a:l.ar,e:l.en,x:l.zh+' '+l.pa+' '+l.pe,sa:MOD[l.mod].ar,se:MOD[l.mod].en,lock:()=>!labFree(l),run:()=>openCodeLab(l.k)}));
  [['phish','🎣'],['logs','📜'],['review','🔍'],['ctf','🗝️'],['fw','🧱'],['pw','🔐']].forEach(([k,ic])=>add('lab',{ic,a:T.ar[k],e:T.en[k],x:T.ar[k+'B']+' '+T.en[k+'B'],sa:T.ar[k+'B'],se:T.en[k+'B'],run:()=>openLab(k)}));
  TALK.forEach(d=>d.scenes.forEach(sc=>add('talk',{ic:'💬',a:sc.ar,e:sc.en,x:sc.zh+' '+sc.sa+' '+sc.se,sa:sc.sa,se:sc.se,run:()=>go('talk',{d:d.k})})));
  return FX_IDX=I; }
const FX_TY=[['all','الكل','All'],['les','الدروس','Lessons'],['term','المصطلحات','Terms'],['lab','المختبرات','Labs'],['mod','الوحدات','Modules'],['talk','المحادثات','Conversations'],['app','التطبيق','App']];
SCREENS.search=(m,arg)=>{ const ar=FX(); let q=(arg&&arg.q)||S._sq||'', f='all', tm=null;
  m.insertAdjacentHTML('beforeend',`<div class="row"><button class="icon-btn" id="bk" aria-label="${t('back')}">${backIcon()}</button><input class="field grow" id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="${ar?'ابحث في الدروس والمصطلحات والمختبرات':'Search lessons, terms and labs'}" aria-label="${ar?'بحث':'Search'}" value="${esc(q)}"></div>
    ${chips('sf',FX_TY.map(([v,a,e])=>[v,ar?a:e]),f)}<div id="sr" class="col" style="gap:8px"></div>`);
  const sr=$('#sr',m), inp=$('#sq',m);
  const row=(o,j)=>`<button class="srow${o.lock&&o.lock()?' locked':''}" data-j="${j}"><span class="sic${o.han?' han':''}" aria-hidden="true">${esc(o.ic)}</span><div class="grow"><b>${esc(ar?o.a:o.e)}</b>${(ar?o.sa:o.se)?`<div class="sub"${o.han?' dir="ltr" style="text-align:start"':''}>${esc(ar?o.sa:o.se)}</div>`:''}</div>${o.lock&&o.lock()?`<span class="tag lock">${ICON.lock}</span>`:'<span aria-hidden="true">›</span>'}</button>`;
  let shown=[];
  const draw=()=>{ S._sq=q; const nq=fxNorm(q).trim(); shown=[];
    if(nq.length<2){ const rec=(S.sq||[]).slice(0,6), sug=ar?['التشفير','حقن SQL','Git','التصيد','الخوارزميات','السحابة']:['encryption','SQL injection','Git','phishing','algorithms','cloud'];
      sr.innerHTML=`${rec.length?`<div class="row"><b class="grow">${ar?'عمليات بحث سابقة':'Recent searches'}</b><button class="link" id="scl">${ar?'امسح':'Clear'}</button></div><div class="chipsrow">${rec.map(x=>`<button class="chip fchip" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}
        <b>${ar?'جرّب':'Try'}</b><div class="chipsrow">${sug.map(x=>`<button class="chip fchip" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div>
        <div class="empty">${ar?'اكتب حرفين على الأقل. يبحث في كل الدروس، و2,400 مصطلح صيني، والمختبرات والمحادثات، بالعربية أو الإنجليزية أو الصينية أو البينيين.':'Type at least two letters. Searches every lesson, 2,400 Chinese terms, labs and conversations, in Arabic, English, Chinese or pinyin.'}</div>`;
      $$('[data-q]',sr).forEach(b=>b.onclick=()=>{ q=inp.value=b.dataset.q; draw(); }); const c=$('#scl',sr); if(c) c.onclick=()=>{ S.sq=[]; save(); draw(); }; return; }
    const words=nq.split(' ').filter(Boolean), hit=fxIndex().filter(o=>words.every(w=>o.n.includes(w)));
    const tn=fxNorm, score=o=>{ const tt=tn((ar?o.a:o.e)+' '+(o.han?o.ic:'')); return tt.startsWith(nq)?0:tt.includes(nq)?1:2; }; hit.sort((a,b)=>score(a)-score(b));
    if(!hit.length){ sr.innerHTML=`<div class="empty">${ar?'لا نتائج. جرّب كلمة أقصر أو بلغة أخرى.':'No results. Try a shorter word or another language.'}</div>`; return; }
    let h='';
    FX_TY.slice(1).forEach(([ty,a,e])=>{ if(f!=='all'&&f!==ty) return; const g=hit.filter(o=>o.ty===ty); if(!g.length) return; const lim=f==='all'?5:60, part=g.slice(0,lim);
      h+=`<div class="row"><b class="grow">${ar?a:e}</b><span class="sub num">${g.length}</span></div>`+part.map(o=>row(o,shown.push(o)-1)).join('')+(g.length>lim?`<button class="link" data-more="${ty}" style="align-self:flex-start">${ar?`اعرض كل النتائج (${g.length})`:`Show all ${g.length}`}</button>`:''); });
    sr.innerHTML=h||`<div class="empty">${ar?'لا نتائج في هذا القسم.':'Nothing in this section.'}</div>`;
    $$('[data-more]',sr).forEach(b=>b.onclick=()=>{ f=b.dataset.more; $$('#sf .fchip',m).forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===f)); draw(); window.scrollTo(0,0); }); };
  sr.onclick=e=>{ const b=e.target.closest('.srow'); if(!b) return; const o=shown[+b.dataset.j]; SFX.tap(); const s=q.trim(); if(s){ S.sq=[s].concat((S.sq||[]).filter(x=>x!==s)).slice(0,8); save(); }
    if(o.lock&&o.lock()) return paywall('search'); o.run(); };
  inp.oninput=()=>{ q=inp.value; clearTimeout(tm); tm=setTimeout(draw,140); }; chipsBind(m,'sf',v=>{ f=v; draw(); });
  $('#bk',m).onclick=()=>goBack('home'); draw(); if(!q) setTimeout(()=>{ try{ inp.focus(); }catch(e){} },60); };

/* ---------- saved items ---------- */
SCREENS.saved=(m,arg)=>{ const ar=FX(); let tab=(arg&&arg.tab)||S._svT||'l'; const B=bmOf(), n=k=>Object.keys(B[k]).length;
  m.insertAdjacentHTML('beforeend',`${topbar()}<div class="row"><button class="icon-btn" id="bk" aria-label="${t('back')}">${backIcon()}</button><div class="grow"><span class="eyebrow">${t('profile')}</span><h1>★ ${ar?'المحفوظات':'Saved'}</h1></div></div>
    <div class="seg" id="svt">${[['l',ar?'دروس':'Lessons'],['t',ar?'مصطلحات':'Terms'],['q',ar?'أسئلة':'Questions']].map(([k,l])=>`<button data-v="${k}" aria-pressed="${k===tab}">${l} · <span class="num">${n(k)}</span></button>`).join('')}</div><div id="svl" class="col" style="gap:8px"></div>`);
  const box=$('#svl',m), by=k=>Object.entries(B[k]).sort((a,b)=>b[1]-a[1]);
  const empty=(a,e)=>`<div class="empty">${ar?a:e}</div>`;
  const draw=()=>{ S._svT=tab;
    if(tab==='l'){ const l=by('l').map(([id,ts])=>{ const [k,i]=id.split('#'), x=MOD[k]; return x&&x.L[+i]?{id,ts,x,i:+i}:null; }).filter(Boolean);
      box.innerHTML=l.length?l.map(o=>`<div class="row svrow"><button class="srow grow" data-go="${o.id}"><span class="sic" aria-hidden="true">${o.x.ic}</span><div class="grow"><b>${esc(L(o.x.L[o.i],'ta','te'))}</b><div class="sub">${esc(L(o.x))} · ${fxDate(o.ts)}</div></div></button>${bmBtn('l',o.id)}</div>`).join(''):empty('لا دروس محفوظة. اضغط ☆ أعلى أي درس لحفظه هنا.','No saved lessons. Tap ☆ at the top of any lesson to keep it here.'); }
    if(tab==='t'){ const l=by('t').map(([id,ts])=>byId[id]?{w:byId[id],ts}:null).filter(Boolean);
      box.innerHTML=l.length?`<button class="btn block" id="svp">🎯 ${ar?'تدرّب على المحفوظة':'Practise saved terms'} · <span class="num">${l.length}</span></button>`+l.map(o=>`<div class="row svrow"><button class="term-row grow" data-id="${o.w.id}"><span class="h">${esc(o.w.h)}</span><div class="grow"><div class="py" style="font-size:13px">${esc(o.w.p)}</div><div>${esc(mean(o.w))}</div></div></button>${bmBtn('t',o.w.id)}</div>`).join(''):empty('لا مصطلحات محفوظة. افتح أي مصطلح واضغط ☆.','No saved terms. Open any term and tap ☆.'); }
    if(tab==='q'){ const l=by('q').map(([id,ts])=>{ const r=qAt(id); return r?{id,ts,q:r[0],x:r[1]}:null; }).filter(Boolean);
      box.innerHTML=l.length?`<button class="btn block" id="svq">🎯 ${ar?'تدرّب على المحفوظة':'Practise saved questions'} · <span class="num">${l.length}</span></button>`+l.map(o=>`<div class="row svrow"><button class="srow grow" data-q="${o.id}"><span class="sic" aria-hidden="true">${o.x.ic}</span><div class="grow"><b>${inl(L(o.q,'qa','qe'))}</b><div class="sub">${esc(L(o.x))}</div></div></button>${bmBtn('q',o.id)}</div>`).join(''):empty('لا أسئلة محفوظة. اضغط ☆ على أي سؤال أثناء الاختبار.','No saved questions. Tap ☆ on any question during a quiz.'); }
    bmBind(box);
    $$('[data-go]',box).forEach(b=>b.onclick=()=>{ const [k,i]=b.dataset.go.split('#'); SFX.tap(); modFree(MOD[k])?go('lesson',{k,i:+i}):paywall('saved'); });
    $$('.term-row',box).forEach(b=>b.onclick=()=>{ SFX.tap(); termSheet(byId[b.dataset.id]); });
    $$('[data-q]',box).forEach(b=>b.onclick=()=>{ SFX.tap(); const [q,x]=qAt(b.dataset.q); sheet(`<span class="eyebrow">${x.ic} ${esc(L(x))}</span><h2>${inl(L(q,'qa','qe'))}</h2><div class="card col" style="gap:6px"><b class="rvok">✓ ${inl(ar?q.o[0][0]:q.o[0][1])}</b><div class="sub" style="color:var(--text)">${inl(L(q,'wa','we'))}</div></div><button class="btn block" id="sx">${t('done')}</button>`,el=>$('#sx',el).onclick=()=>closeSheet()); });
    const sp=$('#svp',box); if(sp) sp.onclick=()=>go('practice',{ids:by('t').map(x=>+x[0])}); const sq=$('#svq',box); if(sq) sq.onclick=()=>go('qpractice',{src:'saved',n:'all',from:'saved'}); };
  $$('#svt button',m).forEach(b=>b.onclick=()=>{ tab=b.dataset.v; $$('#svt button',m).forEach(x=>x.setAttribute('aria-pressed',x===b)); SFX.tap(); draw(); });
  $('#bk',m).onclick=()=>goBack('me'); draw(); };

/* ---------- statistics: recorded as you learn ---------- */
{ const _ax=addXP; addXP=function(n){ const r=_ax.apply(this,arguments); try{ S.dx=S.dx||{}; const d=today(); S.dx[d]=(S.dx[d]||0)+n; S.bestStreak=Math.max(S.bestStreak||0,S.streak||0); save(); }catch(e){} return r; };
  const _qm=qMark; qMark=function(q,ok){ try{ const A=S.acc=S.acc||{n:0,r:0}; A.n++; if(ok) A.r++; const tr=q&&q.mod&&q.mod.tr; if(tr){ const B=A[tr]=A[tr]||{n:0,r:0}; B.n++; if(ok) B.r++; } }catch(e){} return _qm.apply(this,arguments); };
  const _tk=track; track=function(ev,p){ try{ if(['quiz','module_done','lab_done','talk_done','gate_pass','daily_done','game'].includes(ev)){ S.hist=S.hist||[]; S.hist.unshift({t:Date.now(),e:ev,k:(p&&(p.k||p.scene||p.tr))||'',p:p&&(p.p!=null?p.p:p.score)}); S.hist.length=Math.min(S.hist.length,80); } }catch(e){} return _tk.apply(this,arguments); };
  let tick=0; setInterval(()=>{ if(document.hidden||!S.lang) return; S.tm=S.tm||{}; const d=today(); S.tm[d]=(S.tm[d]||0)+15; if(++tick%4===0) save(); },15000); }
const fxDur=s=>{ const m=Math.round(s/60), N=v=>`<span class="num">${v}</span>`; return m<60?`${N(m)} ${FX()?'د':'min'}`:`${N(Math.floor(m/60))} ${FX()?'س':'h'} ${N(m%60)} ${FX()?'د':'min'}`; };
SCREENS.stats=m=>{ const ar=FX(), dx=S.dx||{}, tm=S.tm||{}, A=S.acc||{n:0,r:0}; let span=14, trk=S.focus==='cy'?'cy':'se';
  const xpOf=d=>dx[d]||((S.days||{})[d]?1:0), dayAt=n=>ymd(new Date(Date.now()-n*864e5));
  const totalT=Object.values(tm).reduce((a,b)=>a+b,0), activeDays=new Set(Object.keys(dx).concat(Object.keys(S.days||{}))).size;
  const pct=(r,n)=>n?Math.round(r/n*100)+'%':'–';
  const wk=ar?['ح','ن','ث','ر','خ','ج','س']:['S','M','T','W','T','F','S'], end=new Date(), pad=6-end.getDay(), cells=[];
  for(let i=34-pad;i>=-pad;i--){ const d=dayAt(i), x=xpOf(d); cells.push(i<0?'<i class="fut"></i>':`<i class="l${x<=0?0:x<S.goal*.5?1:x<S.goal?2:3}${i===0?' now':''}" title="${d}"></i>`); }
  const boxes=[1,2,3,4,5,6,7].map(b=>Object.values(S.srs).filter(r=>r.b===b).length), bmax=Math.max(1,...boxes);
  const HN={quiz:['⚔️','قتال وحش','Boss fight'],module_done:['🏁','أكملت وحدة','Module finished'],lab_done:['⌨️','مختبر كود','Code lab'],talk_done:['💬','محادثة','Conversation'],gate_pass:['👑','بوابة فصل','Chapter gate'],daily_done:['🧩','التحدي اليومي','Daily challenge'],game:['🎮','لعبة','Game']};
  const hname=h=>{ const x=MOD[h.k], l=CODE_LABS.find(c=>c.k===h.k); return x?L(x):l?L(l):h.k&&T[S.lang||'en'][h.k]?t(h.k):''; };
  m.insertAdjacentHTML('beforeend',`${topbar()}<div class="row"><button class="icon-btn" id="bk" aria-label="${t('back')}">${backIcon()}</button><div class="grow"><span class="eyebrow">${t('profile')}</span><h1>📊 ${ar?'الإحصاءات':'Statistics'}</h1></div></div>
  <div class="grid2"><div class="stat"><b class="num">🔥 ${S.streak}</b><span>${ar?'السلسلة الحالية (أيام)':'Current streak (days)'}</span></div><div class="stat"><b class="num">${Math.max(S.bestStreak||0,S.streak)}</b><span>${ar?'أطول سلسلة':'Longest streak'}</span></div>
    <div class="stat"><b class="num">${fmt(S.xp)}</b><span>${ar?'مجموع نقاط الخبرة':'Total XP'}</span></div><div class="stat"><b class="num">${activeDays}</b><span>${ar?'أيام نشطة':'Active days'}</span></div>
    <div class="stat"><b>${fxDur(totalT)}</b><span>${ar?'وقت التعلّم':'Time learning'}</span></div><div class="stat"><b class="num">${pct(A.r,A.n)}</b><span>${ar?'دقة الإجابات':'Answer accuracy'} · <span class="num">${fmt(A.n)}</span></span></div></div>
  <div class="card col" style="gap:10px"><div class="row"><b class="grow">${ar?'آخر 5 أسابيع':'Last 5 weeks'}</b><span class="callegend sub">${ar?'أقل':'Less'} <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i> ${ar?'أكثر':'More'}</span></div>
    <div class="cal" dir="ltr" aria-hidden="true">${wk.map(d=>`<span>${d}</span>`).join('')}${cells.join('')}</div><div class="sub">${ar?`اللون الأغمق = بلغت هدفك اليومي (${S.goal} نقطة).`:`Darkest = you reached your daily goal (${S.goal} XP).`}</div></div>
  <div class="card col" style="gap:10px"><div class="row"><b class="grow">${ar?'نقاط الخبرة يوميًا':'XP per day'}</b></div>${chips('sxs',[[7,ar?'7 أيام':'7 days'],[14,ar?'14 يومًا':'14 days'],[30,ar?'30 يومًا':'30 days']],span)}<div id="sxc"></div></div>
  <div class="card col" style="gap:10px"><b>${ar?'الدقة حسب المسار':'Accuracy by track'}</b>${['se','cy'].map(k=>{ const B=A[k]||{n:0,r:0}; return `<div class="row"><span class="grow">${TRK[k].ic} ${TRK[k].name()}</span><span class="sub num">${B.r}/${B.n}</span><b class="num" style="min-width:3.2em;text-align:end">${pct(B.r,B.n)}</b></div><div class="bar ${k}"><i style="width:${B.n?B.r/B.n*100:0}%"></i></div>`; }).join('')}
    <div class="sub">${ar?'تُحسب من الآن فصاعدًا: قتال الوحوش والاختبارات والتدريب الحر.':'Counted from now on: boss fights, exams and free practice.'}</div></div>
  <div class="card col" style="gap:10px"><div class="row"><b class="grow">${ar?'تقدّم الوحدات':'Module progress'}</b></div><div class="seg" id="smt">${['se','cy'].map(k=>`<button data-v="${k}" aria-pressed="${k===trk}">${TRK[k].ic} ${TRK[k].name()}</button>`).join('')}</div><div id="smm" class="col" style="gap:6px"></div></div>
  <div class="card col" style="gap:10px"><div class="row"><b class="grow">中 ${ar?'ذاكرة المصطلحات':'Term memory'}</b><span class="sub"><span class="num">${Object.keys(S.srs).length}</span>/<span class="num">${TERMS.length}</span> · ${ar?'للمراجعة':'due'} <span class="num">${dueIds().length}</span></span></div>
    <div class="bars sm" dir="ltr">${boxes.map((n,j)=>`<div><span class="num">${n||''}</span><i style="height:${n/bmax*100}%"></i><em class="num">${j+1}</em></div>`).join('')}</div><div class="sub">${ar?'المستوى 1 = جديد، 7 = راسخ في الذاكرة.':'Level 1 = new, 7 = firmly remembered.'}</div></div>
  <div class="card col" style="gap:8px"><b>${ar?'المختبرات والمحادثات':'Labs and conversations'}</b>
    ${[['⌨️',ar?'مختبرات الكود':'Code labs',Object.keys(S.labs).length,CODE_LABS.length],['🎣',t('phish'),secSolved('phish'),PHISH.length],['📜',t('logs'),secSolved('logs'),LOGS.length],['🔍',t('review'),secSolved('review'),REVIEW.length],['🗝️',t('ctf'),secSolved('ctf'),CTF.length],['💬',ar?'المحادثات':'Conversations',Object.keys(S.talk||{}).length,TALK.reduce((a,d)=>a+d.scenes.length,0)]]
      .map(([ic,l,a,b])=>`<div class="row"><span class="grow">${ic} ${l}</span><span class="num">${a}/${b}</span></div><div class="bar"><i style="width:${Math.min(100,a/b*100)}%"></i></div>`).join('')}</div>
  <div class="card col" style="gap:8px"><b>${ar?'النشاط الأخير':'Recent activity'}</b>${(S.hist||[]).length?(S.hist||[]).slice(0,15).map(h=>{ const K=HN[h.e]||['•',h.e,h.e]; return `<div class="row"><span aria-hidden="true">${K[0]}</span><div class="grow"><b>${ar?K[1]:K[2]}</b>${hname(h)?`<div class="sub">${esc(hname(h))}</div>`:''}</div>${h.e==='quiz'&&h.p!=null?`<span class="num">${Math.round(h.p*100)}%</span>`:''}<span class="sub">${fxDate(h.t)}</span></div>`; }).join('<hr>'):`<div class="sub">${ar?'سيظهر هنا ما تنجزه: الوحوش والوحدات والمختبرات والمحادثات.':'What you finish shows up here: bosses, modules, labs and conversations.'}</div>`}</div>`);
  const chart=()=>{ const ds=[]; for(let i=span-1;i>=0;i--) ds.push(dayAt(i)); const mx=Math.max(S.goal,...ds.map(d=>dx[d]||0)), sum=ds.reduce((a,d)=>a+(dx[d]||0),0);
    $('#sxc',m).innerHTML=`<div class="bars${span>14?' dense':''}" dir="ltr" style="--goal:${S.goal/mx*100}%">${ds.map(d=>{ const v=dx[d]||0; return `<div><span class="num">${span<=14&&v?v:''}</span><i class="${v>=S.goal?'hit':''}" style="height:${v/mx*100}%"></i><em class="num">${span<=14||+d.slice(8)%5===0?+d.slice(8):''}</em></div>`; }).join('')}</div>
      <div class="row sub"><span class="grow">${ar?'المجموع':'Total'}: <b class="num">${fmt(sum)}</b></span><span>${ar?'المتوسط اليومي':'Daily average'}: <b class="num">${Math.round(sum/span)}</b></span></div>`; };
  const mods=()=>{ $('#smm',m).innerHTML=TRACK(trk).map(x=>{ const s=S.mods[x.k]||{}, tn=x.T.filter((w,j)=>S.srs[1000+x.i*100+j]).length;
    return `<button class="srow" data-k="${x.k}"><span class="sic" aria-hidden="true">${x.ic}</span><div class="grow"><b>${esc(L(x))}</b><div class="sub">${ar?'الخطوات':'Steps'} <span class="num">${modStepsDone(x.k)}/4</span> · ${ar?'الوحش':'Boss'} <span class="num">${s.Qb!=null?Math.round(s.Qb*100)+'%':'–'}</span> · 中 <span class="num">${tn}/${x.T.length}</span></div><div class="bar ${trk}" style="margin-top:4px"><i style="width:${modStepsDone(x.k)*25}%"></i></div></div>${s.done?'<span class="tag ok">✓</span>':modFree(x)?'':`<span class="tag lock">${ICON.lock}</span>`}</button>`; }).join('');
    $$('#smm .srow',m).forEach(b=>b.onclick=()=>{ SFX.tap(); const x=MOD[b.dataset.k]; modFree(x)?go('module',x.k):paywall('stats'); }); };
  chipsBind(m,'sxs',v=>{ span=+v; chart(); }); $$('#smt button',m).forEach(b=>b.onclick=()=>{ trk=b.dataset.v; $$('#smt button',m).forEach(x=>x.setAttribute('aria-pressed',x===b)); SFX.tap(); mods(); });
  $('#bk',m).onclick=()=>goBack('me'); chart(); mods(); };

/* ---------- help, FAQ, subscription ---------- */
const FAQ=[
 ['كيف أبدأ؟','How do I start?','اختر مسارًا من «تعلّم»، وافتح أول وحدة. كل وحدة: دروس قصيرة، ثم قتال وحش (اختبار)، ثم المصطلحات الصينية، ثم حوار. أكمل الأربعة لتنهي الوحدة.','Pick a track under Learn and open the first module. Each module has short lessons, a boss fight (the quiz), the Chinese terms and a dialogue. Finish all four to complete the module.'],
 ['ما الذي أحصل عليه مجانًا؟','What is free?','أول 3 وحدات في كل مسار، وأول 3 مختبرات كود لكل مسار، وأول 3 جولات في مختبرات الأمن، واختبار تجريبي واحد يوميًا، وأول محادثة في كل مجال.','The first 3 modules of each track, the first 3 code labs per track, the first 3 rounds of each security lab, one mock exam a day and the first conversation in each field.'],
 ['ماذا يضيف PRO؟','What does PRO add?','كل الوحدات الـ24 والمختبرات والمحادثات، واختبارات بلا حد، وبلا إعلانات، ورسائل أكثر مع المعلّم الذكي، وبتات أكثر بمرة ونصف.','All 24 modules, every lab and conversation, unlimited exams, no ads, more AI tutor messages and 1.5× bits.'],
 ['كيف ألغي الاشتراك أو أديره؟','How do I cancel or manage my subscription?','الاشتراك يُدار من حسابك في Apple. اضغط «إدارة الاشتراك» أدناه، أو افتح الإعدادات في الآيفون ثم اسمك ثم الاشتراكات. الإلغاء يسري في نهاية الفترة المدفوعة.','Subscriptions are managed in your Apple account. Tap Manage subscription below, or open iPhone Settings, your name, then Subscriptions. Cancelling takes effect at the end of the paid period.'],
 ['اشتريت PRO ولا يظهر.','I bought PRO but it does not show.','اضغط «استعادة المشتريات» أدناه وأنت مسجّل بنفس حساب Apple الذي اشتريت به.','Tap Restore purchases below while signed in with the same Apple account you bought with.'],
 ['هل يُحفظ تقدّمي إن غيّرت الهاتف؟','Is my progress kept if I change phones?','نعم إن سجّلت الدخول بحساب Apple أو Google من صفحة «حسابي». يمكنك أيضًا تصدير تقدّمك كرمز من «إدارة البيانات».','Yes, if you sign in with Apple or Google from the Me page. You can also export your progress as a code under Manage data.'],
 ['كيف تعمل مراجعة المصطلحات؟','How does term review work?','كل مصطلح تجيب عنه صحيحًا يرتفع مستواه ويعود بعد فترة أطول (يوم، يومان، 4، 7، 15، 30، 60). الخطأ يعيده إلى البداية.','Each term you get right moves up a level and comes back after a longer gap (1, 2, 4, 7, 15, 30, 60 days). A wrong answer sends it back to the start.'],
 ['ما البتات وكيف أستخدمها؟','What are bits and how do I use them?','البتات عملة التطبيق. تكسبها من الوحوش والتحديات، وتنفقها في المتجر على تجميد السلسلة والإحياء وتذاكر الاختبار وتلميح 50/50.','Bits are the in-app currency. You earn them from bosses and challenges and spend them in the shop on streak freezes, revives, exam tickets and the 50/50 hint.'],
 ['وجدت خطأ في سؤال أو درس.','I found a mistake in a question or lesson.','اضغط ⚑ بعد الإجابة عن السؤال، أو «أبلغ عن خطأ» من قائمة الدرس (⋯). تصلنا البلاغات ونراجعها.','Tap ⚑ after answering the question, or Report a problem in the lesson menu (⋯). Reports reach us and get reviewed.'],
 ['لا أسمع الصوت.','I cannot hear audio.','تأكد أن الهاتف ليس على الوضع الصامت، وأن «الصوت» مفعّل في الإعدادات، وجرّب زر 🔊 بجانب «سرعة النطق».','Check the phone is not on silent, that Sound is on in settings, and try the 🔊 button next to Voice speed.']];
SCREENS.help=m=>{ const ar=FX();
  m.insertAdjacentHTML('beforeend',`${topbar()}<div class="row"><button class="icon-btn" id="bk" aria-label="${t('back')}">${backIcon()}</button><div class="grow"><span class="eyebrow">${t('profile')}</span><h1>❓ ${ar?'المساعدة':'Help'}</h1></div></div>
  <input class="field" id="hq" type="search" placeholder="${ar?'ابحث في الأسئلة الشائعة':'Search the FAQ'}" aria-label="${ar?'ابحث في الأسئلة الشائعة':'Search the FAQ'}">
  <div class="col" id="hf" style="gap:8px"></div>
  <h2>${ar?'الاشتراك':'Subscription'}</h2>
  <div class="card col" style="gap:10px"><div class="row"><span class="chip pro">PRO</span><b class="grow">${S.pro?(ar?'اشتراكك مفعّل':'Your PRO is active'):(ar?'أنت على الخطة المجانية':'You are on the free plan')}</b></div>
    <ul class="xkey">${(ar?['كل الوحدات الـ24 و168 درسًا','كل مختبرات الكود الـ38 ومختبرات الأمن','اختبارات تجريبية بلا حد','بلا إعلانات','كل محادثات العمل بالصينية','رسائل أكثر مع المعلّم الذكي']:['All 24 modules and 168 lessons','All 38 code labs and every security lab','Unlimited mock exams','No ads','Every workplace conversation in Chinese','More AI tutor messages']).map(x=>`<li>${x}</li>`).join('')}</ul>
    ${S.pro?'':`<button class="btn block" id="hp">${t('getPro')}</button>`}<button class="btn ghost block" id="hm">${ar?'إدارة الاشتراك':'Manage subscription'}</button><button class="btn ghost block" id="hr">${t('restore')}</button></div>
  <h2>${ar?'تواصل معنا':'Contact'}</h2>
  <div class="card col" style="gap:4px">${[['hs','💬',ar?'صفحة الدعم':'Support page'],['hv','🔒',t('privacy')],['ht','📄',t('terms2')]].map(([id,ic,l])=>`<button class="link" id="${id}" style="text-align:start">${ic} ${l}</button>`).join('<hr>')}</div>
  <div class="sub" style="text-align:center">Cipher Path 1.0 · Kinzhal</div>`);
  let q=''; const draw=()=>{ const nq=fxNorm(q), l=FAQ.filter(f=>!nq||fxNorm(f.join(' ')).includes(nq));
    $('#hf',m).innerHTML=l.length?l.map(f=>`<details class="faq"><summary>${esc(ar?f[0]:f[1])}</summary><p>${esc(ar?f[2]:f[3])}</p></details>`).join(''):`<div class="empty">${ar?'لا نتائج. راسلنا من صفحة الدعم.':'No results. Contact us from the support page.'}</div>`; };
  $('#hq',m).oninput=e=>{ q=e.target.value; draw(); }; draw();
  const hp=$('#hp',m); if(hp) hp.onclick=()=>paywall('help'); $('#hm',m).onclick=()=>openUrl('https://apps.apple.com/account/subscriptions');
  $('#hr',m).onclick=async()=>{ const r=await restorePurchases(); toast(r&&r.active?t('proOn'):(ar?'لا توجد مشتريات':'No purchases found')); };
  $('#hs',m).onclick=()=>openUrl(LEGAL.support); $('#hv',m).onclick=()=>openUrl(LEGAL.privacy); $('#ht',m).onclick=()=>openUrl(LEGAL.terms); $('#bk',m).onclick=()=>goBack('me'); };

/* ---------- data: export / import code and selective resets ---------- */
function dataSheet(){ const ar=FX();
  const R=[['bm',ar?'المحفوظات':'Saved items',()=>{ S.bm={l:{},t:{},q:{}}; }],['srs',ar?'تقدّم المصطلحات الصينية':'Chinese term progress',()=>{ S.srs={}; MODS.forEach(x=>{ if(S.mods[x.k]){ delete S.mods[x.k].T; delete S.mods[x.k].done; } }); }],
    ['qa',ar?'سجل الإجابات ونقاط الضعف':'Answer history and weak spots',()=>{ S.qa={}; S.acc={n:0,r:0}; }],['se',ar?'مسار هندسة البرمجيات':'Software engineering track',()=>fxResetTrack('se')],['cy',ar?'مسار الأمن السيبراني':'Cybersecurity track',()=>fxResetTrack('cy')],['st',ar?'الإحصاءات وسجل النشاط':'Statistics and activity log',()=>{ S.dx={}; S.tm={}; S.hist=[]; }]];
  sheet(`<h2>🗂️ ${ar?'إدارة البيانات':'Manage data'}</h2>
    <b>${ar?'انقل تقدّمك':'Move your progress'}</b><p class="sub">${ar?'انسخ الرمز واحفظه، ثم ألصقه في هاتف آخر لاستعادة تقدّمك. الاشتراك لا ينتقل بالرمز؛ استخدم «استعادة المشتريات».':'Copy the code and keep it, then paste it on another phone to restore your progress. PRO does not travel with the code; use Restore purchases.'}</p>
    <div class="row"><button class="btn ghost grow" id="dex">⧉ ${ar?'انسخ رمز التقدّم':'Copy progress code'}</button><button class="btn ghost grow" id="dim">⤓ ${ar?'ألصق رمزًا':'Paste a code'}</button></div>
    <div id="dimb" hidden class="col" style="gap:8px"><textarea class="field" id="dtx" rows="3" style="height:auto;padding:10px" placeholder="${ar?'ألصق الرمز هنا':'Paste the code here'}" aria-label="${ar?'رمز التقدّم':'Progress code'}"></textarea><button class="btn block" id="dgo">${ar?'استعد التقدّم':'Restore progress'}</button></div>
    <b>${ar?'امسح جزءًا فقط':'Reset one part only'}</b><div class="col" style="gap:6px">${R.map(([k,l])=>`<div class="row"><span class="grow">${l}</span><button class="btn ghost sm" data-rz="${k}">${ar?'امسح':'Reset'}</button></div>`).join('')}</div>
    <button class="btn block" id="dx">${t('done')}</button>`,el=>{
    $('#dex',el).onclick=()=>{ const o=Object.assign({},S); ['pro','kpi','adsDay','adCount'].forEach(k=>delete o[k]); copyText('CP1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o))))); };
    $('#dim',el).onclick=()=>{ $('#dimb',el).hidden=false; $('#dtx',el).focus(); };
    $('#dgo',el).onclick=()=>{ try{ const raw=$('#dtx',el).value.trim().replace(/^CP1:/,''); const j=JSON.parse(decodeURIComponent(escape(atob(raw)))); if(!j||typeof j.xp!=='number'||typeof j.mods!=='object') throw 0;
        delete j.pro; const pro=S.pro; S=Object.assign({},DEFAULT,j,{pro}); save(); applyTheme(); closeSheet(); go('home'); toast(ar?'استُعيد التقدّم ✓':'Progress restored ✓'); }catch(e){ toast(ar?'الرمز غير صالح':'That code is not valid'); } };
    $$('[data-rz]',el).forEach(b=>{ let armed=false; b.onclick=()=>{ if(!armed){ armed=true; b.textContent=ar?'تأكيد؟':'Confirm?'; b.classList.add('danger'); setTimeout(()=>{ armed=false; b.textContent=ar?'امسح':'Reset'; b.classList.remove('danger'); },3500); return; }
      R.find(r=>r[0]===b.dataset.rz)[2](); save(); b.disabled=true; b.textContent='✓'; toast(ar?'تم المسح':'Reset done'); }; });
    $('#dx',el).onclick=()=>{ closeSheet(); render(); }; }); }
function fxResetTrack(tr){ TRACK(tr).forEach(x=>fxResetMod(x.k)); if(S.gates) Object.keys(S.gates).forEach(k=>{ if(k.startsWith(tr)) delete S.gates[k]; }); if(S.exams) delete S.exams[tr]; }
function fxResetMod(k){ const x=MOD[k]; delete S.mods[k]; if(S.lq) x.L.forEach((l,i)=>delete S.lq[lqId(k,i)]); if(S.last&&S.last.k===k) delete S.last; }

/* ---------- module page: lesson list, facts, free practice, reset ---------- */
{ const _m=SCREENS.module; SCREENS.module=(m,k)=>{ _m(m,k); try{ const x=MOD[k], anchor=$('#sum',m); if(!x||!anchor) return; const ar=FX(), s=S.mods[k]||{}, mins=x.L.reduce((a,l)=>a+readMin(l),0), qa=S.qa||{};
    const seen=x.Q.filter((q,j)=>qa[k+'#'+j]).length, miss=x.Q.filter((q,j)=>qa[k+'#'+j]&&qa[k+'#'+j].w>0).length, tn=x.T.filter((w,j)=>S.srs[1000+x.i*100+j]).length;
    anchor.insertAdjacentHTML('beforebegin',`<div class="card col mdet" style="gap:10px"><div class="row"><b class="grow">${ar?'عن هذه الوحدة':'About this module'}</b>${s.at?`<span class="sub">${ar?'آخر دراسة':'Last studied'}: ${fxDate(s.at)}</span>`:''}</div>
      <div class="grid3 mfacts"><div><b class="num">~${mins}</b><span>${ar?'دقيقة قراءة':'min reading'}</span></div><div><b class="num">${seen}/${x.Q.length}</b><span>${ar?'أسئلة رأيتها':'questions seen'}</span></div><div><b class="num">${tn}/${x.T.length}</b><span>${ar?'مصطلحات':'terms learned'}</span></div>
        <div><b class="num">${s.Qb!=null?Math.round(s.Qb*100)+'%':'–'}</b><span>${ar?'أفضل نتيجة':'best boss score'}</span></div><div><b class="num">${miss}</b><span>${ar?'نقاط ضعف':'weak spots'}</span></div><div><b class="num">${x.L.filter((l,i)=>S.lq&&S.lq[lqId(k,i)]).length}/${x.L.length}</b><span>${ar?'دروس منجزة':'lessons done'}</span></div></div>
      <details class="faq" ${s.L?'':'open'}><summary>${ar?'كل الدروس':'All lessons'} · <span class="num">${x.L.length}</span></summary><div class="col" style="gap:6px;margin-top:8px">${x.L.map((l,i)=>`<div class="row svrow"><button class="lrow grow" data-li="${i}"><span class="sn num">${S.lq&&S.lq[lqId(k,i)]?'✓':i+1}</span><span class="grow">${esc(L(l,'ta','te'))}</span><span class="sub">${minLbl(readMin(l))}</span></button>${bmBtn('l',lqId(k,i))}</div>`).join('')}</div></details>
      <div class="row"><button class="btn ghost grow" id="mfp">🎯 ${ar?'تدريب حر':'Free practice'}</button><button class="btn ghost grow" id="mtb">中 ${ar?'المصطلحات':'Term list'}</button></div>
      ${Object.keys(s).length?`<button class="link" id="mrz" style="align-self:center">↺ ${ar?'أعد هذه الوحدة من البداية':'Start this module over'}</button>`:''}</div>`);
    bmBind(m); $$('[data-li]',m).forEach(b=>b.onclick=()=>{ SFX.tap(); go('lesson',{k,i:+b.dataset.li}); }); $('#mfp',m).onclick=()=>{ SFX.tap(); practiceSetup({k}); }; $('#mtb',m).onclick=()=>{ SFX.tap(); go('terms',{k}); };
    const rz=$('#mrz',m); if(rz) rz.onclick=()=>sheet(`<h2>↺ ${ar?'تعيد الوحدة من البداية؟':'Start this module over?'}</h2><p class="sub">${ar?'تُمسح خطوات هذه الوحدة ونتيجة الوحش وعلامات الدروس. تبقى المصطلحات والمحفوظات ونقاط الخبرة.':'This clears the module steps, the boss score and the lesson ticks. Terms, saved items and XP stay.'}</p><div class="row"><button class="btn ghost grow" id="rn">${ar?'إلغاء':'Cancel'}</button><button class="btn danger grow" id="ry">${ar?'أعدها':'Start over'}</button></div>`,el=>{ $('#rn',el).onclick=()=>closeSheet(); $('#ry',el).onclick=()=>{ fxResetMod(k); save(); closeSheet(); render(); toast(ar?'أُعيدت الوحدة':'Module reset'); }; });
  }catch(e){} }; }

/* ---------- home: quick actions and "pick up where you stopped" ---------- */
{ const _h=SCREENS.home; SCREENS.home=(m,a)=>{ _h(m,a); try{ const g=$('.gate',m); if(!g) return; const ar=FX(), ls=S.last, lx=ls&&MOD[ls.k], bn=Object.values(bmOf()).reduce((n,o)=>n+Object.keys(o).length,0);
    g.insertAdjacentHTML('afterend',`<div class="grid4 fxq">${[['search',ICON.search,ar?'بحث':'Search'],['saved','★',ar?'المحفوظات':'Saved',bn],['stats','📊',ar?'الإحصاءات':'Stats'],['help','❓',ar?'المساعدة':'Help']].map(([r,ic,l,n])=>`<button class="fxdoor" data-fx="${r}"><span class="fxi" aria-hidden="true">${ic}</span><span>${l}</span>${n?`<em class="num">${n}</em>`:''}</button>`).join('')}</div>
      ${lx&&lx.L[ls.i]&&modFree(lx)&&!(S.mods[ls.k]||{}).L?`<button class="card row tap" id="fxr" style="gap:12px;text-align:start"><span class="sic" aria-hidden="true">${lx.ic}</span><div class="grow"><span class="eyebrow">${ar?'أكمل من حيث توقفت':'Pick up where you stopped'}</span><b style="display:block">${esc(L(lx.L[ls.i],'ta','te'))}</b><div class="sub">${esc(L(lx))} · ${ar?'الدرس':'Lesson'} <span class="num">${ls.i+1}/${lx.L.length}</span></div></div><span aria-hidden="true">${fwdA()}</span></button>`:''}`);
    $$('[data-fx]',m).forEach(b=>b.onclick=()=>{ SFX.tap(); go(b.dataset.fx); }); const r=$('#fxr',m); if(r) r.onclick=()=>{ SFX.tap(); go('lesson',{k:ls.k,i:ls.i,s:ls.s}); };
  }catch(e){} }; }

/* ---------- Me: doors and more settings ---------- */
function applyPy(){ document.documentElement.classList.toggle('nopy',!!S.hidePy); }
applyPy();
{ const _me=SCREENS.me; SCREENS.me=(m,a)=>{ _me(m,a); try{ const ar=FX(), g=$('.grid2',m), rem=$('#rem',m), bn=Object.values(bmOf()).reduce((n,o)=>n+Object.keys(o).length,0);
    if(g) g.insertAdjacentHTML('afterend',`<div class="grid4 fxq">${[['stats','📊',ar?'الإحصاءات':'Stats'],['saved','★',ar?'المحفوظات':'Saved',bn],['search',ICON.search,ar?'بحث':'Search'],['help','❓',ar?'المساعدة':'Help']].map(([r,ic,l,n])=>`<button class="fxdoor" data-fx="${r}"><span class="fxi" aria-hidden="true">${ic}</span><span>${l}</span>${n?`<em class="num">${n}</em>`:''}</button>`).join('')}</div>`);
    const seg=(id,opts,cur)=>`<div class="seg" id="${id}">${opts.map(([v,l])=>`<button data-v="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;
    const hh=String(+S.remind||9).padStart(2,'0')+':'+String(+S.remindM||0).padStart(2,'0');
    if(rem){ if(S.remind&&S.remind!=='0') rem.insertAdjacentHTML('afterend',`<label class="row sub" style="gap:8px"><span class="grow">${ar?'وقت آخر للتذكير':'Another reminder time'}</span><input class="field sm" type="time" id="rtm" value="${hh}" aria-label="${ar?'وقت التذكير':'Reminder time'}"></label>`);
      rem.closest('.card').insertAdjacentHTML('afterend',`<div class="card col" style="gap:14px" id="fxset">
      <div class="col" style="gap:6px"><b>${ar?'الاهتزاز عند اللمس':'Haptic feedback'}</b>${seg('hpt',[['1',t('on')],['0',t('off')]],S.haptics===false?'0':'1')}</div>
      <div class="col" style="gap:6px"><b>${ar?'البينيين في القوائم والحوارات':'Pinyin in lists and dialogues'}</b>${seg('hpy',[['0',ar?'إظهار':'Show'],['1',ar?'إخفاء':'Hide']],S.hidePy?'1':'0')}<span class="sub">${ar?'أخفِه لتختبر قراءتك للحروف. يظهر دائمًا في بطاقة المصطلح.':'Hide it to test your character reading. It always shows on the term card.'}</span></div>
      <div class="col" style="gap:6px"><b>${ar?'نطق المصطلح تلقائيًا عند فتحه':'Speak a term when it opens'}</b>${seg('asy',[['1',t('on')],['0',t('off')]],S.autoSay===false?'0':'1')}</div>
      <div class="col" style="gap:6px"><b>${ar?'عدد المصطلحات في جلسة التدريب':'Terms per practice session'}</b>${seg('ppn',[[5,'5'],[10,'10'],[15,'15'],[20,'20']],S.pn||10)}</div>
      <div class="col" style="gap:6px"><b>${ar?'المسار الذي يظهر في الرئيسية':'Track shown on Home'}</b>${seg('fcs',[['se','💻 '+t('trSE')],['cy','🛡️ '+t('trCY')]],S.focus==='cy'?'cy':'se')}</div>
      <button class="btn ghost block" id="fxd">🗂️ ${ar?'إدارة البيانات: نسخ، استعادة، مسح جزئي':'Manage data: copy, restore, partial reset'}</button></div>`); }
    $$('[data-fx]',m).forEach(b=>b.onclick=()=>{ SFX.tap(); go(b.dataset.fx); });
    const sb=(id,fn)=>$$(`#${id} button`,m).forEach(b=>b.onclick=()=>{ SFX.tap(); fn(b.dataset.v); save(); $$(`#${id} button`,m).forEach(x=>x.setAttribute('aria-pressed',x===b)); });
    sb('hpt',v=>{ S.haptics=v==='1'; if(S.haptics) haptic('medium'); }); sb('hpy',v=>{ S.hidePy=v==='1'; applyPy(); }); sb('asy',v=>{ S.autoSay=v==='1'; }); sb('ppn',v=>{ S.pn=+v; }); sb('fcs',v=>{ S.focus=v; });
    const rt=$('#rtm',m); if(rt) rt.onchange=()=>{ const [h,mi]=rt.value.split(':').map(Number); if(isNaN(h)) return; S.remind=String(h); S.remindM=mi||0; save(); try{ scheduleAll(); }catch(e){} toast((ar?'التذكير اليومي: ':'Daily reminder: ')+rt.value); };
    const fd=$('#fxd',m); if(fd) fd.onclick=()=>{ SFX.tap(); dataSheet(); };
  }catch(e){} }; }
