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
function hpAccountEntry(m) {
  // Insert immediately after the header, not near legal links after Settings.
  const header = $('.topbar',m);
  if (!header) return;
  header.insertAdjacentHTML('afterend',`<section class="hp-account-card" aria-labelledby="hp-account-heading">
    <div><h2 id="hp-account-heading">${hpText('Your account','حسابك')}</h2>
      <p>${hpText('Apple & Google · Optional sign-in','Apple وGoogle · تسجيل دخول اختياري')}</p></div>
    <button id="hp-account" type="button" class="btn" aria-label="${hpText('Open Apple and Google sign-in','افتح تسجيل الدخول باستخدام Apple وGoogle')}">${hpText('Open account','افتح الحساب')}</button>
    </section>`);
  $('#hp-account',m).onclick=()=>hpOpenAccount($('#hp-account',m));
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
