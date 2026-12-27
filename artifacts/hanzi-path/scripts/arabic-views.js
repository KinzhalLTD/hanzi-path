/* Hanzi Path - Arabic course views. Pure renderers: return inner HTML only. */
(function () {
  'use strict';
  var E = function (v) { return esc(v == null ? '' : String(v)); };
  var T = function (ar, en, zh) { return tx(ar, en, zh); };
  var num = function (v) { var n = Number(v); return isFinite(n) ? n : 0; };
  var pct = function (a, b) { b = num(b); return b > 0 ? Math.max(0, Math.min(100, Math.round(num(a) / b * 100))) : 0; };
  // Geometry from the publisher's uploaded 2_ui_icons/svg artwork.
  // Keep currentColor: completion, disabled and warning states must retain
  // their accessible semantic colours rather than forcing every state gold.
  var IC = {
    home:'<path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-4.5a2 2 0 0 1 4 0V19"/>',
    alphabet:'<path d="M18 6c0 6-3 10-8 10H5"/><circle cx="13" cy="20" r="1.2" fill="currentColor" stroke="none"/><path d="M6 6v4"/>',
    phonics:'<path d="M4 12h2M8 8v8M12 5v14M16 9v6M20 11v2"/>',
    units:'<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5"/>',
    grammar:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5V21M8 7.5h8M8 11h6"/>',
    review:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 3.5v4h4"/>',
    me:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    settings:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/>',
    speaker:'<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9.2a3.8 3.8 0 0 1 0 5.6M18.3 6.6a7.6 7.6 0 0 1 0 10.8"/>',
    slow:'<path d="M3 9.5h3L10 6v12l-4-3.5H3z" fill="currentColor"/><circle cx="17" cy="12" r="4.5"/><path d="M17 9.5V12l1.6 1.2"/>',
    back:'<path d="M14.5 6 8.5 12l6 6"/>',
    forward:'<path d="M9.5 6l6 6-6 6"/>',
    check:'<path d="M4.5 12.5l4.8 4.8L19.5 7"/>',
    lock:'<rect x="5" y="10.5" width="14" height="10.5" rx="2.2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v3"/>',
    star:'<path d="M12 3.3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.7l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>',
    seal:'<path d="M12 2.8l2.2 2 3-.3.7 2.9 2.6 1.6-1.2 2.7 1.2 2.7-2.6 1.6-.7 2.9-3-.3-2.2 2-2.2-2-3 .3-.7-2.9-2.6-1.6 1.2-2.7-1.2-2.7 2.6-1.6.7-2.9 3 .3z"/><path d="M8.5 12.2 11 14.6l4.5-5"/>'
  };
  var DIR = { back:1, forward:1 };
  function icon(name, cls) {
    if (!Object.prototype.hasOwnProperty.call(IC, name)) return '';
    var g = IC[name];
    return '<svg class="hp-ar-ic hp-ar-ic-' + name + (DIR[name] ? ' hp-ar-ic-dir' : '') + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + g + '</svg>';
  }
  window.hpArIcon = function (name, cls) { return icon(String(name || ''), cls ? String(cls).replace(/[^\w\- ]/g, '') : ''); };

  function ar(text, cls) { return '<span class="hp-ar-learning ' + (cls || '') + '" dir="rtl" lang="ar">' + E(text) + '</span>'; }
  function zh(text, cls) { return '<span class="' + (cls || '') + '" dir="ltr" lang="zh-Hans">' + E(text) + '</span>'; }
  function audio(text, label) {
    if (!text) return '';
    return '<div class="hp-ar-audio-row">' +
      '<button type="button" class="hp-ar-btn hp-ar-audio" data-ar-audio="' + E(text) + '" data-ar-rate="0.8"><span class="hp-ar-speaker" aria-hidden="true">' + icon('speaker') + '</span>' + E(label || T('استمع', 'Listen', '播放')) + '</button>' +
      '<button type="button" class="hp-ar-btn hp-ar-audio hp-ar-audio-slow" data-ar-audio="' + E(text) + '" data-ar-rate="0.55"><span class="hp-ar-speaker" aria-hidden="true">' + icon('slow') + '</span>' + E(T('ببطء', 'Slow', '慢速')) + '</button></div>';
  }
  function back(route, id) {
    return '<button type="button" class="hp-ar-back" data-ar-route="' + route + '"' + (id ? ' data-ar-id="' + E(id) + '"' : '') + '><span class="hp-ar-chev hp-ar-chev-back" aria-hidden="true">' + icon('back') + '</span>' + E(T('رجوع', 'Back', '返回')) + '</button>';
  }
  function head(eyebrow, title, sub, backRoute, kindIc) {
    return '<header class="hp-ar-head">' + (backRoute ? back(backRoute) : '') +
      '<p class="hp-ar-eyebrow">' + (kindIc ? icon(kindIc, 'hp-ar-eb-ic') : '') + E(eyebrow) + '</p><h1 class="hp-ar-title" dir="auto">' + E(title) + '</h1>' +
      (sub ? '<p class="hp-ar-sub"' + (/^\d+\s*\/\s*\d+$/.test(sub) ? ' dir="ltr"' : '') + '>' + E(sub) + '</p>' : '') + '</header>';
  }
  function stars(n, max) {
    var s = ''; max = max || 3;
    for (var i = 0; i < max; i++) s += '<span class="hp-ar-star' + (i < num(n) ? ' is-on' : '') + '" aria-hidden="true">' + icon('star') + '</span>';
    return '<span class="hp-ar-stars" role="img" aria-label="' + E(num(n) + '/' + max) + '">' + s + '</span>';
  }
  function bar(val, max, label) {
    var p = pct(val, max);
    return '<div class="hp-ar-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + p + '"' + (label ? ' aria-label="' + E(label) + '"' : '') + '><i style="transform:scaleX(' + (p / 100) + ')"></i></div>';
  }
  function row(route, id, lead, title, sub, state) {
    return '<li><button type="button" class="hp-ar-row' + (state ? ' is-' + state : '') + '" data-ar-route="' + route + '" data-ar-id="' + E(id) + '">' +
      '<span class="hp-ar-row-lead">' + lead + '</span><span class="hp-ar-row-text"><span class="hp-ar-row-title">' + title + '</span>' +
      (sub ? '<span class="hp-ar-row-sub">' + sub + '</span>' : '') + '</span>' +
      (state === 'done' ? '<span class="hp-ar-tick" aria-label="' + E(T('مكتمل', 'Done', '已完成')) + '" role="img">' + icon('check') + '</span>' : state === 'locked' ? '<span class="hp-ar-lock" aria-label="' + E(T('مقفل', 'Locked', '已锁定')) + '" role="img">' + icon('lock') + '</span>' : '<span class="hp-ar-chev" aria-hidden="true">' + icon('forward') + '</span>') +
      '</button></li>';
  }
  function empty(msg) { return '<div class="hp-ar-empty"><span class="hp-ar-seal" aria-hidden="true">' + icon('seal') + '</span><p>' + E(msg) + '</p></div>'; }
  function locked(title) {
    return '<section class="hp-ar-locked"><span class="hp-ar-lock hp-ar-lock-big" aria-hidden="true">' + icon('lock') + '</span><h2>' + E(title || T('محتوى Pro', 'Pro content', 'Pro 内容')) + '</h2>' +
      '<p>' + E(T('افتح هذا الدرس مع Pro.', 'Unlock this lesson with Pro.', '升级 Pro 即可解锁本课。')) + '</p>' +
      '<button type="button" class="hp-ar-btn hp-ar-primary" data-ar-action="pro">' + E(T('عرض Pro', 'See Pro', '查看 Pro')) + '</button></section>';
  }
  function examples(list) {
    if (!list || !list.length) return '';
    return '<ul class="hp-ar-examples">' + list.map(function (x) {
      return '<li class="hp-ar-ex">' + say(x.ar) + '<div class="hp-ar-ex-body">' + ar(x.ar, 'hp-ar-ex-word') + zh(x.zh, 'hp-ar-gloss') + '</div></li>';
    }).join('') + '</ul>';
  }
  // Chinese teaching text with Arabic inside it: every Arabic run gets the learning face and its own direction.
  function mixed(text) {
    return E(text).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/[\u0600-\u06ff\u0750-\u077f][\u0600-\u06ff\u0750-\u077f\s]*[\u0600-\u06ff\u0750-\u077f]|[\u0600-\u06ff]/g, function (run) { return '<bdi class="hp-ar-inline" dir="rtl" lang="ar">' + run + '</bdi>'; });
  }
  function levelTabs(levels, current, label) {
    return '<div class="hp-ar-levels" role="group" aria-label="' + E(label) + '">' + (levels || []).map(function (l) {
      return '<button type="button" class="hp-ar-level-tab' + (l.k === current ? ' on' : '') + '" data-ar-level="' + E(l.k) + '" aria-pressed="' + (l.k === current ? 'true' : 'false') + '"><b>' + E(l.k) + '</b><span class="hp-ar-num" dir="ltr">' + E(num(l.done) + ' / ' + num(l.total)) + '</span></button>';
    }).join('') + '</div>';
  }
  function unitNo(u) { var n = num(u.n || u.index); return T('الوحدة ' + n, 'Unit ' + n, '第 ' + n + ' 单元'); }
  window.hpArViewHelpers = { E: E, T: T, ar: ar, zh: zh, mixed: mixed, levelTabs: levelTabs, icon: icon, head: head, back: back, row: row, say: say, audio: audio, bar: bar, stars: stars, empty: empty, locked: locked, wrap: wrap, num: num, pct: pct };
  function wrap(kind, inner) { return '<div class="hp-ar-page hp-ar-' + kind + '">' + inner + '</div>'; }

  var V = {};
  function asset(key, fallback) {
    var A = window.hpArAssets || {};
    return A[key] && /^data:image\/png;base64,/.test(A[key]) ? '<img class="hp-ar-door-img" src="' + A[key] + '" alt="" aria-hidden="true" width="30" height="30">' : '<span class="hp-ar-door-svg" aria-hidden="true">' + icon(fallback) + '</span>';
  }
  function data() { try { return typeof hpArData === 'function' ? hpArData() : null; } catch (e) { return null; } }
  function say(text, label) {
    return text ? '<button type="button" class="hp-ar-say" data-ar-audio="' + E(text) + '" data-ar-rate="0.8" aria-label="' + E(label || T('استمع', 'Listen', '播放')) + '">' + icon('speaker') + '</button>' : '';
  }
  function today() {
    var d = new Date(), loc = isAr() ? 'ar' : isZh() ? 'zh-Hans' : 'en', g = '', h = '';
    try { g = new Intl.DateTimeFormat(loc, { year: 'numeric', month: 'long', day: 'numeric' }).format(d); } catch (e) { g = d.toDateString(); }
    try { h = new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }).format(d); } catch (e) { h = ''; }
    return { g: g, h: h, hour: d.getHours() };
  }
  V.home = function (m) {
    var p = m.progress || {}, units = m.units || [], D = data() || {}, words = D.words || [], letters = D.letters || [];
    var next = units.filter(function (u) { return u.id === m.nextUnit; })[0], dt = today();
    var greet = dt.hour < 12 ? T('صباح الخير', 'Good morning', '早上好') : dt.hour < 18 ? T('مساء الخير', 'Good afternoon', '下午好') : T('مساء الخير', 'Good evening', '晚上好');
    var h = '<header class="hp-ar-home-hero"><p class="hp-ar-date"><span>' + E(dt.g) + '</span>' + (dt.h ? ' · <span>' + E(T('هجري', 'Hijri', '伊斯兰历')) + '</span> <span dir="rtl" lang="ar">' + E(dt.h) + '</span>' : '') + '</p>' +
      '<p class="hp-ar-greet">' + E(greet) + '</p><h1 class="hp-ar-hero-title">' + E(T('تابع طريقك في العربية', 'Continue your Arabic path', '继续你的阿拉伯语之路')) + '</h1>' +
      '<p class="hp-ar-hero-quote" dir="rtl" lang="ar">' + E('رِحْلَةُ الْأَلْفِ مِيلٍ تَبْدَأُ بِخُطْوَةٍ') + '</p><p class="hp-ar-hero-gloss">' + E(T('رحلة الألف ميل تبدأ بخطوة', 'A journey of a thousand miles begins with one step', '千里之行，始于足下')) + '</p>' +
      '<dl class="hp-ar-stats">' + [[T('أيام التعلّم', 'Learning days', '连续天数'), E(num(p.streak))], [T('نقاط الخبرة', 'XP', '经验值'), E(num(p.xp))], [T('مستوى الدورة', 'Course level', '当前级别'), E(p.courseLevel || 'A1')]].map(function (s) { return '<div><dt>' + E(s[0]) + '</dt><dd dir="ltr">' + s[1] + '</dd></div>'; }).join('') + '</dl>' +
      bar(p.levelProgress, p.levelTarget, T('مستوى الخبرة ' + num(p.level) + ': ' + num(p.levelProgress) + ' / ' + num(p.levelTarget), 'XP level ' + num(p.level) + ': ' + num(p.levelProgress) + ' / ' + num(p.levelTarget), '经验等级 ' + num(p.level) + '：' + num(p.levelProgress) + ' / ' + num(p.levelTarget))) + '</header>';
    // Six doors, exactly as the uploaded home: letters / harakat / grammar / dialogues / speaking / placement.
    h += '<nav class="hp-ar-doors hp-ar-doors6" aria-label="' + E(T('أقسام', 'Sections', '板块')) + '">' + [
      ['arletters', T('الحروف', 'Letters', '字母'), 'letters', 'ب'],
      ['arphonics', T('الحركات', 'Vowel marks', '元音符号'), '', 'ـَ'],
      ['argrammar', T('القواعد', 'Grammar', '语法'), '', 'ن'],
      ['artalk', T('الحوارات', 'Dialogues', '对话'), 'dialogue', 'ح'],
      ['arspeaking', T('التحدث', 'Speaking', '口语'), 'speak', 'ق'],
      ['arplacement', T('تحديد المستوى', 'Placement', '分级测试'), 'place', '؟']
    ].map(function (s) { return '<button type="button" data-ar-route="' + s[0] + '">' + doorMark(s[2], s[3]) + '<span>' + E(s[1]) + '</span></button>'; }).join('') + '</nav>';
    var X = extra(), zc = X.cards && X.cards.zarqa, PV = Array.isArray(X.proverbs6) ? X.proverbs6 : [];
    if (zc) {
      var cov = window.hpArTabHelpers && window.hpArTabHelpers.cover ? window.hpArTabHelpers.cover(zc.ic || 'eye') : '<span class="hp-ar-today-ic" aria-hidden="true">' + icon('seal') + '</span>';
      h += '<button type="button" class="hp-ar-today hp-ar-today-card" data-ar-route="arcard" data-ar-id="zarqa">' + cov + '<span class="hp-ar-today-text"><small>' + E(T('بطاقة اليوم', 'Card of the day', '今日卡片')) + ' · <span lang="zh-Hans">' + E(zc.tag || '') + '</span></small>' + zh(zc.zh, 'hp-ar-today-title') + ar(zc.ar, 'hp-ar-today-ar') + '</span><span class="hp-ar-chev" aria-hidden="true">' + icon('forward') + '</span></button>';
    }
    if (PV.length) {
      var pv = PV[new Date().getDate() % PV.length] || [];
      h += '<section class="hp-ar-card hp-ar-daily hp-ar-proverb"><p class="hp-ar-daily-k">' + E(T('مثل اليوم', 'Proverb of the day', '今日谚语')) + '</p><div class="hp-ar-ex-body">' + ar(pv[0], 'hp-ar-daily-ar') +
        '<p class="hp-ar-gloss" lang="zh-Hans">' + E(pv[1]) + ' ≈ <b>' + E(pv[2]) + '</b></p></div>' + say(pv[0], T('استمع إلى المثل', 'Play proverb', '播放谚语')) + '</section>';
    }
    h += '<button type="button" class="hp-ar-btn hp-ar-sec hp-ar-place-btn" data-ar-route="arplacement">' + E(T('اختبار تحديد المستوى: أعرف بعض العربية', 'Placement test: I already know some', '分级测试：我已经会一些')) + '</button>';
    h += workDoors();
    h += levelTabs(m.levels, m.level, T('مستويات المقرر', 'Course levels', '课程级别'));
    h += '<div class="hp-ar-lvl"><b>' + E(m.level || 'A1') + '</b><span>' + E(T('الوحدات', 'Units', '单元')) + ' <span class="hp-ar-num">' + E(num(p.unitsDone) + ' / ' + num(m.unitsTotal || units.length)) + '</span></span></div><ol class="hp-ar-path">';
    if (m.level !== 'A1') letters = [];
    if (letters.length) {
      var lp = pct(p.lettersDone, letters.length);
      h += '<li>' + unitCard('arletters', '', 'ا ب ت', T('الحروف', 'Letters', '字母'), T(num(p.lettersDone) + ' / ' + letters.length + ' حروف', num(p.lettersDone) + ' / ' + letters.length + ' letters', '已学 ' + num(p.lettersDone) + ' / ' + letters.length + ' 个字母'), lp, '', lp + '%') + '</li>';
    }
    if (m.level === 'A1' || !m.level) h += '<li>' + unitCard('arphonics', '', 'ـَ ـُ ـِ', T('الحركات', 'Vowel marks', '元音符号'), T('الفتحة والضمة والكسرة وغيرها', 'Fatha, damma, kasra and more', '开口符、合口符、齐齿符等'), null, '', icon('forward', 'hp-ar-chev')) + '</li>';
    h += units.map(function (u) {
      var st = u.locked ? 'locked' : u.done ? 'done' : u.id === m.nextUnit ? 'next' : '';
      var n = num(u.count);
      var title = '<span>' + E(unitNo(u)) + ' · </span>' + zh(u.titleZh);
      var sub = u.locked ? T('Pro', 'Pro', 'Pro') : (n ? T(n + ' كلمات', n + ' words', n + ' 个词') : '');
      return '<li>' + unitCard('arunit', u.id, unitGlyph(u, words), title, sub, null, st, st === 'locked' ? icon('lock') : st === 'done' ? stars(u.stars) : icon('forward', 'hp-ar-chev'), 1) + '</li>';
    }).join('') + '</ol>';
    if (num(m.more) > 0) h += '<button type="button" class="hp-ar-btn hp-ar-sec hp-ar-more" data-ar-more-units>' + E(T('عرض المزيد من الوحدات', 'Show more units', '显示更多单元')) + ' <span class="hp-ar-num" dir="ltr">+' + E(Math.min(30, num(m.more))) + '</span></button>';
    if (!units.length) h += empty(T('لا توجد وحدات بعد.', 'No units yet.', '暂无单元。'));
    h += '<p class="hp-ar-review-note" role="note"><span aria-hidden="true"></span>' + E(T('محتوى الدروس قيد المراجعة اللغوية.', 'Lesson content is pending language review.', '课程内容正在进行语言审校。')) + '</p>';
    return wrap('home', h);
  };
  function extra() { try { var x = typeof window.hpArExtraData === 'function' ? window.hpArExtraData() : null; return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } }
  function doorMark(key, glyph) {
    var A = window.hpArAssets || {};
    return key && A[key] && /^data:image\/png;base64,/.test(A[key]) ? '<img class="hp-ar-door-img" src="' + A[key] + '" alt="" aria-hidden="true" width="30" height="30">' : '<b class="hp-ar-door-glyph" dir="rtl" lang="ar" aria-hidden="true">' + E(glyph) + '</b>';
  }
  function unitGlyph(u) { return u.glyph || String(num(u.n || u.index)); }
  // Workplace Arabic: scene dialogues and professional vocabulary (arabic-course-plus.js).
  function workDoors() {
    if (typeof window.hpArPlusCounts !== 'function') return '';
    var c = window.hpArPlusCounts();
    return '<section class="hp-ar-work" aria-label="' + E(T('العربية في العمل', 'Arabic at work', '职场阿拉伯语')) + '"><h2 class="hp-ar-work-t">' + E(T('العربية في العمل', 'Arabic at work', '职场阿拉伯语')) + '</h2><div class="hp-ar-work-row">' +
      '<button type="button" class="hp-ar-work-door" data-ar-route="arscenes"><b>' + E(T('حوارات العمل', 'Workplace dialogues', '职场对话')) + '</b><span>' + E(T(c.scenes + ' موقفًا في ' + c.sceneFields + ' مجالات', c.scenes + ' scenes in ' + c.sceneFields + ' fields', c.scenes + ' 个情景 · ' + c.sceneFields + ' 个领域')) + '</span></button>' +
      '<button type="button" class="hp-ar-work-door" data-ar-route="arsectors"><b>' + E(T('مفردات المهن', 'Professional vocabulary', '行业词汇')) + '</b><span>' + E(T(c.terms + ' مصطلحًا في ' + c.fields + ' مجالًا', c.terms + ' terms in ' + c.fields + ' fields', c.terms + ' 个术语 · ' + c.fields + ' 个领域')) + '</span></button></div></section>';
  }
  function unitCard(route, id, glyph, titleHTML, sub, prog, st, right, rawTitle) {
    return '<button type="button" class="hp-ar-unit' + (st ? ' is-' + st : '') + '" data-ar-route="' + route + '"' + (id ? ' data-ar-id="' + E(id) + '"' : '') + (st === 'next' ? ' aria-current="step"' : '') + '>' +
      '<span class="hp-ar-unit-ic" dir="rtl" lang="ar" aria-hidden="true">' + E(glyph) + '</span><span class="hp-ar-unit-text"><span class="hp-ar-unit-t">' + (rawTitle ? titleHTML : E(titleHTML)) + '</span>' +
      (sub ? '<span class="hp-ar-unit-d">' + E(sub) + '</span>' : '') + (prog != null ? bar(prog, 100) : '') + '</span>' +
      '<span class="hp-ar-unit-r"' + (st === 'locked' ? ' role="img" aria-label="' + E(T('مقفل', 'Locked', '已锁定')) + '"' : '') + '>' + (typeof right === 'string' && right.charAt(0) !== '<' ? '<span class="hp-ar-num">' + E(right) + '</span>' : right) + '</span></button>';
  }

  V.letters = function (m) {
    var L = m.letters || [], tp = m.topics || [];
    var done = L.filter(function (l) { return l.done; }).length;
    var h = head(T('الأبجدية', 'Alphabet', '阿拉伯字母'), T('الحروف العربية', 'Arabic letters', '阿拉伯字母'), T('تُكتب من اليمين إلى اليسار. تعلّمت ' + done + ' / ' + L.length, 'Written right to left. ' + done + ' / ' + L.length + ' learned', '从右往左写。已学 ' + done + ' / ' + L.length), 'arhome', 'alphabet');
    h += L.length ? '<ul class="hp-ar-letter-grid">' + L.map(function (l) {
      return '<li><button type="button" class="hp-ar-letter-tile' + (l.done ? ' is-done' : '') + '" data-ar-route="arletter" data-ar-id="' + E(l.id) + '" aria-label="' + E(l.name + (l.done ? ' · ' + T('مكتمل', 'Done', '已完成') : '')) + '">' +
        '<span class="hp-ar-letter-glyph" dir="rtl" lang="ar">' + E(l.isolated || l.letter) + '</span><span class="hp-ar-letter-name" dir="auto">' + E(l.name) + '</span></button></li>';
    }).join('') + '</ul>' : empty(T('لا توجد حروف.', 'No letters.', '暂无字母。'));
    if (tp.length) h += '<section class="hp-ar-section"><h2>' + E(T('الأصوات', 'Sounds', '发音专题')) + '</h2><ul class="hp-ar-list">' + tp.map(function (t) {
      return row('arsound', t.id, '<span class="hp-ar-dot" aria-hidden="true">' + icon('phonics') + '</span>', zh(t.titleZh), '', t.done ? 'done' : '');
    }).join('') + '</ul></section>';
    return wrap('letters', h);
  };

  V.letter = function (m) {
    var l = m.letter || {};
    var h = '<header class="hp-ar-head">' + back('arletters') + '<p class="hp-ar-eyebrow">' + E(T('حرف', 'Letter', '字母')) + '</p></header>';
    h += '<section class="hp-ar-big-card"><p class="hp-ar-glyph-xl" dir="rtl" lang="ar">' + E(l.isolated || l.letter) + '</p><h1 class="hp-ar-big-name" dir="rtl" lang="ar">' + E(l.name) + '</h1></section>';
    h += '<dl class="hp-ar-forms" aria-label="' + E(T('أشكال الحرف', 'Letter forms', '字形变化')) + '">' + [
      [T('منفصل', 'Isolated', '独立'), l.isolated], [T('أول', 'Initial', '词首'), l.initial], [T('وسط', 'Medial', '词中'), l.medial], [T('آخر', 'Final', '词尾'), l.final]
    ].map(function (f) { return '<div><dt>' + E(f[0]) + '</dt><dd dir="rtl" lang="ar">' + E(f[1]) + '</dd></div>'; }).join('') + '</dl>';
    h += '<section class="hp-ar-card hp-ar-say-card"><div class="hp-ar-say-text"><h2>' + E(T('النطق', 'Pronunciation', '发音')) + '</h2>' + (l.sound ? '<p class="hp-ar-sound" dir="ltr" lang="zh-Hans">' + E(l.sound) + '</p>' : '') + (l.hint ? '<p class="hp-ar-hint" dir="ltr" lang="zh-Hans">' + E(l.hint) + '</p>' : '') + '</div>' + say(l.name, T('استمع إلى الحرف', 'Play letter', '播放字母读音')) + '</section>';
    if (l.example) h += '<section class="hp-ar-ex">' + say(l.example, T('استمع إلى المثال', 'Play example', '播放例词')) + '<div class="hp-ar-ex-body">' + ar(l.example, 'hp-ar-ex-word') + (l.meaning ? zh(l.meaning, 'hp-ar-gloss') : '') + '</div></section>';
    h += '<section class="hp-ar-trace-card"><div class="hp-ar-section-head"><h2>' + E(T('تتبّع الحرف', 'Trace the letter', '书写练习')) + '</h2>' +
      (m.coverage != null ? '<span class="hp-ar-num" id="hp-ar-trace-coverage">' + E(Math.round(num(m.coverage) <= 1 ? num(m.coverage) * 100 : num(m.coverage)) + '%') + '</span>' : '') + '</div>' +
      '<div class="hp-ar-trace-wrap"><canvas id="hp-ar-trace" class="hp-ar-trace" aria-label="' + E(T('لوحة التتبع', 'Tracing pad', '描写区')) + '"></canvas></div>' +
      '<p id="hp-ar-trace-status" class="hp-ar-trace-status" role="status" aria-live="polite">' + E(T('ارسم فوق الحرف من اليمين إلى اليسار.', 'Draw over the letter, right to left.', '沿着字母描写，从右往左写。')) + '</p>' +
      '<div class="hp-ar-actions"><button type="button" class="hp-ar-btn hp-ar-sec" data-ar-action="clear-trace">' + E(T('مسح', 'Clear', '重写')) + '</button>' +
      '<button type="button" class="hp-ar-btn hp-ar-primary" data-ar-action="practice-letter" data-ar-id="' + E(l.id) + '">' + E(T('تدرّب على التعرّف', 'Practise recognition', '识别练习')) + '</button></div></section>';
    return wrap('letter', h);
  };

  V.unit = function (m) {
    var u = m.unit || {}, W = m.words || [];
    var h = head((u.level ? u.level + ' · ' : '') + unitNo(u), u.titleZh, W.length ? T(W.length + ' كلمات', W.length + ' words', W.length + ' 个词') : '', 'arhome', 'units');
    if (u.titleAr) h += '<p class="hp-ar-unit-ar hp-ar-learning" dir="rtl" lang="ar">' + E(u.titleAr) + '</p>';
    if (m.locked) return wrap('unit', h + locked());
    if (W.length) {
      var cnt = function (k) { return W.filter(function (w) { return w[k] && w[k] !== '—'; }).length; };
      var cells = [[T('كلمات', 'Words', '词汇'), W.length], [T('بأمثلة', 'With examples', '含例句'), cnt('example')], [T('بجذر', 'With root', '含词根'), cnt('root')], [T('بجمع', 'With plural', '含复数'), cnt('plural')]].filter(function (c, i) { return i === 0 || c[1]; });
      h += '<dl class="hp-arc-strip">' + cells.map(function (c) { return '<div><dt>' + E(c[0]) + '</dt><dd dir="ltr">' + E(c[1]) + '</dd></div>'; }).join('') + '</dl>';
    }
    h += W.length ? '<ul class="hp-ar-list hp-arc-words">' + W.map(function (w, i) {
      var tags = [w.pos, w.gender && w.gender !== '不适用' ? w.gender : ''].filter(Boolean).map(function (t) { return '<span class="hp-arc-tag" lang="zh-Hans">' + E(t) + '</span>'; }).join('');
      return row('arreview', w.id, '<span class="hp-ar-num hp-ar-idx">' + (i + 1) + '</span>', ar(w.ar, 'hp-ar-row-ar'), zh(w.zh) + (w.translit ? ' <span class="hp-ar-translit" dir="ltr">' + E(w.translit) + '</span>' : '') + tags, '');
    }).join('') + '</ul>' : empty(T('لا توجد كلمات في هذه الوحدة.', 'No words in this unit.', '本单元暂无词汇。'));
    h += '<div class="hp-ar-dock"><button type="button" class="hp-ar-btn hp-ar-primary" data-ar-action="start-unit" data-ar-id="' + E(u.id) + '"' + (W.length ? '' : ' disabled') + '>' + E(T('ابدأ الدرس', 'Start lesson', '开始学习')) + '</button></div>';
    return wrap('unit', h);
  };

  V.word = function (m) {
    var w = m.word || {}, total = num(w.total), i = num(w.index);
    var h = '<header class="hp-ar-head hp-ar-word-head"><span class="hp-ar-num">' + E((i + 1) + ' / ' + total) + '</span>' + bar(i + 1, total) + '</header>';
    h += '<section class="hp-ar-wcard"><p class="hp-ar-glyph-word" dir="rtl" lang="ar">' + E(w.ar) + '</p>' +
      (m.translitVisible && w.translit ? '<p class="hp-ar-translit hp-ar-translit-big" dir="ltr">' + E(w.translit) + '</p>' : '') +
      zh(w.zh, 'hp-ar-word-zh') + (function () {
        var tags = [w.pos, w.gender && w.gender !== '不适用' ? w.gender : ''].filter(Boolean);
        return tags.length ? '<p class="hp-ar-wtags">' + tags.map(function (t) { return '<span dir="ltr" lang="zh-Hans">' + E(t) + '</span>'; }).join('') + '</p>' : '';
      })() + audio(w.ar) +
      '<button type="button" class="hp-ar-link" data-ar-action="transliteration" aria-pressed="' + (m.translitVisible ? 'true' : 'false') + '">' + E(m.translitVisible ? T('إخفاء النطق اللاتيني', 'Hide transliteration', '隐藏拉丁转写') : T('إظهار النطق اللاتيني', 'Show transliteration', '显示拉丁转写')) + '</button></section>';
    var meta = [[T('الجمع', 'Plural', '复数'), w.plural, 1], [T('الجذر', 'Root', '词根'), w.root, 1]].filter(function (x) { return x[1] && (x[1] !== '—' || (w.plural === '—') !== (w.root === '—')); });
    if (meta.length) h += '<dl class="hp-ar-meta">' + meta.map(function (x) { return '<div><dt>' + E(x[0]) + '</dt><dd' + (x[2] ? ' class="hp-ar-learning" dir="rtl" lang="ar"' : ' dir="ltr" lang="zh-Hans"') + '>' + E(x[1]) + '</dd></div>'; }).join('') + '</dl>';
    if (w.example) h += '<section class="hp-ar-ex" aria-label="' + E(T('في جملة', 'In a sentence', '例句')) + '">' + say(w.example, T('استمع إلى الجملة', 'Play sentence', '播放例句')) + '<div class="hp-ar-ex-body">' + ar(w.example, 'hp-ar-ex-word') + (w.exampleZh ? zh(w.exampleZh, 'hp-ar-gloss') : '') + '</div></section>';
    h += '<div class="hp-ar-dock"><button type="button" id="hp-ar-word-next" class="hp-ar-btn hp-ar-primary">' + E(i + 1 >= total ? T('إلى التمرين', 'To practice', '开始练习') : T('التالي', 'Next', '下一个')) + '</button></div>';
    return wrap('word', h);
  };

  V.grammar = function (m) {
    var P = m.points || [];
    var h = head(T('النحو', 'Grammar', '语法'), T('القواعد', 'Grammar points', '语法要点'), '', 'arhome', 'grammar');
    if (m.levels) h += levelTabs(m.levels, m.level, T('مستويات القواعد', 'Grammar levels', '语法级别'));
    h += P.length ? '<ul class="hp-ar-list">' + P.map(function (p, i) {
      return row('arpoint', p.key, '<span class="hp-ar-num hp-ar-idx">' + (i + 1) + '</span>', zh(p.titleZh), p.explanationZh ? zh(p.explanationZh, 'hp-ar-clamp') : '', p.locked ? 'locked' : p.done ? 'done' : '');
    }).join('') + '</ul>' : empty(T('لا توجد قواعد بعد.', 'No grammar points yet.', '暂无语法要点。'));
    return wrap('grammar', h);
  };

  V.point = function (m) {
    var p = m.point || {};
    var h = head(T('قاعدة', 'Grammar point', '语法要点'), p.titleZh, '', 'argrammar', 'grammar');
    if (m.locked) return wrap('point', h + locked());
    if (p.pattern) h += '<section class="hp-ar-card hp-ar-pattern"><h2>' + E(T('النمط', 'Pattern', '句型')) + '</h2>' + (p.mixed
      ? '<p class="hp-ar-pat hp-ar-pat-mixed" dir="auto" lang="zh-Hans">' + mixed(p.pattern) + '</p>'
      : '<p class="hp-ar-pat" dir="rtl" lang="ar">' + String(p.pattern).split(/\s+/).filter(Boolean).map(function (x) { return '<span>' + E(x) + '</span>'; }).join('') + '</p>') + '</section>';
    if (p.explanationZh && (!p.paras || !p.mixed)) h += '<p class="hp-ar-explain" dir="ltr" lang="zh-Hans">' + E(p.explanationZh) + '</p>';
    if (!p.mixed) h += examples(p.examples);
    var pairs = p.mistakes || (p.wrong || p.right ? [[p.wrong, p.right]] : []);
    if (p.wrong && p.mistakes && !p.mixed) pairs = [[p.wrong, p.right]].concat(p.mistakes);
    if (p.paras) {
      h += '<section class="hp-ar-more-explain"' + (p.mixed ? '' : ' aria-label="' + E(T('شرح أوسع', 'In more depth', '深入讲解')) + '"') + '>' + (p.mixed ? '' : '<h2 class="hp-ar-h2">' + E(T('شرح أوسع', 'In more depth', '深入讲解')) + '</h2>') +
        p.paras.map(function (x) { return '<p class="hp-ar-explain" dir="ltr" lang="zh-Hans">' + mixed(x) + '</p>'; }).join('') + '</section>';
    }
    if (p.table) {
      h += '<div class="hp-ar-gtable-wrap"><table class="hp-ar-gtable" dir="ltr">' + p.table.map(function (r, i) {
        return '<tr>' + r.map(function (c) { return (i ? '<td' : '<th scope="col"') + ' lang="zh-Hans">' + mixed(c) + (i ? '</td>' : '</th>'); }).join('') + '</tr>';
      }).join('') + '</table></div>';
    }
    h += examples(p.mixed ? p.examples : p.more);
    if (p.tips) h += p.tips.map(function (x) { return '<p class="hp-ar-tip" dir="ltr" lang="zh-Hans"><span class="hp-ar-tip-k">' + E(T('تلميح', 'Tip', '提示')) + '</span>' + mixed(x) + '</p>'; }).join('');
    if (pairs.length) h += '<section class="hp-ar-card hp-ar-mistake"><h2>' + E(T(pairs.length > 1 ? 'أخطاء شائعة' : 'خطأ شائع', pairs.length > 1 ? 'Common mistakes' : 'Common mistake', '常见错误')) + '</h2>' + pairs.map(function (x) {
      return '<div class="hp-ar-compare">' +
        (x[0] ? '<div class="hp-ar-wrong"><span class="hp-ar-tag">' + E(T('خطأ', 'Incorrect', '错误')) + '</span>' + ar(x[0]) + '</div>' : '') +
        (x[1] ? '<div class="hp-ar-right"><span class="hp-ar-tag">' + E(T('صواب', 'Correct', '正确')) + '</span>' + ar(x[1]) + '</div>' : '') + '</div>';
    }).join('') + '</section>';
    h += '<div class="hp-ar-dock"><button type="button" class="hp-ar-btn hp-ar-primary" data-ar-action="practice-point" data-ar-id="' + E(p.key) + '">' + E(T('تمرّن', 'Practise', '练习')) + '</button></div>';
    return wrap('point', h);
  };

  V.phonics = function (m) {
    var tp = m.topics || [];
    var h = head(T('الأصوات', 'Phonics', '发音'), T('الأصوات العربية', 'Arabic sounds', '阿拉伯语发音'), '', 'arhome', 'phonics');
    h += tp.length ? '<ul class="hp-ar-list">' + tp.map(function (t, i) {
      return row('arsound', t.id, '<span class="hp-ar-num hp-ar-idx">' + (i + 1) + '</span>', zh(t.titleZh), '', t.done ? 'done' : '');
    }).join('') + '</ul>' : empty(T('لا توجد مواضيع.', 'No topics yet.', '暂无专题。'));
    return wrap('phonics', h);
  };

  V.sound = function (m) {
    var t = m.topic || {};
    var h = head(T('صوت', 'Sound', '发音'), t.titleZh, '', 'arphonics', 'phonics');
    if (t.titleAr) h += '<section class="hp-ar-big-card">' + ar(t.titleAr, 'hp-ar-big') + audio(t.titleAr) + '</section>';
    if (t.explanationZh) h += '<p class="hp-ar-explain" dir="ltr" lang="zh-Hans">' + E(t.explanationZh) + '</p>';
    h += examples(t.examples);
    h += '<div class="hp-ar-dock"><button type="button" class="hp-ar-btn hp-ar-primary" data-ar-action="practice-sound" data-ar-id="' + E(t.id) + '">' + E(T('تمرّن', 'Practise', '练习')) + '</button></div>';
    return wrap('sound', h);
  };

  V.review = function (m) {
    var W = m.words || [], due = num((m.progress || {}).due);
    var h = head(T('المراجعة', 'Review', '复习'), T('كلمات للمراجعة', 'Words to review', '待复习词汇'), T(due + ' مستحقة اليوم', due + ' due today', '今日待复习 ' + due), 'arhome', 'review');
    h += W.length ? '<ul class="hp-ar-list">' + W.map(function (w) {
      return '<li><div class="hp-ar-row hp-ar-row-static">' + ar(w.ar, 'hp-ar-row-ar') + '<span class="hp-ar-row-text">' + zh(w.zh, 'hp-ar-row-title') + (w.translit ? '<span class="hp-ar-translit" dir="ltr">' + E(w.translit) + '</span>' : '') + '</span>' +
        say(w.ar) + '</div></li>';
    }).join('') + '</ul>' : empty(T('لا شيء للمراجعة الآن.', 'Nothing to review right now.', '目前没有需要复习的内容。'));
    return wrap('review', h);
  };

  V.result = function (m) {
    var saved = !!m.saved, failed = !!m.failed;
    var h = '<section class="hp-ar-result-hero' + (saved ? ' is-saved' : '') + '"><span class="hp-ar-result-seal" aria-hidden="true">' + icon('seal') + '</span>' + stars(m.stars) +
      '<h1 class="hp-ar-title">' + E(num(m.stars) >= 3 ? T('ممتاز', 'Excellent', '太棒了') : num(m.stars) >= 1 ? T('أحسنت', 'Well done', '做得好') : T('حاول مجددًا', 'Try again', '再试一次')) + '</h1>' +
      '<p class="hp-ar-sub">' + E(T('الدقة', 'Accuracy', '正确率')) + ' <b class="hp-ar-num">' + E(Math.round(num(m.accuracy) <= 1 ? num(m.accuracy) * 100 : num(m.accuracy)) + '%') + '</b></p>' +
      (m.newBest ? '<p class="hp-ar-badge">' + E(T('أفضل نتيجة جديدة', 'New best', '新纪录')) + (m.improvement ? ' +' + E(num(m.improvement)) + '%' : '') + '</p>' : '') +
      (m.replay ? '<button type="button" class="hp-ar-link" data-ar-action="skip-celebration">' + E(T('تخطَّ', 'Skip', '跳过')) + '</button>' : '') + '</section>';
    var state = saved ? 'earned' : 'pending';
    h += '<div class="hp-ar-rewards is-' + state + '"><p class="hp-ar-reward-state" role="status">' + E(saved ? T('تم الحفظ', 'Saved', '已保存') : failed ? T('لم يتم الحفظ بعد', 'Not saved yet', '尚未保存') : T('جارٍ الحفظ…', 'Saving…', '正在保存…')) + '</p><dl>' +
      '<div><dt>' + E(T('خبرة', 'XP', '经验')) + '</dt><dd>+' + E(num(m.xp)) + '</dd></div><div><dt>' + E(T('عملات', 'Coins', '金币')) + '</dt><dd>+' + E(num(m.coins)) + '</dd></div></dl>' +
      (saved ? '<p class="hp-ar-total">' + E(T('المجموع', 'Total', '累计')) + ': <span class="hp-ar-num">' + E(num(m.totalXP)) + '</span> XP · <span class="hp-ar-num">' + E(num(m.totalCoins)) + '</span> ' + E(T('عملة', 'coins', '金币')) + '</p>' : '') + '</div>';
    h += '<div class="hp-ar-level"><span>' + E(T('المستوى', 'Level', '等级')) + ' <b>' + E(num(m.level)) + '</b></span><span class="hp-ar-num">' + E(num(m.levelProgress) + ' / ' + num(m.levelTarget)) + '</span></div>' + bar(m.levelProgress, m.levelTarget);
    if (failed) h += '<div class="hp-ar-error" role="alert"><p>' + E(T('تعذر حفظ المكافآت.', 'Rewards could not be saved.', '奖励未能保存。')) + '</p><button type="button" class="hp-ar-btn" data-ar-action="retry-save">' + E(T('أعد المحاولة', 'Retry', '重试')) + '</button></div>';
    h += '<div class="hp-ar-dock hp-ar-dock-grid">' +
      (m.nextUnit ? '<button type="button" class="hp-ar-btn hp-ar-primary" data-ar-action="next-unit" data-ar-id="' + E(m.nextUnit) + '"' + (saved ? '' : ' disabled aria-disabled="true"') + '>' + E(T('الوحدة التالية', 'Next unit', '下一单元')) + '</button>' : '') +
      '<button type="button" class="hp-ar-btn" data-ar-action="replay">' + E(T('أعد الدرس', 'Replay', '再练一次')) + '</button>' +
      '<button type="button" class="hp-ar-btn hp-ar-ghost" data-ar-action="home">' + E(T('الرئيسية', 'Home', '首页')) + '</button></div>';
    return wrap('result', h);
  };

  V.question = function (m) {
    var h = (m.headerHTML || '') + '<section class="hp-ar-q">';
    if (m.title) h += '<h1 class="hp-ar-q-title" dir="auto">' + E(m.title) + '</h1>';
    if (m.prompt) h += '<p class="hp-ar-q-prompt" dir="auto">' + (m.richPrompt ? mixed(m.prompt) : E(m.prompt)) + '</p>';
    if (m.listening && m.audioText) h += '<div class="hp-ar-listen">' + audio(m.audioText, T('استمع', 'Play', '播放')) + '</div>';
    else if (m.arabic) h += '<p class="hp-ar-q-arabic hp-ar-learning" dir="rtl" lang="ar">' + E(m.arabic) + '</p>' + (m.audioText ? audio(m.audioText) : '');
    if (m.translation) h += '<p class="hp-ar-gloss" dir="ltr" lang="zh-Hans">' + E(m.translation) + '</p>';
    if (m.build) {
      h += '<div id="hp-ar-sequence" class="hp-ar-sequence hp-ar-learning" dir="rtl" lang="ar" aria-live="polite" aria-label="' + E(T('إجابتك', 'Your answer', '你的答案')) + '"></div>' +
        '<div id="hp-ar-bank" class="hp-ar-bank" dir="rtl">' + (m.tiles || []).map(function (t) {
          return '<button type="button" class="hp-ar-tile" data-ar-token="' + E(t.id) + '" dir="rtl" lang="ar">' + E(t.text) + '</button>';
        }).join('') + '</div><button type="button" id="hp-ar-clear" class="hp-ar-link">' + E(T('مسح', 'Clear', '清除')) + '</button>';
    } else {
      h += '<div class="hp-ar-options" role="group">' + (m.options || []).map(function (o, i) {
        return '<button type="button" class="hp-ar-option' + (o.arabic ? ' is-arabic' : '') + '" data-ar-choice="' + i + '"' + (o.arabic ? ' dir="rtl" lang="ar"' : ' dir="ltr" lang="zh-Hans"') + '>' + E(o.text) + '</button>';
      }).join('') + '</div>';
    }
    h += '</section><div class="hp-ar-dock"><button type="button" id="ck" class="hp-ar-btn hp-ar-primary" disabled>' + E(T('تحقّق', 'Check', '检查')) + '</button></div>';
    return wrap('question', h);
  };

  V.feedback = function (m) {
    var ok = !!m.ok;
    return '<div class="hp-ar-feedback ' + (ok ? 'is-ok' : 'is-bad') + '" role="status" aria-live="assertive"><p class="hp-ar-fb-title"><span class="hp-ar-fb-mark" aria-hidden="true"></span>' +
      E(ok ? T('صحيح', 'Correct', '正确') : T('ليس تمامًا', 'Not quite', '不太对')) + '</p>' +
      (!ok && m.correctAnswer ? '<p class="hp-ar-fb-answer"><span>' + E(T('الإجابة الصحيحة', 'Correct answer', '正确答案')) + '</span><bdi class="hp-ar-learning" dir="auto">' + E(m.correctAnswer) + '</bdi></p>' : '') +
      (m.explanation ? '<p class="hp-ar-fb-explain" dir="auto">' + E(m.explanation) + '</p>' : '') +
      '<button type="button" id="hp-ar-feedback-next" class="hp-ar-btn hp-ar-primary">' + E(T('متابعة', 'Continue', '继续')) + '</button></div>';
  };

  window.hpArView = function (kind, model) {
    var fn = V[kind];
    if (!fn) return empty(T('الصفحة غير متاحة.', 'View unavailable.', '页面不可用。'));
    try { return fn(model || {}); }
    catch (e) { return wrap('error', '<div class="hp-ar-error" role="alert"><p>' + E(T('حدث خطأ في العرض.', 'Something went wrong.', '页面出错了。')) + '</p><button type="button" class="hp-ar-btn" data-ar-route="arhome">' + E(T('الرئيسية', 'Home', '首页')) + '</button></div>'); }
  };
})();
