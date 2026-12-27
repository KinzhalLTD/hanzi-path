// Legal & support center and device check, shared by the Chinese and Arabic
// courses. The full Privacy Policy and Terms are bundled (hpLegalCopy) so they
// read offline in English, Arabic and Simplified Chinese; the web copies at
// kinzhal.space/hanzi-path are generated from the same source.
const hpLcRoutes = ['hplegal', 'hpdevice'];
const hpLcLangs = [['en', 'English', 'en', 'ltr'], ['ar', 'العربية', 'ar', 'rtl'], ['zh', '简体中文', 'zh-Hans', 'ltr']];
const hpLcIcons = {
  shield: '<path d="m12 3 8 3v6c0 4-4 7-8 9-4-2-8-5-8-9V6l8-3zm-4 9 3 3 5-6"/>',
  document: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm0 0v6h6M8 13h8m-8 4h6"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3.5 3.5 0 0 0 6 0L5 7zm14 0-3 7a3.5 3.5 0 0 0 6 0l-3-7z"/>',
  apple: '<path d="M15 4c-1 0-2 .8-2.4 1.8M16.5 8.5c-1.3-.9-2.7-.6-3.6-.2-.6.3-1.2.3-1.8 0-.9-.4-2.3-.7-3.6.2C5.6 10 5.3 13.3 6.8 16.4 7.9 18.6 9.2 20 10.4 20c.6 0 1-.4 1.6-.4s1 .4 1.6.4c1.2 0 2.4-1.3 3.4-3.2-1.6-.8-2.3-2.4-2-4.1.2-1.1.8-1.8 1.5-2.2z"/>',
  card: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/><path d="M9 10.5c.5 1.6 1.9 3 3.5 3.5l1.2-1 1.8.7"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>',
  device: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  data: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
  building: '<path d="M4 21V5l8-2v18M12 8l8 2v11M3 21h18M7 8h2m-2 4h2m-2 4h2m6-4h2m-2 4h2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4m8-4v4"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9-9-9z"/><circle cx="8" cy="8" r="1.5"/>',
  copyright: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5a3.5 3.5 0 1 0 0 5"/>',
  languages: '<path d="M4 5h9M8.5 3v2c0 4-2 7-5 8.5M6 9c1 2 3 3.6 5.5 4.5M13 21l4-9 4 9m-6.8-3h5.6"/>',
  speaker: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  text: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
  storage: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  sound: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 9l5 6m0-6-5 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  back: '<path d="M14.5 6 8.5 12l6 6"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
  warn: '<path d="M12 3 2 20h20L12 3zM12 10v4.5M12 17.5h.01"/>',
  cross: '<path d="M6 6l12 12M18 6 6 18"/>',
  dash: '<path d="M6 12h12"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4"/>',
  share: '<path d="M12 15V3m0 0L8 7m4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  up: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7M12 6.5l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16zM10 20.5a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6M12 17h.01"/>',
  theme: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
};
function hpLcIcon(name, cls) {
  const dir = name === 'chevron' || name === 'back' ? ' hp-lc-dir' : '';
  return `<svg class="hp-lc-ic${dir}${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${hpLcIcons[name] || ''}</svg>`;
}
const hpLcT = (ar, en, zh) => esc(tx(ar, en, zh));
const hpLcUiLang = () => S.lang === 'zh' ? 'zh' : isAr() ? 'ar' : 'en';
const hpLcDir = () => isAr() ? 'rtl' : 'ltr';
function hpLcBack(fallback) {
  const stack = NAV.stack, prev = stack.length > 1 ? stack[stack.length - 2] : null;
  if (prev) {
    try { const [name, arg] = JSON.parse(prev.k); return go(name, arg === null ? undefined : arg); } catch (e) { /* fall through */ }
  }
  go(fallback || (S.course === 'ar' ? 'arme' : 'me'));
}
function hpLcHeader(eyebrow, title, sub) {
  return `<header class="hp-lc-head">
    <button type="button" class="hp-lc-back" data-lc="back">${hpLcIcon('back')}<span>${hpLcT('رجوع', 'Back', '返回')}</span></button>
    <p class="hp-lc-eyebrow">${eyebrow}</p><h1 class="hp-lc-title">${title}</h1>${sub ? `<p class="hp-lc-sub">${sub}</p>` : ''}</header>`;
}
function hpLcRow(action, icon, title, sub, opts = {}) {
  return `<li><button type="button" class="hp-lc-row${opts.tone ? ' hp-lc-' + opts.tone : ''}" data-lc="${action}"${opts.arg ? ` data-lc-arg="${esc(opts.arg)}"` : ''}>
    <span class="hp-lc-row-ic">${hpLcIcon(icon)}</span>
    <span class="hp-lc-row-text"><span class="hp-lc-row-title">${title}</span>${sub ? `<span class="hp-lc-row-sub"${opts.ltrSub ? ' dir="ltr"' : ''}>${sub}</span>` : ''}</span>
    ${hpLcIcon(opts.external ? 'external' : 'chevron', 'hp-lc-row-end')}</button></li>`;
}
const hpLcGroup = (title, rows) => `<section class="hp-lc-group"><h2 class="hp-lc-group-title">${title}</h2><ul class="hp-lc-list" role="list">${rows.join('')}</ul></section>`;
function hpLcSectionCount(key) {
  return (String(hpLegalCopy[key].en).match(/<h2>/g) || []).length;
}
function hpLcEffective(lang) { return hpLegalMeta.effectiveLabel[lang || hpLcUiLang()]; }

/* ---------- Full policy reader (sheet keeps purchase/sign-in context open) ---------- */
function hpLcReaderMarkup(key, lang) {
  const doc = document.createElement('div');
  doc.innerHTML = hpLegalCopy[key][lang];
  const h1 = doc.querySelector('h1'), byline = h1?.nextElementSibling;
  const title = h1 ? h1.textContent : '';
  h1?.remove(); if (byline?.tagName === 'P') byline.remove();
  const toc = [];
  doc.querySelectorAll('h2').forEach((h, i) => {
    h.id = `hp-lc-${key}-${i + 1}`;
    h.insertAdjacentHTML('afterbegin', `<span class="hp-lc-num" aria-hidden="true">${i + 1}</span>`);
    toc.push([h.id, h.textContent.replace(/^\d+/, '')]);
  });
  const [, , langAttr, dir] = hpLcLangs.find(l => l[0] === lang);
  return `<div class="hp-lc-reader" data-doc="${key}" lang="${langAttr}" dir="${dir}">
    <div class="hp-lc-reader-top"><span class="hp-lc-badge">${hpLcIcon(key === 'privacy' ? 'shield' : 'scale')}</span>
      <div><h2 class="hp-lc-reader-title">${esc(title)}</h2>
      <p class="hp-lc-reader-meta">${esc(hpLegalMeta.name[lang])} · ${esc(hpLegalMeta.publisher)}</p>
      <p class="hp-lc-reader-meta">${esc({ en: 'Effective', ar: 'تاريخ السريان', zh: '生效日期' }[lang])}: <bdi>${esc(hpLcEffective(lang))}</bdi> · ${esc({ en: 'Governing law', ar: 'النظام المطبق', zh: '适用法律' }[lang])}: ${esc(hpLegalMeta.country[lang])}</p></div></div>
    <div class="hp-lc-langs" role="group" aria-label="${hpLcT('لغة النص', 'Document language', '文本语言')}">${hpLcLangs.map(([code, label, attr]) =>
      `<button type="button" lang="${attr}" data-lc-lang="${code}" aria-pressed="${code === lang}">${label}</button>`).join('')}</div>
    <nav class="hp-lc-toc" aria-label="${esc({ en: 'Contents', ar: 'المحتويات', zh: '目录' }[lang])}"><p class="hp-lc-toc-h">${esc({ en: 'Contents', ar: 'المحتويات', zh: '目录' }[lang])} · ${toc.length}</p>
      <ol>${toc.map(([id, text], i) => `<li><a href="#${id}" data-lc-jump="${id}"><span class="hp-lc-num">${i + 1}</span>${esc(text)}</a></li>`).join('')}</ol></nav>
    <article class="hanzi-legal hp-lc-doc">${doc.innerHTML}</article>
    <div class="hp-lc-reader-actions">
      <button type="button" class="btn ghost" data-lc-mail>${hpLcIcon('mail')}<span>${esc({ en: 'Email a question', ar: 'أرسل سؤالًا بالبريد', zh: '发送邮件咨询' }[lang])}</span></button>
      <button type="button" class="btn ghost" data-lc-web>${hpLcIcon('globe')}<span>${esc({ en: 'Web version', ar: 'النسخة على الموقع', zh: '网页版本' }[lang])}</span></button>
      <button type="button" class="btn ghost" data-lc-top>${hpLcIcon('up')}<span>${esc({ en: 'Back to top', ar: 'إلى الأعلى', zh: '回到顶部' }[lang])}</span></button>
    </div></div>`;
}
function hpLcBindReader(root, key, lang, rerender) {
  $$('[data-lc-lang]', root).forEach(b => b.onclick = () => rerender(b.dataset.lcLang));
  $$('[data-lc-jump]', root).forEach(a => a.onclick = e => {
    e.preventDefault();
    const target = root.querySelector('#' + CSS.escape(a.dataset.lcJump));
    target?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    target?.setAttribute('tabindex', '-1'); target?.focus({ preventScroll: true });
  });
  $$('.hp-lc-doc a', root).forEach(a => a.onclick = e => { e.preventDefault(); hpExternal(a.getAttribute('href')); });
  $('[data-lc-mail]', root).onclick = () => hpExternal(LEGAL.email);
  $('[data-lc-web]', root).onclick = () => hpExternal(LEGAL[key]);
  $('[data-lc-top]', root).onclick = () => root.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
hpShowLegal = function (key, opts = {}) {
  if (!hpLegalCopy[key]) return;
  let lang = opts.lang || hpLcUiLang();
  const paint = panel => {
    const host = $('.hp-lc-sheet-body', panel);
    host.innerHTML = hpLcReaderMarkup(key, lang);
    hpLcBindReader(host, key, lang, next => { lang = next; paint(panel); host.scrollIntoView({ block: 'start' }); });
  };
  sheet(`<div class="hp-lc-sheet-body"></div><button class="btn block hp-lc-close" id="hp-legal-close">${t('close')}</button>`, panel => {
    paint(panel);
    $('#hp-legal-close', panel).onclick = closeSheet;
    if (opts.section != null) requestAnimationFrame(() => $(`#hp-lc-${key}-${opts.section}`, panel)?.scrollIntoView({ block: 'start' }));
  });
};

/* ---------- Legal & support center ---------- */
SCREENS.hplegal = m => {
  const host = S.course === 'ar' ? m : (m.insertAdjacentHTML('beforeend', topbar()), m);
  const zhNum = '+966 54 724 5934';
  const version = hpAppRelease.version + (hpAppRelease.build ? ` (${hpAppRelease.build})` : '');
  const page = document.createElement('div');
  page.className = 'hp-lc-page'; page.dir = hpLcDir();
  page.innerHTML = hpLcHeader(`${esc(tx('مسار هانزي', 'Hanzi Path', '汉字之路'))} · ${esc(hpLegalMeta.publisher)}`,
      hpLcT('القانونية والدعم', 'Legal & support', '法律与支持'),
      hpLcT('اقرأ السياسات كاملة دون اتصال، وتواصل معنا، وافحص جهازك.', 'Read every policy offline, contact us and check this device.', '离线阅读全部政策、联系我们并检查此设备。')) +
    `<ul class="hp-lc-promises" aria-label="${hpLcT('التزامات الخصوصية', 'Privacy commitments', '隐私承诺')}">
      <li>${hpLcIcon('check')}${hpLcT('بلا تتبع', 'No tracking', '不跟踪')}</li>
      <li>${hpLcIcon('check')}${hpLcT('بلا ميكروفون', 'No microphone', '不使用麦克风')}</li>
      <li>${hpLcIcon('check')}${hpLcT('الحساب اختياري', 'Account optional', '账户可选')}</li>
      <li>${hpLcIcon('check')}${hpLcT('التقدم على جهازك', 'Progress on device', '进度保存在本机')}</li></ul>` +
    hpLcGroup(hpLcT('السياسات', 'Policies', '政策'), [
      hpLcRow('privacy', 'shield', hpLcT('سياسة الخصوصية', 'Privacy Policy', '隐私政策'),
        hpLcT(`${hpLcSectionCount('privacy')} أقسام · سارية من ${hpLcEffective('ar')}`, `${hpLcSectionCount('privacy')} sections · effective ${hpLcEffective('en')}`, `${hpLcSectionCount('privacy')} 个部分 · ${hpLcEffective('zh')}生效`)),
      hpLcRow('terms', 'scale', hpLcT('شروط الاستخدام', 'Terms of Use', '使用条款'),
        hpLcT(`${hpLcSectionCount('terms')} أقسام · الاشتراكات والشهادات والنظام السعودي`, `${hpLcSectionCount('terms')} sections · subscriptions, certificates, Saudi law`, `${hpLcSectionCount('terms')} 个部分 · 订阅、证书与沙特法律`)),
      hpLcRow('rights', 'data', hpLcT('بياناتك وحذف الحساب', 'Your data & account deletion', '你的数据与删除账户'),
        hpLcT('الوصول والتصحيح والحذف وفق نظام حماية البيانات الشخصية', 'Access, correction and deletion under Saudi PDPL', '依据沙特个人数据保护法访问、更正和删除')),
      hpLcRow('eula', 'apple', hpLcT('اتفاقية ترخيص Apple القياسية', 'Apple standard license (EULA)', 'Apple 标准许可协议'), hpLcT('apple.com', 'apple.com', 'apple.com'), { external: true, ltrSub: true }),
      hpLcRow('subscriptions', 'card', hpLcT('إدارة اشتراكات Apple', 'Manage Apple subscriptions', '管理 Apple 订阅'), hpLcT('الإلغاء أو التغيير في أي وقت', 'Cancel or change at any time', '随时取消或更改'), { external: true }),
    ]) +
    hpLcGroup(hpLcT('تواصل معنا', 'Contact us', '联系我们'), [
      hpLcRow('email', 'mail', hpLcT('البريد الإلكتروني', 'Email support', '邮件支持'), 'it@kinbss.org', { external: true, ltrSub: true }),
      hpLcRow('support', 'chat', hpLcT('مركز الدعم', 'Support center', '支持中心'), 'kinzhal.space/hanzi-path/support/', { external: true, ltrSub: true }),
      hpLcRow('whatsapp', 'chat', hpLcT('واتساب', 'WhatsApp', 'WhatsApp'), zhNum, { external: true, ltrSub: true }),
      hpLcRow('website', 'globe', hpLcT('الموقع الإلكتروني', 'Website', '网站'), 'kinzhal.space/hanzi-path/', { external: true, ltrSub: true }),
      hpLcRow('apps', 'globe', hpLcT('تطبيقات الناشر', 'Publisher apps', '发布者的应用'), 'kinzhal.space/apps/', { external: true, ltrSub: true }),
    ]) +
    hpLcGroup(hpLcT('الجهاز', 'This device', '此设备'), [
      hpLcRow('device', 'device', hpLcT('فحص الجهاز', 'Device check', '设备检查'),
        hpLcT('الأصوات والتخزين والنص العربي والصيني والاتصال', 'Voices, storage, Arabic and Chinese text, connection', '语音、存储、阿拉伯文与中文显示、网络')),
    ]) +
    `<section class="hp-lc-group"><h2 class="hp-lc-group-title">${hpLcT('عن التطبيق', 'About', '关于')}</h2><dl class="hp-lc-about">
      <div>${hpLcIcon('building')}<dt>${hpLcT('الناشر', 'Publisher', '发布者')}</dt><dd dir="ltr">${esc(hpLegalMeta.publisher)}</dd></div>
      <div>${hpLcIcon('scale')}<dt>${hpLcT('النظام المطبق', 'Governing law', '适用法律')}</dt><dd>${esc(hpLegalMeta.country[hpLcUiLang()])}</dd></div>
      <div>${hpLcIcon('calendar')}<dt>${hpLcT('تاريخ سريان السياسات', 'Policies effective', '政策生效')}</dt><dd><bdi>${esc(hpLcEffective())}</bdi></dd></div>
      <div>${hpLcIcon('tag')}<dt>${hpLcT('الإصدار', 'Version', '版本')}</dt><dd dir="ltr">${esc(version)}</dd></div>
      <div>${hpLcIcon('languages')}<dt>${hpLcT('لغات الواجهة', 'Interface languages', '界面语言')}</dt><dd>English · العربية · 简体中文</dd></div>
      <div>${hpLcIcon('copyright')}<dt>${hpLcT('حقوق النشر', 'Copyright', '版权')}</dt><dd dir="ltr">© 2026 ${esc(hpLegalMeta.publisher)}</dd></div>
    </dl></section>`;
  host.appendChild(page);
  $$('[data-lc]', page).forEach(b => b.onclick = () => {
    const action = b.dataset.lc;
    if (action === 'back') return hpLcBack();
    if (action === 'privacy' || action === 'terms') return hpShowLegal(action);
    if (action === 'rights') return hpShowLegal('privacy', { section: hpLcSectionCount('privacy') - 1 });
    if (action === 'device') return go('hpdevice');
    const links = { eula: LEGAL.eula, subscriptions: 'https://apps.apple.com/account/subscriptions', email: LEGAL.email, support: LEGAL.support, whatsapp: LEGAL.whatsapp, website: LEGAL.website, apps: LEGAL.apps };
    if (links[action]) hpExternal(links[action]);
  });
};

/* ---------- Device check ---------- */
let hpDeviceState = null;
const hpDeviceSamples = { ar: 'مَرْحَبًا بِكَ فِي مَسَارِ هَانْزِي', zh: '你好，欢迎来到汉字之路。' };
function hpDeviceCanvasText(text, font) {
  try {
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d'); g.font = font; g.textBaseline = 'middle'; g.fillStyle = '#000';
    g.fillText(text, 8, 32);
    return { width: g.measureText(text).width, pixels: Array.from(g.getImageData(0, 0, 64, 64).data.filter((_, i) => i % 4 === 3)).join(',') };
  } catch (e) { return null; }
}
async function hpDeviceLocalChecks() {
  const out = {};
  try {
    if (document.fonts?.load) await document.fonts.load('32px "Noto Naskh Arabic"', 'سلام');
    const font = '32px "Noto Naskh Arabic", serif';
    const joined = hpDeviceCanvasText('سلام', font)?.width || 0;
    const separate = ['س', 'ل', 'ا', 'م'].reduce((sum, ch) => sum + (hpDeviceCanvasText(ch, font)?.width || 0), 0);
    const probe = document.createElement('p'); probe.dir = 'rtl'; probe.hidden = true; document.body.appendChild(probe);
    const rtl = getComputedStyle(probe).direction === 'rtl'; probe.remove();
    out.arabicText = joined > 0 && separate > 0 && joined < separate * 0.97 && rtl;
  } catch (e) { out.arabicText = false; }
  const han = hpDeviceCanvasText('汉', '40px "PingFang SC","Noto Sans SC",sans-serif');
  const missing = hpDeviceCanvasText('\uFFFF', '40px "PingFang SC","Noto Sans SC",sans-serif');
  out.chineseText = !!han && !!missing && han.pixels !== missing.pixels && han.width > 20;
  out.legalOffline = ['privacy', 'terms'].every(k => ['en', 'ar', 'zh'].every(l => String(hpLegalCopy[k]?.[l] || '').length > 400));
  out.layout = { w: Math.round(innerWidth), h: Math.round(innerHeight), dir: hpLcDir() };
  out.sound = !!S.sound && S.sound !== 'off';
  out.fontScale = Number(getComputedStyle(document.documentElement).getPropertyValue('--hp-font-scale')) || 1;
  return out;
}
async function hpDeviceWebFallback() {
  let storage = false;
  try { localStorage.setItem('hp-device-check', '1'); storage = localStorage.getItem('hp-device-check') === '1'; localStorage.removeItem('hp-device-check'); } catch (e) { storage = false; }
  let voices = null;
  try {
    const list = await Promise.race([hpWaitForDeviceVoices(), new Promise(r => setTimeout(() => r([]), 2500))]);
    const sum = re => { const v = list.filter(x => re.test(x.lang)); return { count: v.length, enhanced: 0, saudi: v.some(x => /^ar-SA$/i.test(x.lang)), regions: [...new Set(v.map(x => x.lang))].slice(0, 8) }; };
    voices = { arabic: sum(/^ar(?:[-_]|$)/i), mandarin: sum(/^(?:zh[-_]?(?:CN|Hans|TW)|cmn)/i) };
  } catch (e) { voices = null; }
  return { ok: true, preview: true, platform: 'web', os: navigator.platform || '', appVersion: hpAppRelease.version, build: hpAppRelease.build,
    arabic: voices?.arabic || null, mandarin: voices?.mandarin || null, storage, freeMB: null,
    network: { state: navigator.onLine === false ? 'offline' : 'online' } };
}
async function hpDeviceRun() {
  hpDeviceState = { running: true, at: new Date(), voiceTest: hpDeviceState?.voiceTest || {} };
  hpDevicePaint();
  const [nativeReport, local] = await Promise.all([
    RN ? Promise.race([native('deviceCheck', {}), new Promise(r => setTimeout(() => r({ ok: false, timeout: true }), 15000))]) : hpDeviceWebFallback(),
    hpDeviceLocalChecks(),
  ]);
  hpDeviceState = { running: false, at: new Date(), report: nativeReport?.ok ? nativeReport : null, local, voiceTest: hpDeviceState.voiceTest };
  hpDevicePaint();
}
function hpDeviceRows() {
  const st = hpDeviceState || {}, r = st.report, l = st.local || {}, vt = st.voiceTest || {};
  const rows = [];
  const add = (id, icon, title, status, detail, fix) => rows.push({ id, icon, title, status, detail, fix });
  const voiceDetail = (v, name) => !v ? tx('تعذّرت قراءة قائمة الأصوات.', 'The voice list could not be read.', '无法读取语音列表。')
    : v.count ? tx(`${v.count} صوت ${name}${v.enhanced ? ` · ${v.enhanced} محسّن` : ''}${v.saudi ? ' · يشمل السعودية' : ''}`,
      `${v.count} ${name} voice${v.count > 1 ? 's' : ''}${v.enhanced ? ` · ${v.enhanced} enhanced` : ''}${v.saudi ? ' · includes Saudi Arabic' : ''}`,
      `${v.count} 个${name}语音${v.enhanced ? ` · ${v.enhanced} 个增强` : ''}${v.saudi ? ' · 含沙特阿拉伯语' : ''}`)
      : tx(`لا يوجد صوت ${name} مثبّت.`, `No ${name} voice is installed.`, `未安装${name}语音。`);
  const installFix = lang => tx(`الإعدادات ← تسهيلات الاستخدام ← المحتوى المنطوق ← الأصوات ← ${lang}`, `Settings → Accessibility → Spoken Content → Voices → ${lang}`, `设置 → 辅助功能 → 朗读内容 → 声音 → ${lang}`);
  add('storage', 'storage', tx('حفظ التقدم', 'Saved progress', '进度保存'), !r ? 'fail' : r.storage ? 'pass' : 'fail',
    r?.storage ? tx('نجحت تجربة كتابة وقراءة وحذف على هذا الجهاز.', 'A write, read and delete test succeeded on this device.', '本机写入、读取和删除测试成功。') : tx('تعذّر الحفظ. وفّر مساحة ثم أعد الفحص.', 'Saving failed. Free some space and run the check again.', '保存失败。请释放空间后重新检查。'));
  if (r && r.freeMB != null) add('space', 'data', tx('المساحة المتاحة', 'Free space', '可用空间'), r.freeMB >= 200 ? 'pass' : 'warn',
    `${r.freeMB.toLocaleString('en-US')} MB`, r.freeMB < 200 ? tx('وفّر 200 م.ب على الأقل لحفظ التقدم والشهادات.', 'Keep at least 200 MB free for progress and certificates.', '建议至少保留 200 MB 用于保存进度和证书。') : '');
  add('arvoice', 'speaker', tx('الصوت العربي', 'Arabic voice', '阿拉伯语语音'), r?.arabic?.count ? 'pass' : 'warn',
    voiceDetail(r?.arabic, tx('عربي', 'Arabic', '阿拉伯语')), r?.arabic?.count ? '' : installFix(tx('العربية', 'Arabic', '阿拉伯语')));
  add('zhvoice', 'speaker', tx('الصوت الصيني', 'Mandarin voice', '普通话语音'), r?.mandarin?.count ? 'pass' : 'warn',
    voiceDetail(r?.mandarin, tx('صيني', 'Mandarin', '普通话')), r?.mandarin?.count ? '' : installFix(tx('الصينية', 'Chinese', '中文')));
  add('timing', 'text', tx('تظليل الكلمات العربية', 'Arabic word highlighting', '阿拉伯语逐词高亮'),
    vt.ar == null ? 'idle' : vt.ar.timing ? 'pass' : vt.ar.ok ? 'warn' : 'fail',
    vt.ar == null ? tx('اضغط «اختبر الصوت العربي» لفحص توقيت الكلمات.', 'Tap “Test Arabic voice” to check word timing.', '点击“测试阿拉伯语语音”以检查逐词时间。')
      : vt.ar.timing ? tx('يرسل الصوت توقيت الكلمات؛ التظليل يعمل.', 'The voice sends word timing; highlighting works.', '该语音提供逐词时间，高亮可用。')
        : vt.ar.ok ? tx('تشغيل الصوت نجح دون توقيت للكلمات.', 'Audio played, but without word timing.', '语音已播放，但未提供逐词时间。') : tx('تعذّر تشغيل الصوت العربي.', 'Arabic audio could not play.', '无法播放阿拉伯语语音。'),
    vt.ar && !vt.ar.timing ? tx('جرّب صوتًا عربيًا محسّنًا من إعدادات الجهاز.', 'Try an enhanced Arabic voice in device settings.', '请在设备设置中尝试增强版阿拉伯语语音。') : '');
  add('artext', 'languages', tx('عرض النص العربي', 'Arabic text display', '阿拉伯文显示'), l.arabicText ? 'pass' : 'fail',
    l.arabicText ? tx('الحروف متصلة والاتجاه من اليمين إلى اليسار بخط نسخ مضمّن.', 'Letters join and read right-to-left with the bundled Naskh font.', '字母正确连写，从右到左显示，使用内置 Naskh 字体。') : tx('لم يُتحقق من اتصال الحروف.', 'Letter joining could not be confirmed.', '无法确认字母连写。'));
  add('zhtext', 'languages', tx('عرض الأحرف الصينية', 'Chinese character display', '中文显示'), l.chineseText ? 'pass' : 'warn',
    l.chineseText ? tx('يتوفر خط صيني على الجهاز.', 'A Chinese font is available on this device.', '此设备提供中文字体。') : tx('قد تظهر بعض الأحرف كمربعات.', 'Some characters may appear as boxes.', '部分汉字可能显示为方框。'));
  add('sound', 'sound', tx('صوت التطبيق', 'App sound', '应用声音'), l.sound ? 'pass' : 'warn',
    l.sound ? tx('الصوت مفعّل في التطبيق.', 'Sound is on in the app.', '应用内声音已开启。') : tx('الصوت متوقف في إعدادات التطبيق.', 'Sound is turned off in app settings.', '应用设置中的声音已关闭。'),
    l.sound ? '' : tx('شغّله من الإعدادات ← الصوت.', 'Turn it on in Settings → Sound.', '请在 设置 → 声音 中开启。'));
  const net = r?.network;
  add('network', 'wifi', tx('الاتصال والموقع', 'Connection & website', '网络与网站'), !net ? 'idle' : net.state === 'online' ? (net.status === undefined || (net.status >= 200 && net.status < 400) ? 'pass' : 'info') : 'info',
    !net ? '' : net.state === 'offline' ? tx('دون اتصال. الدروس والسياسات تعمل دون إنترنت.', 'Offline. Lessons and policies still work without internet.', '离线。课程和政策无需网络也可使用。')
      : net.status === undefined ? tx('متصل (معاينة المتصفح: يُفحص الموقع في تطبيق الآيفون).', 'Online (browser preview: the website is checked in the iPhone app).', '在线（浏览器预览：网站在 iPhone 应用中检查）。')
        : net.status >= 200 && net.status < 400 ? tx('متصل · kinzhal.space/hanzi-path متاح.', 'Online · kinzhal.space/hanzi-path is reachable.', '在线 · kinzhal.space/hanzi-path 可访问。')
          : tx(`متصل · ردّ الموقع بالرمز ${net.status}. النص الكامل للسياسات متاح داخل التطبيق.`, `Online · the website returned HTTP ${net.status}. Full policies are available in the app.`, `在线 · 网站返回 HTTP ${net.status}。完整政策可在应用内阅读。`));
  add('legal', 'shield', tx('السياسات دون اتصال', 'Policies offline', '离线政策'), l.legalOffline ? 'pass' : 'fail',
    l.legalOffline ? tx('الخصوصية والشروط مضمّنة بثلاث لغات.', 'Privacy and Terms are bundled in three languages.', '隐私政策和使用条款已内置三种语言。') : tx('نص السياسات غير مكتمل.', 'Policy text is incomplete.', '政策文本不完整。'));
  add('display', 'device', tx('الشاشة وحجم النص', 'Screen & text size', '屏幕与文字大小'), 'info',
    `${l.layout ? `${l.layout.w} × ${l.layout.h} pt · ${l.layout.dir.toUpperCase()}` : ''} · ${tx('حجم النص', 'Text', '文字')} ${Math.round(((r?.fontScale) || l.fontScale || 1) * 100)}%`);
  add('version', 'tag', tx('الإصدار', 'Version', '版本'), 'info',
    `${r?.appVersion || hpAppRelease.version}${(r?.build || hpAppRelease.build) ? ` (${r?.build || hpAppRelease.build})` : ''} · ${r?.platform === 'ios' ? 'iOS' : r?.platform === 'android' ? 'Android' : tx('معاينة المتصفح', 'Browser preview', '浏览器预览')} ${r?.os || ''}`.trim());
  return rows;
}
const hpDeviceStatusLabel = s => ({ pass: tx('جاهز', 'Ready', '正常'), warn: tx('يحتاج انتباهًا', 'Needs attention', '需注意'), fail: tx('مشكلة', 'Problem', '有问题'), info: tx('معلومة', 'Info', '信息'), idle: tx('لم يُختبر', 'Not tested', '未测试') })[s];
const hpDeviceStatusIcon = s => ({ pass: 'check', warn: 'warn', fail: 'cross', info: 'info', idle: 'dash' })[s];
function hpDeviceReportText() {
  const rows = hpDeviceRows(), at = hpDeviceState?.at || new Date();
  const en = { pass: 'OK', warn: 'ATTENTION', fail: 'PROBLEM', info: 'INFO', idle: 'NOT TESTED' };
  const titles = { storage: 'Saved progress', space: 'Free space', arvoice: 'Arabic voice', zhvoice: 'Mandarin voice', timing: 'Arabic word timing', artext: 'Arabic text', zhtext: 'Chinese text', sound: 'App sound', network: 'Connection', legal: 'Policies offline', display: 'Screen', version: 'Version' };
  const r = hpDeviceState?.report || {}, vt = hpDeviceState?.voiceTest || {};
  const facts = {
    arvoice: r.arabic ? `${r.arabic.count} voices${r.arabic.saudi ? ', ar-SA' : ''}${r.arabic.enhanced ? `, ${r.arabic.enhanced} enhanced` : ''}` : 'unknown',
    zhvoice: r.mandarin ? `${r.mandarin.count} voices${r.mandarin.enhanced ? `, ${r.mandarin.enhanced} enhanced` : ''}` : 'unknown',
    space: r.freeMB != null ? `${r.freeMB} MB` : '', network: r.network ? `${r.network.state}${r.network.status ? ` HTTP ${r.network.status}` : ''}` : '',
    timing: vt.ar ? (vt.ar.timing ? 'word timing received' : vt.ar.ok ? 'played without timing' : 'did not play') : '',
    version: `${r.appVersion || hpAppRelease.version} (${r.build || hpAppRelease.build || '-'}) ${r.platform || 'web'} ${r.os || ''}`.trim(),
    display: (() => { const l = hpDeviceState?.local?.layout; return l ? `${l.w}x${l.h} ${l.dir}, UI ${S.lang}, course ${S.course}` : ''; })(),
  };
  return ['Hanzi Path device check', at.toISOString().slice(0, 16).replace('T', ' ') + ' UTC',
    ...rows.map(row => `${en[row.status]} - ${titles[row.id]}${facts[row.id] ? ': ' + facts[row.id] : ''}`),
    'No personal data or study progress is included.'].join('\n');
}
async function hpDeviceVoiceTest(kind, button) {
  if (!hpDeviceState) return;
  button.disabled = true;
  const sample = $(`[data-dev-sample="${kind}"]`, $('#app'));
  try {
    if (kind === 'ar') {
      let timing = false;
      const observer = sample ? new MutationObserver(() => { if (sample.querySelector('.is-speaking')) timing = true; }) : null;
      observer?.observe(sample, { subtree: true, attributes: true, attributeFilter: ['class'] });
      const ok = typeof hpArSpeak === 'function' ? await hpArSpeak(hpDeviceSamples.ar, .8, sample?.parentElement || $('#app'), sample) : false;
      if (ok && !RN) await new Promise(r => setTimeout(r, 3500));
      observer?.disconnect();
      hpDeviceState.voiceTest.ar = { ok: !!ok, timing };
    } else {
      let ok = false;
      if (RN) ok = !!(await native('speak', { text: hpDeviceSamples.zh, lang: 'zh-CN', rate: .8 }))?.ok;
      else { const voices = (await hpWaitForDeviceVoices()).filter(v => /^zh/i.test(v.lang)); if (voices.length) { const u = new SpeechSynthesisUtterance(hpDeviceSamples.zh); u.voice = voices[0]; u.lang = voices[0].lang; speechSynthesis.speak(u); ok = true; } }
      hpDeviceState.voiceTest.zh = { ok };
      if (!ok) toast(tx('لا يتوفر صوت صيني. ثبّته من إعدادات الجهاز.', 'No Mandarin voice is available. Install one in device settings.', '没有可用的普通话语音，请在设备设置中安装。'));
    }
  } finally {
    if (route.name === 'hpdevice') hpDevicePaint();
  }
}
function hpDevicePaint() {
  const page = $('#hp-device-page');
  if (!page) return;
  const st = hpDeviceState || {}, rows = st.report || st.local ? hpDeviceRows() : [];
  const counted = rows.filter(r => r.status !== 'info' && r.status !== 'idle');
  const ready = counted.filter(r => r.status === 'pass').length, attention = counted.length - ready;
  const pct = counted.length ? Math.round(ready / counted.length * 100) : 0;
  const summary = $('#hp-device-summary', page), list = $('#hp-device-list', page);
  summary.className = 'hp-lc-summary' + (st.running ? ' is-running' : attention ? ' is-warn' : counted.length ? ' is-pass' : '');
  summary.innerHTML = st.running ? `<span class="hp-lc-ring" style="--p:0"><span>…</span></span><div><p class="hp-lc-sum-title" role="status">${hpLcT('جارٍ الفحص…', 'Checking…', '检查中…')}</p><p class="hp-lc-sum-sub">${hpLcT('يستغرق بضع ثوانٍ.', 'This takes a few seconds.', '需要几秒钟。')}</p></div>`
    : `<span class="hp-lc-ring" style="--p:${pct}"><span dir="ltr">${ready}/${counted.length}</span></span><div><p class="hp-lc-sum-title" role="status">${attention ? hpLcT(`${attention} عنصر يحتاج انتباهًا`, `${attention} item${attention > 1 ? 's' : ''} need${attention > 1 ? '' : 's'} attention`, `${attention} 项需要注意`) : hpLcT('كل شيء جاهز للتعلّم', 'Everything is ready for learning', '一切就绪，可以学习')}</p>
      <p class="hp-lc-sum-sub">${hpLcT('آخر فحص', 'Last checked', '上次检查')} <bdi dir="ltr">${esc((st.at || new Date()).toLocaleTimeString(S.lang === 'zh' ? 'zh-CN' : isAr() ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' }))}</bdi>${st.report?.preview ? ' · ' + hpLcT('معاينة المتصفح', 'browser preview', '浏览器预览') : ''}</p></div>`;
  list.innerHTML = rows.map(row => `<li class="hp-lc-check is-${row.status}" data-check="${row.id}">
      <span class="hp-lc-row-ic">${hpLcIcon(row.icon)}</span>
      <div class="hp-lc-check-body"><p class="hp-lc-check-title">${esc(row.title)}</p>${row.detail ? `<p class="hp-lc-check-detail" dir="auto">${esc(row.detail)}</p>` : ''}${row.fix ? `<p class="hp-lc-check-fix">${hpLcIcon('info')}<span>${esc(row.fix)}</span></p>` : ''}</div>
      <span class="hp-lc-pill">${hpLcIcon(hpDeviceStatusIcon(row.status))}<span>${esc(hpDeviceStatusLabel(row.status))}</span></span></li>`).join('');
  $$('[data-dev]', page).forEach(b => b.disabled = !!st.running);
  const report = $('#hp-device-report', page);
  if (report && rows.length) report.value = hpDeviceReportText();
}
SCREENS.hpdevice = m => {
  const host = S.course === 'ar' ? m : (m.insertAdjacentHTML('beforeend', topbar()), m);
  const page = document.createElement('div');
  page.className = 'hp-lc-page'; page.id = 'hp-device-page'; page.dir = hpLcDir();
  page.innerHTML = hpLcHeader(hpLcT('القانونية والدعم', 'Legal & support', '法律与支持'), hpLcT('فحص الجهاز', 'Device check', '设备检查'),
      hpLcT('يُجرى الفحص على هذا الجهاز ولا يُرفع شيء.', 'Checks run on this device. Nothing is uploaded.', '检查在本机进行，不会上传任何内容。')) +
    `<div id="hp-device-summary" class="hp-lc-summary"></div>
    <div class="hp-lc-actions"><button type="button" class="btn" data-dev="run">${hpLcIcon('refresh')}<span>${hpLcT('أعد الفحص', 'Run again', '重新检查')}</span></button></div>
    <ul id="hp-device-list" class="hp-lc-checks" role="list"></ul>
    <section class="hp-lc-group"><h2 class="hp-lc-group-title">${hpLcT('اختبر الأصوات', 'Test voices', '测试语音')}</h2>
      <div class="hp-lc-sample"><p class="hp-lc-sample-ar"><span data-dev-sample="ar" lang="ar" dir="rtl" class="hp-ar-learning">${hpDeviceSamples.ar}</span></p>
        <button type="button" class="btn ghost" data-dev="ar">${hpLcIcon('speaker')}<span>${hpLcT('اختبر الصوت العربي', 'Test Arabic voice', '测试阿拉伯语语音')}</span></button></div>
      <div class="hp-lc-sample"><p class="hp-lc-sample-zh" lang="zh-Hans" data-dev-sample="zh">${hpDeviceSamples.zh}</p>
        <button type="button" class="btn ghost" data-dev="zh">${hpLcIcon('speaker')}<span>${hpLcT('اختبر الصوت الصيني', 'Test Mandarin voice', '测试普通话语音')}</span></button></div>
    </section>
    <section class="hp-lc-group"><h2 class="hp-lc-group-title">${hpLcT('المساعدة', 'Get help', '获取帮助')}</h2>
      <p class="hp-lc-note">${hpLcT('التقرير بالإنجليزية لفريق الدعم، ولا يتضمن بيانات شخصية أو تقدمك.', 'The report is in English for our support team and contains no personal data or study progress.', '报告为英文，供支持团队使用，不含个人数据或学习进度。')}</p>
      <div class="hp-lc-actions hp-lc-actions-grid">
        <button type="button" class="btn ghost" data-dev="mail">${hpLcIcon('mail')}<span>${hpLcT('أرسل التقرير بالبريد', 'Email report', '邮件发送报告')}</span></button>
        <button type="button" class="btn ghost" data-dev="share">${hpLcIcon('share')}<span>${hpLcT('شارك التقرير', 'Share report', '分享报告')}</span></button>
        ${RN ? `<button type="button" class="btn ghost" data-dev="settings">${hpLcIcon('settings')}<span>${hpLcT('افتح إعدادات الجهاز', 'Open device settings', '打开设备设置')}</span></button>` : ''}
      </div>
      <details class="hp-lc-details"><summary>${hpLcT('عرض نص التقرير', 'Show report text', '显示报告文本')}</summary><textarea id="hp-device-report" readonly dir="ltr" lang="en" rows="9" aria-label="${hpLcT('نص التقرير', 'Report text', '报告文本')}"></textarea></details>
    </section>`;
  host.appendChild(page);
  $('[data-lc="back"]', page).onclick = () => hpLcBack();
  $$('[data-dev]', page).forEach(b => b.onclick = async () => {
    const action = b.dataset.dev;
    if (action === 'run') return hpDeviceRun();
    if (action === 'ar' || action === 'zh') return hpDeviceVoiceTest(action, b);
    if (action === 'settings') return native('device:settings', {});
    const text = hpDeviceReportText();
    if (action === 'mail') return hpExternal(`mailto:it@kinbss.org?subject=${encodeURIComponent('Hanzi Path device check')}&body=${encodeURIComponent(text)}`);
    if (action === 'share') {
      if (RN) return native('share', { text });
      if (navigator.share) return navigator.share({ text }).catch(() => {});
      try { await navigator.clipboard.writeText(text); toast(tx('نُسخ التقرير.', 'Report copied.', '报告已复制。')); }
      catch (e) { const d = $('.hp-lc-details', page); d.open = true; $('#hp-device-report', page).select(); }
    }
  });
  if (!hpDeviceState || (!hpDeviceState.running && Date.now() - hpDeviceState.at > 60000)) hpDeviceRun(); else hpDevicePaint();
};

/* ---------- Entry points and navigation ---------- */
const hpLcTabOf = tabOf;
tabOf = n => hpLcRoutes.includes(n) ? 'me' : hpLcTabOf(n);
const hpLcProfile = SCREENS.me;
SCREENS.me = (m, a) => {
  hpLcProfile(m, a);
  const resources = $('.hp-menu-resources', m);
  if (!resources || $('#hp-legal-center', m)) return;
  for (const [id, icon, label, sub] of [
    ['hp-device-check', 'device', tx('فحص الجهاز', 'Device check', '设备检查'), tx('الأصوات والتخزين والنص', 'Voices, storage and text', '语音、存储与文字')],
    ['hp-legal-center', 'scale', tx('القانونية والدعم', 'Legal & support', '法律与支持'), tx('الخصوصية والشروط والتواصل', 'Privacy, terms and contact', '隐私、条款与联系')],
  ]) {
    const button = document.createElement('button');
    button.id = id; button.type = 'button'; button.className = 'btn hp-menu-row';
    button.innerHTML = `<span class="hp-menu-icon">${hpLcIcon(icon)}</span><span class="hp-menu-label">${esc(label)}<small class="hp-menu-sub">${esc(sub)}</small></span>${hpLcIcon('chevron')}`;
    button.onclick = () => go(id === 'hp-legal-center' ? 'hplegal' : 'hpdevice');
    resources.prepend(button);
  }
};
