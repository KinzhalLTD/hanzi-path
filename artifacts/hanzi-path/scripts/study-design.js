// Presentation only: reuse the curriculum, actions and saved state from the offline lesson engine.
const hpIconPaths = {
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-5v-6h-4v6H5a2 2 0 0 1-2-2z"/>',
  dict: '<path d="M12 5a7 7 0 0 0-4-2H3v16h5a5 5 0 0 1 4 2 5 5 0 0 1 4-2h5V3h-5a7 7 0 0 0-4 2zm0 0v16M6 7h3m6 0h3M6 11h3m6 0h3"/>',
  culture: '<path d="M12 22V2M8 4h8M8 20h8M9 6h6c6 0 6 12 0 12H9C3 18 3 6 9 6zm1 0c-2 3-2 9 0 12m4-12c2 3 2 9 0 12"/>',
  games: '<path d="M7.2 7h9.6a4 4 0 0 1 4 3.3l1 5.6a2.6 2.6 0 0 1-4.4 2.3L15 16H9l-2.4 2.2a2.6 2.6 0 0 1-4.4-2.3l1-5.6a4 4 0 0 1 4-3.3zM7.5 10v5M5 12.5h5m5.5-1.5h.01m3 3h.01"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
  review: '<path d="M3 11a9 9 0 1 1 2.6 7M3 5v6h6m3-4v5l3 2"/>',
  write: '<path d="m13 5 6 6M4 20l5-1 11-11a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  bag: '<path d="M5 7h14l1 14H4L5 7zm3 0V6a4 4 0 0 1 8 0v1"/>',
  progress: '<path d="M4 20h16M6 16v-4m6 4V8m6 8V4"/>',
  shield: '<path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3zm-4 9 3 3 5-6"/>',
  document: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm0 0v6h6M8 13h8m-8 4h6"/>',
  support: '<path d="M4 13v-1a8 8 0 0 1 16 0v1M4 12H3v6h4v-6H4zm16 0h1v6h-4v-6h3zm0 6v1a3 3 0 0 1-3 3h-4"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>',
};
function hpIcon(name) {
  return `<svg class="hp-icon hp-icon-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${hpIconPaths[name]}</svg>`;
}

// Move the existing controls, not clones: navigation, consent and the
// two-step local-data deletion confirmation keep their original handlers.
const hpOriginalProfileMenu = SCREENS.me;
SCREENS.me = (m,a) => {
  hpOriginalProfileMenu(m,a);
  const settings = $('#rz',m)?.closest('.card');
  if (!settings || !$('#revb',m) || !$('#shopb',m)) return;
  const tools = document.createElement('section');
  tools.className = 'hp-profile-tools';
  tools.setAttribute('aria-label',hpText('Learning tools and support','أدوات التعلّم والمساعدة'));
  const shortcuts = document.createElement('div');
  shortcuts.className = 'hp-menu-shortcuts';
  shortcuts.setAttribute('role','group');
  shortcuts.setAttribute('aria-label',hpText('Learning shortcuts','اختصارات التعلّم'));
  for (const [id,icon,label] of [
    ['revb','review',t('review')],
    ['shopb','bag',t('shop')],
    ['hp-progress','progress',hpText('Study progress','تقدّم الدراسة')],
  ]) {
    const button = $(`#${id}`,m);
    button.className = 'btn hp-menu-tile';
    button.type = 'button';
    button.innerHTML = `<span class="hp-menu-tile-top"><span class="hp-menu-icon">${hpIcon(icon)}</span>${id==='revb'?`<span class="hp-menu-count num">${dueIds().length}</span>`:''}</span><span class="hp-menu-label">${label}</span>`;
    shortcuts.append(button);
  }
  const resources = document.createElement('div');
  resources.className = 'hp-menu-resources';
  resources.setAttribute('role','group');
  resources.setAttribute('aria-label',hpText('Privacy, legal and help','الخصوصية والشروط والمساعدة'));
  for (const [id,icon,label] of [
    ['pv','shield',t('privacy')],
    ['hp-terms','document',t('termsL')],
    ['hp-support','support',hpText('Support','الدعم')],
    ['adp','shield',t('adPrivacy')],
  ]) {
    const button = $(`#${id}`,m);
    if (!button) continue;
    button.className = 'btn hp-menu-row';
    button.type = 'button';
    button.innerHTML = `<span class="hp-menu-icon">${hpIcon(icon)}</span><span class="hp-menu-label">${label}</span>${hpIcon('chevron')}`;
    resources.append(button);
  }
  const reset = $('#rz',m);
  reset.className = 'btn hp-menu-row hp-menu-danger';
  reset.type = 'button';
  reset.innerHTML = `<span class="hp-menu-icon">${hpIcon('trash')}</span><span class="hp-menu-label">${hpText('Delete local data','حذف البيانات المحلية')}</span>`;
  tools.append(shortcuts,resources,reset);
  settings.after(tools);
};

const hpOriginalHome = SCREENS.home;
SCREENS.home = m => {
  hpOriginalHome(m);
  m.classList.add('hp-home');
  hpAccountEntry(m);

  // Move the original lesson button rather than replacing its navigation or progress logic.
  const lesson = $('#cont',m).closest('.paper');
  const hero = $('.hero.ph',m);
  const goalCard = $('.card.goal',m);
  const stats = $('.stats',m);
  const mascot = $('#bao',m).parentElement;
  const level = curLevel();
  const total = unitsOf(level).length;
  const completed = curUnit(level);
  const hasCompletedPath = completed >= total;
  const action = $('#cont',lesson);
  action.innerHTML = `<span>${hasCompletedPath ? hpText('Revisit lesson','أعد الدرس') : S.lessons > 0 ? hpText('Continue learning','تابع التعلّم') : hpText('Start lesson','ابدأ الدرس')}</span>${hpIcon('arrow')}`;
  lesson.classList.add('hp-next-lesson');
  lesson.querySelector('.han').setAttribute('lang','zh-Hans');
  const lessonBar = $('.bar',lesson);
  lessonBar.setAttribute('role','progressbar');
  lessonBar.setAttribute('aria-label',hpText('Lessons in this level','الدروس في هذا المستوى'));
  lessonBar.setAttribute('aria-valuemax',String(total));
  lessonBar.setAttribute('aria-valuenow',String(completed));

  $('.eyebrow',hero).textContent = hpText('THE LEARNING PATH','مسار التعلّم');
  $('h1',hero).textContent = hpText('Your Mandarin path','مسارك في تعلّم المندرينية');
  const caption = document.createElement('p');
  caption.className = 'hp-hero-caption';
  caption.textContent = hpText('Learn a few words. Put them into practice.','تعلّم بضع كلمات ثم تدرّب على استخدامها.');
  hero.append(caption,lesson);

  const dailyGoal = Math.max(1, Number(S.goal) || 50);
  const todayXP = Math.max(0, Number(S.todayXP) || 0);
  const reached = todayXP >= dailyGoal;
  goalCard.innerHTML = `
    <div class="hp-goal-header"><span class="hp-goal-icon">${hpIcon('target')}</span>
      <div class="grow"><h2>${hpText('Daily goal','الهدف اليومي')}</h2><div class="sub">${hpText('Earn XP by practising','اكسب نقاط خبرة بالتدرّب')}</div></div>
      <b class="num">${fmt(Math.floor(Math.min(100,todayXP/dailyGoal*100)))}%</b>
    </div>
    <progress value="${Math.min(dailyGoal,todayXP)}" max="${dailyGoal}" aria-label="${hpText('Daily XP progress','التقدّم نحو هدف الخبرة اليومي')}"></progress>
    <div class="hp-goal-caption"><span>${reached ? hpText('Daily goal reached','حقّقت هدفك اليومي') : hpText('Study XP earned','نقاط الخبرة المكتسبة')}</span><b class="num">${fmt(todayXP)} / ${fmt(dailyGoal)}</b></div>`;
  // The existing next-rank forecast remains on Home as well as in the profile.
  const rank = rankOf(S.xp);
  if (RANK_XP[rank+1]) goalCard.insertAdjacentHTML('beforeend',`<div class="hp-rank-next sub">${hpText('Next rank','الرتبة التالية')} <span class="han" lang="zh-Hans">${RANK_HAN[rank+1]}</span><b class="num">${fmt(RANK_XP[rank+1]-S.xp)} XP</b></div>`);
  const dashboard = document.createElement('div');
  dashboard.className = 'hp-dashboard';
  const progress = document.createElement('div');
  progress.className = 'hp-dashboard-progress';
  hero.before(dashboard);
  dashboard.append(hero,progress);
  progress.append(goalCard,stats);

  const due = dueIds().filter(id => byId[id]).length;
  const shortcuts = [
    ['review', hpText('Review words','راجع الكلمات'), due ? hpText(`${fmt(due)} ready to review`,`${fmt(due)} للمراجعة`) : hpText('Nothing due yet','لا توجد كلمات مستحقّة بعد'), 'review'],
    ['write', hpText('Practice writing','تدرّب على الكتابة'),hpText('Trace Chinese characters','تتبّع الأحرف الصينية'),'writehub'],
    ['games', hpText('Play a game','العب وتعلّم'), hpText('Short learning games','ألعاب تعليمية قصيرة'),'games'],
  ];
  dashboard.insertAdjacentHTML('afterend', `<section class="hp-practice" aria-labelledby="hp-practice-title">
    <h2 id="hp-practice-title">${hpText('Quick practice','تدريب سريع')}</h2>
    <div class="hp-practice-grid">${shortcuts.map(([icon,title,subtitle,destination])=>`
      <button class="hp-shortcut" type="button" data-practice="${destination}">
        <span class="hp-shortcut-icon">${hpIcon(icon)}</span><span class="hp-shortcut-copy"><b>${title}</b><small>${subtitle}</small></span>${hpIcon('arrow')}
      </button>`).join('')}</div></section>`);
  $$('[data-practice]',m).forEach(button => {
    button.onclick = () => { SFX.tap(); go(button.dataset.practice); };
  });
  $('#rev',m)?.remove(); // The quick-practice tile replaces this duplicate link.

  // The original mascot still responds below quick practice, without competing with the lesson.
  mascot.classList.add('hp-mascot-tip');
  $('.hp-practice',m).after(mascot);
  const mockExam = $('#mockc',m);
  if (mockExam) mascot.after(mockExam);
  const mascotImage = $('#bao',mascot);
  mascotImage.tabIndex = 0;
  mascotImage.setAttribute('role','button');
  mascotImage.setAttribute('aria-label',hpText('Show another study tip','اعرض نصيحة أخرى للدراسة'));
  $('#baoq',mascot).setAttribute('aria-live','polite');
  mascotImage.onkeydown = event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); mascotImage.click(); }
  };
};

const hpOriginalOnboarding = SCREENS.onboard;
SCREENS.onboard = app => {
  hpOriginalOnboarding(app);
  const first = app.lastElementChild;
  first.classList.add('hp-onboarding');
  const hero = $('.hero',first);
  hero.classList.add('ph');
  hero.insertAdjacentHTML('afterbegin',photo('home',0,'','bg'));
  $('.lamp',hero)?.remove();
  $('h1',hero).innerHTML = 'Hanzi Path <small lang="ar" dir="rtl">مسار هانزي</small>';
  $('.seal',hero)?.setAttribute('aria-hidden','true');
  const chooserTitle = $('h2',first);
  chooserTitle.innerHTML = '<span lang="en" dir="ltr">Choose your language</span> · <bdi lang="ar" dir="rtl">اختر لغتك</bdi>';
  chooserTitle.nextElementSibling.innerHTML = '<span lang="en" dir="ltr">Meanings and menus</span> · <bdi lang="ar" dir="rtl">المعاني والقوائم</bdi>';
  $$('.lang [data-l]',first).forEach(button => {
    button.setAttribute('lang',button.dataset.l);
    button.setAttribute('dir',button.dataset.l === 'ar' ? 'rtl' : 'ltr');
    $('i',button)?.setAttribute('aria-hidden','true');
    button.addEventListener('click', () => {
      const start = $('#onew',first);
      if (start) {
        $('.grow',start).firstChild.textContent = hpText('Start first lesson','ابدأ الدرس الأول');
        start.focus();
      }
    });
  });
};

const hpOriginalGames = SCREENS.games;
SCREENS.games = m => {
  hpOriginalGames(m);
  m.classList.add('hp-games');
};
