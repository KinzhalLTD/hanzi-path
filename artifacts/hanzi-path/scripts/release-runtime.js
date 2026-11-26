// This adapter runs only in the packaged offline edition, not in the uploaded source.
const hpLegalCopy = /* HANZI_LEGAL_COPY */ null;
const hpText = (en, ar) => isAr() ? ar : en;
const hpPrimary = {
  learned: ['Words learned', 'الكلمات التي تعلّمتها'],
  xp: ['Total XP', 'إجمالي نقاط الخبرة'],
  goal: ['Daily XP goal', 'هدف الخبرة اليومي'],
};
const hpBridge = (type, extra={}) => {
  if (RN) RN.postMessage(JSON.stringify({type, ...extra}));
};
function hpLocalOnly() {
  S.pro = false;
  S.guest = true;
  for (const key of ['user','org','kpi','reports','refCode','pushOk','syncedAt']) delete S[key];
}
hpLocalOnly();
// Account authentication and tokens live entirely in the native application.
// Only the native application handles credentials. Account stays discoverable
// even when the current preview cannot authenticate.
window.__restoreHanziState = payload => {
  if (window.__hanziHydrated) return;
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) S = Object.assign(hpFreshState(), payload);
  else S = hpFreshState();
  hpLocalOnly(); window.__hanziHydrated = true; applyTheme(); rollDay(); save(); render();
};
window.__hanziRollback = () => {
  S = hpFreshState();
  hpLocalOnly(); applyTheme(); save(); closeSheet(); go('home');
};

const hpExternal = openUrl;
function hpShowLegal(key) {
  sheet(`<div class="hanzi-legal">${hpLegalCopy[key][isAr()?'ar':'en']}</div><button class="btn ghost block" id="hp-legal-close">${t('close')}</button>`, s => {
    $('#hp-legal-close',s).onclick=closeSheet;
    $$('a',s).forEach(a=>a.onclick=e=>{e.preventDefault();hpExternal(a.href);});
  });
}
openUrl = url => {
  const doc = ['privacy','terms'].find(k=>LEGAL[k]===url);
  if (doc) return hpShowLegal(doc);
  hpExternal(url);
};

function hpOpenProgress() {
  rollDay();
  const data = {lang:isAr()?'ar':'en', theme:S.theme==='light'?'light':'dark',
    xp:S.xp, todayXP:S.todayXP, goal:S.goal, streak:S.streak, learned:learnedIds().length};
  if (RN) return hpBridge('progress', data);
  sheet(`<h2>${hpText('Study progress','تقدّم الدراسة')}</h2>
    <div class="statgrid">${Object.entries(hpPrimary).map(([key,[en,ar]])=>`<div><b class="num">${key==='goal'?fmt(data.todayXP)+' / ':''}${fmt(data[key])}</b><span>${hpText(en,ar)}</span></div>`).join('')}</div>
    <button id="hp-progress-close" class="btn block">${t('close')}</button>`, s=>{$('#hp-progress-close',s).onclick=closeSheet;});
}
function hpOpenAccount(opener) {
    if (RN) return hpBridge('account', {lang:isAr()?'ar':'en', theme:S.theme==='light'?'light':'dark'});
    sheet(`<h2 id="hp-account-title" tabindex="-1">${hpText('Apple and Google sign-in','تسجيل الدخول باستخدام Apple وGoogle')}</h2>
      <p>${hpText('Sign-in is available in the enabled, signed iOS app. It is not supported in this browser preview or Expo Go. You can keep studying as a guest; progress stays on this device.','يتوفر تسجيل الدخول في نسخة iOS الموقّعة والمفعّل فيها تسجيل الدخول، وليس في معاينة المتصفح أو Expo Go. يمكنك مواصلة الدراسة كضيف؛ يبقى تقدمك محفوظًا على هذا الجهاز.')}</p>
      <button id="hp-account-close" class="btn block">${t('close')}</button>`, panel => {
        panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true');
        panel.setAttribute('aria-labelledby','hp-account-title');
        const close = $('#hp-account-close',panel);
        close.onclick=()=>{closeSheet();opener.focus();};
        panel.onkeydown=event=>{
          if(event.key==='Escape'){event.preventDefault();close.click();}
          if(event.key==='Tab'){event.preventDefault();close.focus();}
        };
        $('#hp-account-title',panel).focus();
      });
}
function hpOpenProInfo(opener) {
  // Layout entry only: never resurrect the source's demo purchase/unlock flow.
  sheet(`<div class="hp-pro-top">
      <span class="hp-pro-badge"><bdi>HANZI PATH</bdi> <b>PRO</b></span>
      <button id="hp-pro-dismiss" type="button" aria-label="${t('close')}">×</button>
    </div>
    <header class="hp-pro-story">
      <p class="hp-pro-eyebrow">${hpText('A bigger world of Chinese','آفاق أوسع مع الصينية')}</p>
      <h2 id="hp-pro-title" tabindex="-1">${hpText('Your next chapter starts here.','هنا يبدأ فصلك القادم.')}</h2>
      <p>${hpText('From your first words to a deeper understanding. Give your curiosity a path to follow.','من كلماتك الأولى إلى فهم أعمق. امنح فضولك مسارًا يستحق أن تكمله.')}</p>
      <div class="hp-pro-path" aria-label="${hpText('Planned learning path from HSK 2 to HSK 6','المسار المقترح من HSK 2 إلى HSK 6')}" dir="ltr">
        <span>HSK 2</span><i aria-hidden="true"></i><span>3</span><i aria-hidden="true"></i><span>4</span><i aria-hidden="true"></i><span>5</span><i aria-hidden="true"></i><span>HSK 6</span>
      </div>
    </header>
    <ul class="hp-pro-benefits">
      <li><span aria-hidden="true">01</span><div><h3>${hpText('Keep discovering','واصل الاكتشاف')}</h3><p>${hpText('HSK 2–6 lessons. A clear direction for what comes next.','دروس HSK 2–6. خطوات واضحة لما بعد الأساسيات.')}</p></div></li>
      <li><span aria-hidden="true">02</span><div><h3>${hpText('Make the pieces click','اربط الكلمات بالمعنى')}</h3><p>${hpText('Advanced grammar to explore how Chinese fits together.','قواعد متقدمة لتفهم كيف تُبنى الجملة الصينية.')}</p></div></li>
    </ul>
    <div class="hp-pro-price">
      <div><span>${hpText('Planned monthly plan','الخطة الشهرية المقترحة')}</span><p><bdi class="hp-pro-amount">37.45</bdi> <span>${hpText('SAR / month','ر.س / شهريًا')}</span></p></div>
      <span class="hp-pro-preserve">${hpText('Your progress stays yours','تقدّمك يبقى لك')}</span>
    </div>
    <p class="hp-pro-free">${hpText('Start free. Keep HSK 1 and core games free.','ابدأ مجانًا. يبقى HSK 1 والألعاب الأساسية مجانية.')}</p>
    <div class="hp-pro-footer">
      <p id="hp-pro-availability">${hpText('Purchases are not available in this build. Your current lesson access and saved progress are unchanged.','الشراء غير متاح في هذه النسخة. لم يتغير وصولك الحالي للدروس أو تقدمك المحفوظ.')}</p>
      <button id="hp-pro-close" type="button" class="btn block">${hpText('Back to learning','العودة للتعلّم')}</button>
    </div>`, panel=>{
      panel.classList.add('hp-pro-sheet');
      panel.setAttribute('role','dialog'); panel.setAttribute('aria-modal','true');
      panel.setAttribute('aria-labelledby','hp-pro-title');
      panel.setAttribute('aria-describedby','hp-pro-availability');
      const close=$('#hp-pro-close',panel);
      close.onclick=()=>{closeSheet();opener.focus();};
      $('#hp-pro-dismiss',panel).onclick=close.onclick;
      panel.parentElement.onclick=event=>{if(event.target===panel.parentElement)close.click();};
      panel.onkeydown=event=>{
        if(event.key==='Escape'){event.preventDefault();close.click();}
        if(event.key==='Tab'){
          const first=$('#hp-pro-dismiss',panel);
          if(event.shiftKey && (document.activeElement===first || document.activeElement===$('#hp-pro-title',panel))){
            event.preventDefault();close.focus();
          } else if(!event.shiftKey && document.activeElement===close){
            event.preventDefault();first.focus();
          }
        }
      };
      $('#hp-pro-title',panel).focus({preventScroll:true});
    });
}
function hpAccountEntry(m) {
  // Insert immediately after the header, not near legal links after Settings.
  const header = $('.topbar',m);
  if (!header) return;
  header.insertAdjacentHTML('afterend',`<div class="hp-quick-cards">
    <section class="hp-account-card" aria-labelledby="hp-account-heading">
      <div><h2 id="hp-account-heading">${hpText('Your account','حسابك')}</h2>
        <p><bdi>Apple & Google</bdi></p></div>
      <button id="hp-account" type="button" class="btn" aria-label="${hpText('Open Apple and Google sign-in','افتح تسجيل الدخول باستخدام Apple وGoogle')}">${hpText('Sign in','تسجيل الدخول')}</button>
    </section>
    <section class="hp-account-card hp-pro-card" aria-labelledby="hp-pro-heading">
      <div><h2 id="hp-pro-heading">${hpText('Pro Plan','خطة Pro')}</h2>
        <p><bdi>HSK 2–6</bdi> · ${hpText('Grammar','القواعد')}</p></div>
      <button id="hp-pro" type="button" class="btn" aria-label="${hpText('View Pro Plan details','عرض تفاصيل خطة Pro')}">${hpText('View plan','عرض الخطة')}</button>
    </section></div>`);
  $('#hp-account',m).onclick=()=>hpOpenAccount($('#hp-account',m));
  $('#hp-pro',m).onclick=()=>hpOpenProInfo($('#hp-pro',m));
}
const hpProfile = SCREENS.me;
SCREENS.me = (m,a) => {
  hpProfile(m,a);
  for (const selector of ['#pp','#acct','#notifset','#tutb','#teamb','#rs']) $(selector,m)?.remove();
  $('#cp',m)?.closest('.card')?.remove();
  hpAccountEntry(m);
  $('#pv',m).insertAdjacentHTML('beforebegin', `<button class="btn ghost block" id="hp-progress">${hpText('Study progress','تقدّم الدراسة')}</button>`);
  $('#pv',m).insertAdjacentHTML('afterend', `<button class="btn ghost block" id="hp-terms">${t('termsL')}</button><button class="btn ghost block" id="hp-support">${hpText('Support','الدعم')}</button>`);
  $('#hp-progress',m).onclick=hpOpenProgress;
  $('#hp-terms',m).onclick=()=>hpShowLegal('terms');
  $('#hp-support',m).onclick=()=>openUrl(LEGAL.support);
  const reset = $('#rz',m);
  reset.textContent=hpText('Delete local data','حذف البيانات المحلية');
  reset.onclick=()=>sheet(`<h2>${hpText('Delete local data?','هل تريد حذف البيانات المحلية؟')}</h2><p>${hpText('This permanently clears study progress, rewards, saved words, and preferences on this device.','سيؤدي هذا إلى حذف تقدمك ومكافآتك وكلماتك المحفوظة وتفضيلاتك من هذا الجهاز نهائيًا.')}</p><button class="btn red block" id="hp-confirm">${hpText('Delete data','حذف البيانات')}</button><button class="btn ghost block" id="hp-cancel">${t('no')}</button>`,s=>{
    $('#hp-confirm',s).onclick=window.__hanziRollback;
    $('#hp-cancel',s).onclick=closeSheet;
  });
};
// Never expose demo transactions, ads, cloud tutor or accounts. Keep the source intact for a future real integration.
paywall = () => {};
purchase = restorePurchases = () => Promise.resolve({ok:false,unavailable:true});
rewarded = () => Promise.resolve(false);
accountSheet = enablePush = addReport = () => {};
tutorExplain = () => {};
SCREENS.tutor = m => { route = {name:'home'}; SCREENS.home(m); };
