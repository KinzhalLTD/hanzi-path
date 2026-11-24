// Suppress intermediate saves only while updating a single finished attempt.
// `var` is intentional: the exported engine calls save during early startup.
var hpHoldWrites = 0;
function hpBatchOutcome(update) {
  hpHoldWrites++;
  try { return update(); }
  finally { hpHoldWrites--; }
}

async function hpStoreOutcome() {
  try {
    if (!RN) return save();
    if (!window.__hanziHydrated) return false;
    return (await native('save',{state:S}))?.ok === true;
  } catch { return false; }
}

function hpShowOutcome(m, paint) {
  const pendingState = S;
  const commit = async () => {
    m.innerHTML = `<div class="hp-saving" aria-busy="true" role="status">${hpText('Saving progress…','جارٍ حفظ التقدّم…')}</div>`;
    const saved = await hpStoreOutcome();
    if (!m.isConnected || S !== pendingState) return;
    if (saved) { paint(); scrollTo(0,0); return; }
    m.innerHTML = `<div class="hp-saving"><p role="alert">${hpText('Progress could not be saved. Free up space if needed, then try saving again.','تعذّر حفظ التقدّم. حرّر مساحةً إذا لزم الأمر، ثم أعد محاولة الحفظ.')}</p><button class="btn block" id="hp-retry-save">${hpText('Try saving again','أعد محاولة الحفظ')}</button></div>`;
    const retry = $('#hp-retry-save',m);
    retry.onclick = () => { retry.disabled = true; void commit(); };
    retry.focus();
  };
  void commit();
}

function hpFocusHeading(element) {
  if (!element) return;
  element.tabIndex = -1;
  element.focus({preventScroll:true});
}

function hpReadingOrder(root) {
  for (const el of $$('.han,.gamehead .title > span,.gcard .zh,.hp-riddle-title',root)) {
    el.lang = 'zh-Hans'; el.dir = 'ltr';
  }
  for (const el of $$('.py,.pinyin,.pyprev',root)) {
    el.lang = 'zh-Latn'; el.dir = 'ltr';
  }
}

function hpLessonHeader(introIndex, introCount, questionIndex, questionCount, streak) {
  const intro = introIndex < introCount;
  const index = intro ? introIndex : questionIndex;
  const count = intro ? introCount : questionCount;
  const label = intro ? hpText('Vocabulary cards','بطاقات المفردات') : hpText('Exercises','التمارين');
  return `<header class="qhead hp-step-head">
    <button class="icon-btn" id="qx" aria-label="${hpText('Leave lesson','غادر الدرس')}">✕</button>
    <div class="hp-step-meter"><span class="hp-step-count">${label} <bdi>${fmt(index+1)} / ${fmt(count)}</bdi></span>
      <progress aria-label="${label}" value="${index+1}" max="${Math.max(1,count)}"></progress></div>
    ${streak>=3?`<span class="chip" aria-label="${hpText(`${fmt(streak)} correct in a row`,`${fmt(streak)} إجابات صحيحة متتالية`)}">✦ <bdi>${fmt(streak)}</bdi></span>`:''}</header>`;
}

const hpSpeechAvailability = new WeakMap();
const hpOriginalTTS = ttsSay;
ttsSay = async (text, options = {}) => {
  const { lang = 'zh-CN', voice = 'n', rate = .8 } = options;
  if (lang !== 'zh-CN') return hpOriginalTTS(text,options);
  const screen = $('#app .hp-study-step');
  const fallback = screen && hpSpeechAvailability.get(screen);
  const rateAdjusted = Math.max(.35,Math.min(1.4,rate*vSpeedMul()));
  let unavailable = false;
  try {
    if (RN) {
      const reply = await native('speak',{text,lang,rate:rateAdjusted,voice});
      unavailable = reply?.unavailable === true;
    } else {
      const found = webVoice(lang,voice);
      if (!found) unavailable = true;
      else await new Promise(resolve => {
        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.voice = found;
        utterance.rate = rateAdjusted;
        // Cancelling the previous utterance during navigation isn't a voice failure.
        const timer = setTimeout(resolve,1800 + [...text].length*600/rateAdjusted);
        utterance.onend = () => { clearTimeout(timer); resolve(); };
        utterance.onerror = e => {
          clearTimeout(timer);
          unavailable = !['canceled','interrupted','not-allowed'].includes(e.error);
          resolve();
        };
        try { speechSynthesis.speak(utterance); } catch { clearTimeout(timer); unavailable = true; resolve(); }
      });
    }
  } catch { unavailable = true; }
  if (unavailable && screen?.isConnected && hpSpeechAvailability.get(screen) === fallback) fallback?.();
};

function hpWrittenPrompt(question) {
  if (!question || !['listen','slisten','tonepair'].includes(question.k)) return null;
  const { w, k } = question;
  if (k==='slisten') return {label:hpText('Choose the meaning of this sentence','اختر معنى هذه الجملة'),han:w.ex.zh,py:w.ex.py};
  if (k==='tonepair') return {label:hpText('Match the tone marks in the pinyin','طابق علامات النغمات في البينيين'),py:w.p};
  return {label:hpText('Choose the character that matches this pinyin','اختر الحرف المطابق لهذا البينيين'),py:w.p};
}

function hpStudyStep(m,{word,question,skipIntro}) {
  m.classList.add('hp-study-step');
  hpReadingOrder(m);
  const audio = $('#sp',m);
  if (audio) audio.setAttribute('aria-label',hpText('Play Mandarin pronunciation','استمع إلى النطق بالمندرينية'));
  $('#sl',m)?.setAttribute('aria-label',hpText('Play Mandarin more slowly','استمع إلى المندرينية ببطء'));
  $('#pin',m)?.setAttribute('aria-label',hpText('Type pinyin with tones','اكتب البينيين مع النغمات'));
  for (const option of $$('.opt[data-j],.opt.pl',m)) option.setAttribute('aria-pressed','false');

  const written = hpWrittenPrompt(question);
  const prompt = $('.prompt',m);
  if (prompt && (audio || written)) {
    prompt.insertAdjacentHTML('beforeend',`<div class="hp-audio-alternative">
      ${written?`<button type="button" class="btn ghost hp-written-toggle" aria-expanded="false" aria-controls="hp-written-prompt">${hpText('Use written prompt','استخدم السؤال المكتوب')}</button>
        <div id="hp-written-prompt" class="hp-written-prompt" tabindex="-1" hidden>
          <div>${written.label}</div>
          ${written.han?`<b lang="zh-Hans" dir="ltr">${esc(written.han)}</b>`:''}
          <bdi lang="zh-Latn" dir="ltr">${esc(written.py)}</bdi>
        </div>`:''}
      <p class="hp-voice-note" role="status"></p>
    </div>`);
    const toggle = $('.hp-written-toggle',m);
    const note = $('.hp-voice-note',m);
    const reveal = () => {
      if (!toggle) return;
      toggle.setAttribute('aria-expanded','true');
      $('#hp-written-prompt',m).hidden = false;
    };
    if (toggle) toggle.onclick = () => {
      const txt = $('#hp-written-prompt',m);
      // A late audio failure can reveal this at the same time as a tap.
      // Both actions must leave the question readable.
      reveal();
      txt.focus({preventScroll:true});
    };
    const showNotice = muted => {
      note.textContent = muted
        ? hpText('Sound is off. You can continue with text.','الصوت متوقف. يمكنك المتابعة بالنص.')
        : hpText('No Mandarin audio is available. You can continue with text.','الصوت بالمندرينية غير متاح. يمكنك المتابعة بالنص.');
      reveal();
    };
    hpSpeechAvailability.set(m, () => showNotice(false));
    if (!S.sound) {
      showNotice(true);
      if (audio) audio.disabled = true;
      const slow = $('#sl',m); if (slow) slow.disabled = true;
    }
  } else hpSpeechAvailability.delete(m);

  const button = $('#go,#ck,#skip',m);
  if (button) {
    const dock = document.createElement('div');
    dock.className = 'hp-step-dock';
    button.before(dock); dock.append(button);
    if (word && Number($('.hp-step-meter progress',m).value) === 1) {
      const skip = document.createElement('button');
      skip.type = 'button'; skip.className = 'btn ghost hp-skip-intro';
      skip.textContent = hpText('Go to exercises','انتقل إلى التمارين');
      skip.onclick = () => { stopVoice(); skipIntro(); };
      dock.append(skip);
    }
  }
  hpFocusHeading(word ? $('.eyebrow',m) : $('.prompt > .sub,.prompt .sub',m));
  scrollTo(0,0);
}

document.addEventListener('click', event => {
  const option = event.target.closest?.('.hp-study-step .opt[aria-pressed]');
  if (!option || option.closest('[inert]')) return;
  // The lesson engine owns selection. Only mirror its settled visual state.
  queueMicrotask(() => {
    for (const peer of $$('.opt[aria-pressed]',option.closest('.hp-study-step'))) {
      peer.setAttribute('aria-pressed',String(peer.classList.contains('sel')));
    }
  });
});

function hpShowFeedback(m, feedback) {
  const panel = feedback.firstElementChild;
  const title = $('h3',panel);
  const next = $('#nx',panel);
  const correct = feedback.classList.contains('good');
  if (title) title.id = 'hp-feedback-title';
  if (!title) {
    panel.insertAdjacentHTML('afterbegin',`<h2 id="hp-feedback-title" class="hp-riddle-verdict">${correct?hpText('Correct!','إجابة صحيحة!'):hpText('Not quite','ليست الإجابة الصحيحة')}</h2>`);
  }
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','hp-feedback-title');
  hpReadingOrder(panel);
  document.body.appendChild(feedback);
  m.inert = true;
  const nav = $('#app > .tabbar');
  if (nav) nav.inert = true;
  next.addEventListener('click', () => { m.inert = false; if (nav) nav.inert = false; }, {capture:true,once:true});
  feedback.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); next.click(); return; }
    if (event.key !== 'Tab') return;
    const buttons = $$('button:not([disabled]):not([hidden]),a[href]',panel).filter(el=>el.getClientRects().length);
    if (!buttons.length) return;
    if (event.shiftKey && (document.activeElement===buttons[0] || document.activeElement.id==='hp-feedback-title')) {
      event.preventDefault(); buttons.at(-1).focus();
    } else if (!event.shiftKey && document.activeElement===buttons.at(-1)) {
      event.preventDefault(); buttons[0].focus();
    }
  });
  hpFocusHeading($('#hp-feedback-title',panel));
}

function hpMatchStatus(m,matched,left) {
  $('.hp-pair-status',m).textContent = matched
    ? hpText(`Match! ${fmt(left)} pairs left.`,`تطابق! الأزواج المتبقية: ${fmt(left)}.`)
    : hpText('Not a match. Try another pair.','لا يوجد تطابق. جرّب زوجًا آخر.');
}

function hpGameHelp(panel,opener) {
  const heading = $('h2',panel);
  heading.id = 'hp-game-help-title';
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby',heading.id);
  const primary = $('#ok',panel);
  primary.insertAdjacentHTML('afterend',`<button type="button" class="btn ghost block" id="hp-help-close">${hpText('Close instructions','أغلق التعليمات')}</button>`);
  const close = $('#hp-help-close',panel);
  close.onclick = () => { closeSheet(); if(opener?.isConnected) opener.focus(); };
  panel.addEventListener('keydown', event=>{
    if (event.key==='Escape') { event.preventDefault(); close.click(); }
    if (event.key!=='Tab') return;
    if (event.shiftKey && (document.activeElement===primary || document.activeElement===heading)) {
      event.preventDefault(); close.focus();
    } else if (!event.shiftKey && document.activeElement===close) {
      event.preventDefault(); primary.focus();
    }
  });
  hpFocusHeading(heading);
}

function hpStars(score,max,twoStars) {
  const rating = score>=max && max>0 ? 3 : score>=twoStars && twoStars>0 ? 2 : 1;
  return `<div class="hp-stars" role="img" aria-label="${hpText(`${rating} out of 3 stars`,`${fmt(rating)} من ٣ نجوم`)}">
    ${Array.from({length:3},(_,index)=>`<span aria-hidden="true" class="${index<rating?'is-earned':''}">${index<rating?'★':'☆'}</span>`).join('')}
    </div>`;
}

function hpRewardTiles(entries) {
  return `<dl class="hp-rewards">${entries.map(([label,value,format])=>`<div><dt>${label}</dt><dd><bdi>${format==='%'?'':format==='score'?'':'+'}${fmt(value)}${format==='%'?'%':''}</bdi></dd></div>`).join('')}</dl>`;
}

function hpLessonRewardDetail(fast,perfect,coins) {
  const explain = hpText('10 XP to finish, plus 2 per correct exercise.','١٠ نقاط خبرة لإكمال الدرس، ونقطتان لكل تمرين صحيح.');
  const extras = (fast?hpText(` +${fmt(fast)} XP for quick answers.`,` ${fmt(fast)} نقاط إضافية للإجابات السريعة.`):'')
    +(perfect?hpText(' +10 XP for a perfect score.',' ١٠ نقاط إضافية للنتيجة الكاملة.'):'');
  const coinReason = perfect
    ? hpText(` ${fmt(coins)} coins for completing all exercises correctly.`,` كسبت ${fmt(coins)} عملة لإكمال جميع التمارين بشكل صحيح.`)
    : hpText(` ${fmt(coins)} coins for completing the lesson.`,` كسبت ${fmt(coins)} عملة لإكمال الدرس.`);
  return explain+extras+coinReason;
}

function hpGoalCard() {
  const goal = Math.max(1,Number(S.goal)||50);
  const amount = Math.max(0,Math.min(goal,Number(S.todayXP)||0));
  const remaining = goal-amount;
  return `<aside class="hp-goal-result">
    <span>${hpText('Today’s study goal','هدف الدراسة اليوم')}</span><bdi>${fmt(amount)} / ${fmt(goal)}</bdi>
    <progress value="${amount}" max="${goal}" aria-label="${hpText('Daily XP progress','التقدّم نحو هدف الخبرة اليومي')}"></progress>
    <small>${remaining?hpText(`${fmt(remaining)} XP to reach it`,`${fmt(remaining)} نقطة خبرة متبقية`):hpText('Goal reached. Take a break or keep going.','حقّقت الهدف. يمكنك أخذ استراحة أو المتابعة.')}</small>
    </aside>`;
}

function hpLessonResultNavigation(m,destination,back) {
  const result = $('.result',m);
  const level = destination?.name==='level' ? destination.arg : null;
  const nextLevel = level ? curLevel() : null;
  const nextUnit = nextLevel ? curUnit(nextLevel) : null;
  const hasNext = nextLevel && nextUnit < unitsOf(nextLevel).length;
  const action = hasNext ? hpText('Start next lesson','ابدأ الدرس التالي')
    : level ? hpText('Back to lesson map','العودة إلى خريطة الدروس') : hpText('Continue','متابعة');
  $('.hp-goal-result',result).insertAdjacentHTML('afterend',`<div class="hp-outcome-dock">
    <button class="btn block" id="dn">${action}</button>
    ${hasNext?`<button class="btn ghost block" id="hp-result-map">${hpText('Lesson map','خريطة الدروس')}</button>`:''}
  </div>`);
  hpBindOutcomeActions([
    [$('#dn',result),() => {
      if (hasNext) go('lesson',{l:nextLevel,i:nextUnit});
      else if (destination) go(destination.name,destination.arg);
      else back?.();
    }],
    [$('#hp-result-map',result),()=>go('level',level)],
  ]);
  bindFact(m);
}

function hpBindOutcomeActions(entries) {
  let leaving = false;
  for (const [button, action] of entries) {
    if (!button) continue;
    button.onclick = () => {
      if (leaving || !button.isConnected) return;
      leaving = true;
      action();
    };
  }
}

function hpRiddleRound(m,round,total) {
  m.classList.add('hp-riddle-round');
  const bar = $('.gamehead + .bar',m);
  bar.outerHTML = `<div class="hp-riddle-progress"><span>${hpText('Riddle','اللغز')} <bdi>${fmt(round+1)} / ${fmt(total)}</bdi></span>
  <progress value="${round+1}" max="${total}" aria-label="${hpText('Riddle progress','التقدّم في الألغاز')}"></progress></div>`;
  const title = $('.lanternbox .q .han',m);
  title.classList.add('hp-riddle-title');
  title.setAttribute('role','heading');
  title.setAttribute('aria-level','1');
  hpReadingOrder(m);
  $('#hx',m).setAttribute('role','status');
  hpFocusHeading(title);
  scrollTo(0,0);
}

// Same score scale across the eight-riddle runs. Other game modes can have
// different speeds or difficulty settings, so avoid claiming a comparable gain.
const HP_RIDDLE_ROUNDS = 8;
const HP_RIDDLE_BEST_SCORE = HP_RIDDLE_ROUNDS * (20 + HP_RIDDLE_ROUNDS + 1);
function hpGameOutcome(m,k,score,{win=true,note=''}={}) {
  if (!m.isConnected || m.dataset.hpFinished) return;
  m.dataset.hpFinished = 'true';
  const previous = Number(S.best[k])||0;
  const record = score>previous;
  const xp = Math.min(40,8+Math.round(score/20));
  const coins = hpBatchOutcome(()=>{
    addXP(xp);
    const coins = addCoins(win?Math.min(60,10+Math.round(score/25)):5);
    if (record) S.best[k]=score;
    return coins;
  });
  hpShowOutcome(m,()=>{
    if (win) { SFX.win(); confetti(record?68:34); } else SFX.bad();
    const comparable = k==='riddles';
    const title = comparable ? hpText('Riddles complete','أكملت الألغاز') : win?t('youWin'):t('youLose');
    const gain = comparable && record && previous>0 ? score-previous : 0;
    m.innerHTML = `<div class="result rise hp-outcome">
      <div class="bigseal" aria-hidden="true">${win?(record?'冠':'赢'):'再'}</div><h1>${title}</h1>${note}
      ${record?`<div class="hp-record">${previous>0?hpText('New personal best!','رقم شخصي جديد!'):hpText('First score saved','حُفظت نتيجتك الأولى')}
        ${gain?`<small>${hpText(`+${fmt(gain)} points above your best`,`تفوقت على أفضل نتيجة بـ ${fmt(gain)} نقطة`)}</small>`:''}</div>`:''}
      ${comparable?hpStars(score,HP_RIDDLE_BEST_SCORE,Math.ceil(HP_RIDDLE_BEST_SCORE*.6)):''}
      ${hpRewardTiles([[hpText('Score','النتيجة'),score,'score'],[hpText('XP earned','نقاط الخبرة المكتسبة'),xp],[t('coins'),coins]])}
      <p class="hp-reward-detail">${win||comparable?hpText('XP and coins earned for the round and its score.','كسبت نقاط خبرة وعملات عن هذه الجولة ونتيجتها.'):hpText('You still earn XP and coins for completing the round.','كسبت نقاط خبرة وعملات لإكمال الجولة.')}</p>
      ${comparable?`<p class="hp-reward-detail">${score>=HP_RIDDLE_BEST_SCORE
        ? hpText('Perfect round. Replay for new riddles or try another game.','جولة كاملة! أعد اللعب لتجربة ألغاز جديدة أو جرّب لعبة أخرى.')
        : previous>=HP_RIDDLE_BEST_SCORE
          ? hpText('Next target: match your personal best.','الهدف التالي: عادل أفضل نتيجة لك.')
          : record||!previous
            ? hpText('Next target: solve more without hints.','الهدف التالي: حلّ المزيد من دون تلميحات.')
            : hpText(`Next target: beat ${fmt(previous)} points.`,`الهدف التالي: تجاوز ${fmt(previous)} نقطة.`)}</p>`:''}
      ${hpGoalCard()}
      <div class="hp-outcome-dock"><button class="btn block" id="again">${hpText('Play again','العب مجددًا')}</button><button class="btn ghost block" id="bk">${hpText('All games','كل الألعاب')}</button></div>
    </div>`;
    hpMountRewardedOffer(m, coins, win);
    hpBindOutcomeActions([[$('#again',m),()=>startGame(k)],[$('#bk',m),()=>go('games')]]);
    hpFocusHeading($('.result h1',m));
  });
}
