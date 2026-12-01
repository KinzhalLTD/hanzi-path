// Adapt the exported engine without editing the publisher's source attachment.
module.exports = function installStudyFlow(replace,replaceSection) {
  replaceSection('function endGame(m,k,score,', 'SCREENS.game=(m,k)',
    'function endGame(m,k,score,outcome){ hpGameOutcome(m,k,score,outcome); }\n');
  for (const [from, to] of [
    [`function save(){
  if (window.ReactNativeWebView) {
    if (window.__hanziHydrated) window.ReactNativeWebView.postMessage(JSON.stringify({type:'save',state:S}));
  } else { try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){} }
}`, `function save(){
  if (hpHoldWrites) return true;
  if (window.ReactNativeWebView) {
    if (!window.__hanziHydrated) return false;
    window.ReactNativeWebView.postMessage(JSON.stringify({type:'save',state:S}));
    return true;
  }
  try { localStorage.setItem(KEY,JSON.stringify(S)); return true; } catch { return false; }
}`],
    ["},120000);", "},type==='save'?8000:120000);"],
    ["function confetti(n=70){ const c=", "function confetti(n=70){ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const c="],
    ["if(++f<120) requestAnimationFrame(step);", "if(++f<70) requestAnimationFrame(step);"],
    ["function floatText(txt,el){ const r=", "function floatText(txt,el){ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r="],
    ["<span class=\"ltr\">${esc(meaning(w,n))}", "<span lang=\"en\" dir=\"ltr\" class=\"ltr\">${esc(meaning(w,n))}"],
    ["save(); if(before<S.goal&&S.todayXP>=S.goal)", "save(); if(hpHoldWrites) return; if(before<S.goal&&S.todayXP>=S.goal)"],
    ["S.coins+=m; save(); SFX.coin(); return m;", "S.coins+=m; save(); if(!hpHoldWrites) SFX.coin(); return m;"],
    ["    $('#onew',m).onclick=()=>{ SFX.tap(); onbAccount(m,'home'); };", `    $('#onew',m).onclick=()=>{ SFX.tap(); onbAccount(m,'lesson',{l:1,i:0}); };
    $('#oknow',m).insertAdjacentHTML('afterend',\`<button class="btn ghost block" id="hp-onboard-home">\${hpText('Explore Home','استكشف الرئيسية')}</button>\`);
    $('#hp-onboard-home',m).onclick=()=>onbAccount(m,'home');`],
    ["const head=()=>`<div class=\"qhead\"><button class=\"icon-btn\" id=\"qx\" aria-label=\"${t('close')}\">✕</button><div class=\"bar grow\"><i style=\"width:${((introI+i)/total()*100).toFixed(1)}%\"></i></div>${streak>=3?`<span class=\"chip\">🔥 ${streak}</span>`:''}${quizHeadBtns(curW())}</div>`;",
      `let finished=false;
  const head=()=>hpLessonHeader(introI,steps,i,questions.length,streak).replace('</header>',quizHeadBtns(curW())+'</header>');
  const step=()=>hpStudyStep(m,{word:introI<steps?intro[introI]:null, question:introI>=steps?questions[i]:null, skipIntro:()=>{introI=steps; ask();}});`],
    ["const bindX=()=>{ $('#qx',m).onclick=()=>{ (introI+i)>0?quizLeave(quit,introI+i,total()):quit(); };",
      "const bindX=()=>{ step(); $('#qx',m).onclick=()=>{ stopVoice(); (introI+i)>0?quizLeave(quit,introI+i,total()):quit(); };"],
    ["function ask(){ answered=false;", "function ask(){ if(finished||!m.isConnected) return; answered=false;"],
    ["$('#ck',m).onclick=()=>{ if(sel===null) return; answered=true;", "$('#ck',m).onclick=()=>{ if(answered||sel===null) return; answered=true;"],
    ["function verdict(ok,w,q,extra=''){ answered=true;", "function verdict(ok,w,q,extra=''){ if(finished||!m.isConnected||$('.feedback')) return; answered=true;"],
    ["document.body.appendChild(f); bindExtras(f,w);", "hpShowFeedback(m,f); bindExtras(f,w);"],
    ["function pairs(q){ let pickL=null, left=4;", "function pairs(q){ let pickL=null, left=4, matchedCleanly=true;"],
    ["    $$('.pl',m).forEach", "    m.insertAdjacentHTML('beforeend','<p class=\"hp-pair-status\" role=\"status\"></p>');\n    $$('.pl',m).forEach"],
    ["else { SFX.bad(); b.classList.add('wrong'); setTimeout", "else { matchedCleanly=false; hpMatchStatus(m,false,left); SFX.bad(); b.classList.add('wrong'); setTimeout"],
    ["if(!left){ correct++; streak++;", "hpMatchStatus(m,true,left); if(!left){ if(i<orig && matchedCleanly) firstOK++; correct++; streak++;"],
    ["if(ok){ correct++; streak++; best=Math.max(best,streak); SFX.ok(); haptic('success'); }", "if(ok){ if(i<orig) firstOK++; correct++; streak++; best=Math.max(best,streak); SFX.ok(); haptic('success'); }"],
    ["function gateFinish(){ const r=gate.onFinish(firstOK); const p=gate.place; let xp=0,c=0;\n    if(r.pass){ xp=addXP(40)||40; c=addCoins(50); SFX.win(); confetti(140); haptic('success'); } else SFX.bad();",
      `function gateFinish(){ const p=gate.place;
    const {r,c}=hpBatchOutcome(()=>{const r=gate.onFinish(firstOK); if(r.pass) addXP(40); return {r,c:r.pass?addCoins(50):0};});
    hpShowOutcome(m,()=>{ if(r.pass){SFX.win(); confetti(65); haptic('success');} else SFX.bad();`],
    ["$('#dn',m).onclick=async()=>{ await interstitial(); go('level',gate.L); }; }",
      "$('#dn',m).onclick=()=>go('level',gate.L); hpFocusHeading($('.result h1',m)); }); }"],
    ["function finish(){ if(gate) return gateFinish(); const n0=questions.length-(questions.length-i); const acc=Math.round(correct/questions.length*100); const xp=10+correct*2+fast+(acc===100?10:0); addXP(xp); const c=addCoins(acc===100?15:10);",
      `function finish(){
    if(finished || !m.isConnected) return;
    finished=true; stopVoice();
    if(gate) return gateFinish();
    const acc=questions.length?Math.round(correct/questions.length*100):0;
    const xp=10+correct*2+fast+(acc===100?10:0);
    let destination;
    const c=hpBatchOutcome(()=>{
      const currentRoute=route;
      addXP(xp);
      const coins=addCoins(acc===100?15:10);
      onDone?.();
      if(route!==currentRoute) destination=route;
      route=currentRoute;
      return coins;
    });`],
    ["    const secs=Math.round((Date.now()-t0)/1000); SFX.win(); confetti(acc===100?110:60);",
      "    hpShowOutcome(m,()=>{ SFX.win(); confetti(acc===100?65:32);"],
    ['<div class="result rise"><div class="bao-dance">${bao(acc===100?', '<div class="result rise hp-outcome"><div class="bao-dance">${bao(acc===100?'],
    ['<div class="kv"><div><span class="sub">${t(\'earned\')}</span><b style="color:var(--gold2)">+${xp}</b></div><div><span class="sub">${t(\'accuracy\')}</span><b>${acc}%</b></div><div><span class="sub">${t(\'combo\')}</span><b>🔥${best}</b></div></div>\n      <div class="row" style="justify-content:center;font:800 22px Inter">${coinHTML} +${c}</div>',
      '${hpStars(firstOK,orig,Math.ceil(orig*.75))}\n      ${hpRewardTiles([[hpText("XP earned","نقاط الخبرة المكتسبة"),xp],[t("coins"),c],[hpText("First-try accuracy","دقة المحاولة الأولى"),orig?Math.round(firstOK/orig*100):0,"%"]])}\n      <p class="hp-reward-detail">${hpLessonRewardDetail(fast,acc===100,c)}</p>\n      ${hpGoalCard()}'],
    ['      ${factCardHTML(whyFact())}<button class="btn block" id="dn">${t(\'next\')}</button></div>`;\n    bindFact(m); quizReview(m,log); $(\'#dn\',m).onclick=async()=>{ onDone&&onDone(); await interstitial(); render(); };',
      `      \${factCardHTML(whyFact())}</div>\`;
    bindFact(m);
    hpLessonResultNavigation(m,destination,back);
    quizReview(m,log);
    hpReadingOrder(m);
    hpFocusHeading($('.result h1',m));
    });`],
    ["    onDone:()=>{ track('lesson_complete',{level:l,unit:i}); if(!S.user&&!S.guest&&!S.askedLogin){ S.askedLogin=1; setTimeout(()=>accountSheet(true),900); } S.units[l+'-'+i]=1;S.lessons++;S.lessonsToday++;save();route={name:'level',arg:l};}}); };",
      "    onDone:()=>{ S.units[l+'-'+i]=1; S.lessons++; S.lessonsToday++; route={name:'level',arg:l}; }}); };"],
    ["function tutorial(k,onStart){ const T0=", "function tutorial(k,onStart){ const opener=document.activeElement; const T0="],
    ["onStart&&onStart(); }; }); }\n/* ===== Klotski", "onStart?onStart():opener?.focus(); }; hpGameHelp(s,opener); }); }\n/* ===== Klotski"],
    ["const rounds=pick(RIDDLES,8), allA=", "const rounds=pick(RIDDLES,HP_RIDDLE_ROUNDS), allA="],
    ["    bindGameX(m);\n    $('#hb',m).onclick", "    bindGameX(m); hpRiddleRound(m,r,rounds.length);\n    $('#hb',m).onclick"],
    ["document.body.appendChild(f); $('#nx',f).onclick=()=>{ f.remove(); r++; r<rounds.length?q():endGame(m,'riddles',score); };",
      "hpShowFeedback(m,f); $('#nx',f).onclick=()=>{ f.remove(); r++; r<rounds.length?q():endGame(m,'riddles',score); };"],
  ]) replace(from, to);
};
