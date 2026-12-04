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
  if (payload && typeof payload === 'object' && !Array.isArray(payload)) S = Object.assign(hpFreshState(), hpMigrateCourseState(payload));
  else S = hpFreshState();
  hpLocalOnly(); window.__hanziHydrated = true; applyTheme(); rollDay(); save(); render();
};
window.__hanziRollback = async () => {
  const next=hpFreshState(); next.guest=true;
  const button=$('#hp-confirm'), label=button?.textContent;
  if(button){button.disabled=true;button.textContent=hpText('Deleting…','جارٍ الحذف…');}
  if(await hpReplaceProgress(next,{clearBackup:true,resetNative:true,element:button})){
    applyTheme();closeSheet();go('home');
  }else{
    if(button){button.disabled=false;button.textContent=label;}
    toast(hpText('Deletion could not finish. Free storage and try again.','تعذّر إكمال الحذف. وفّر مساحة تخزين ثم حاول مجددًا.'));
  }
};
// Both courses use the same optional native account entry. Never resurrect
// the export's demo sign-in or unsupported auth:apple/auth:google messages.
// Credentials and signed-in state remain native; continuing does not sign out
// an existing user or award progress/Pro. Cloud transfer stays explicit.
onbAccount=(m,to,arg)=>{
  m.innerHTML=hpArabicCourseMarkup('account');
  hpBindCourseView(m);
  const account=$('[data-hp-action="account"]',m);
  account.textContent=tx('تسجيل الدخول أو إدارة الحساب','Sign in or manage account','登录或管理账户');
  const next=$('[data-hp-action="home"]',m);
  next.textContent=tx('متابعة التعلّم (الحساب اختياري)','Continue learning (account optional)','继续学习（账户可选）');
  next.onclick=()=>go(to,arg);
};

const hpExternal = openUrl;
function hpShowLegal(key) {
  sheet(`<div class="hanzi-legal">${hpLegalCopy[key][S.lang==='zh'?'zh':isAr()?'ar':'en']}</div><button class="btn ghost block" id="hp-legal-close">${t('close')}</button>`, s => {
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
  const data = {lang:S.lang==='zh'?'zh':isAr()?'ar':'en', theme:S.theme==='light'?'light':'dark',
    xp:S.xp, todayXP:S.todayXP, goal:S.goal, streak:S.streak, learned:learnedIds().length};
  if (RN) return hpBridge('progress', data);
  sheet(`<h2>${hpText('Study progress','تقدّم الدراسة')}</h2>
    <div class="statgrid">${Object.entries(hpPrimary).map(([key,[en,ar]])=>`<div><b class="num">${key==='goal'?fmt(data.todayXP)+' / ':''}${fmt(data[key])}</b><span>${hpText(en,ar)}</span></div>`).join('')}</div>
    <button id="hp-progress-close" class="btn block">${t('close')}</button>`, s=>{$('#hp-progress-close',s).onclick=closeSheet;});
}
function hpOpenAccount(opener) {
    if (RN) return hpBridge('account', {lang:S.lang==='zh'?'zh':isAr()?'ar':'en', theme:S.theme==='light'?'light':'dark'});
    sheet(`<h2 id="hp-account-title" tabindex="-1">${S.lang==='zh'?'Apple 登录':hpText('Apple and Google sign-in','تسجيل الدخول باستخدام Apple وGoogle')}</h2>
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
      <div class="hp-pro-hero-copy">
        <p class="hp-pro-eyebrow">${hpText('Go beyond your first words','تجاوز كلماتك الأولى')}</p>
        <h2 id="hp-pro-title" tabindex="-1">${hpText('The Hanzi Path. With Pro.','مسار هانزي مع PRO')}</h2>
        <p>${hpText('More chapters. Deeper understanding. Explore HSK 2–6 and advanced grammar, one lesson at a time.','فصول أكثر. فهم أعمق. اكتشف دروس HSK 2–6 والقواعد المتقدمة، خطوة بخطوة.')}</p>
      </div>
      <div class="hp-pro-mascot" aria-hidden="true">${bao('cool',76)}</div>
    </header>
    <div class="hp-pro-comparison">
      <table>
        <caption>${hpText('Find your next step · Planned plans','اختر خطوتك القادمة · مقارنة الخطط المقترحة')}</caption>
        <thead><tr><th scope="col">${hpText('Your learning','تجربة التعلّم')}</th><th scope="col">${hpText('Free','مجاني')}</th><th scope="col" class="hp-pro-column"><bdi>PRO</bdi></th></tr></thead>
        <tbody>
          <tr><th scope="row">${hpText('HSK 1 lessons','دروس HSK 1')}</th><td>${hpText('Included','متاحة')}</td><td>${hpText('Included','متاحة')}</td></tr>
          <tr><th scope="row">${hpText('HSK 2–6 lessons','دروس HSK 2–6')}</th><td>${hpText('Not included','غير متاحة')}</td><td>${hpText('All 5 levels','المستويات الخمسة')}</td></tr>
          <tr><th scope="row">${hpText('Advanced grammar','القواعد المتقدمة')}</th><td>${hpText('Not included','غير متاحة')}</td><td>${hpText('Included','متاحة')}</td></tr>
          <tr><th scope="row">${hpText('Core games','الألعاب الأساسية')}</th><td>${hpText('Included','متاحة')}</td><td>${hpText('Included','متاحة')}</td></tr>
          <tr><th scope="row">${hpText('Saved progress','تقدّمك المحفوظ')}</th><td>${hpText('Preserved','محفوظ')}</td><td>${hpText('Preserved','محفوظ')}</td></tr>
        </tbody>
      </table>
    </div>
    <div class="hp-pro-price">
      <div><span class="hp-pro-period">${hpText('Monthly','شهري')}</span><p><bdi class="hp-pro-amount">37.49</bdi> <span>${hpText('SAR / month','ر.س / شهريًا')}</span></p></div>
      <div class="hp-pro-price-note"><bdi>PRO</bdi><span>${hpText('Planned price','السعر المقترح')}</span></div>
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
  for (const selector of ['#pp','#acct','#notifset','#teamb','#rs']) $(selector,m)?.remove();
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
// Never expose demo transactions, ads or accounts as real integrations.
paywall = () => {};
purchase = restorePurchases = () => Promise.resolve({ok:false,unavailable:true});
rewarded = () => Promise.resolve(false);
accountSheet = enablePush = addReport = () => {};
