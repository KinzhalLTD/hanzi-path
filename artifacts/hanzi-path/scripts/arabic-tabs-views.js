/* Hanzi Path - Arabic five-tab destinations (Dictionary, Culture, Games).
   Pure renderers matched to generated-artifacts/arabic-reference/reference.html.
   window.hpArTabView(kind, model) -> escaped HTML string. The parent binds:
   [data-arx-route] (+data-arx-id, data-arx-from), [data-arx-action] (+data-arx-id,
   data-arx-seconds, data-arx-correct), [data-arx-filter], [data-ar-audio]. */
(function () {
  'use strict';
  var E = function (v) { return esc(v == null ? '' : String(v)); };
  var T = function (a, e, z) { return tx(a, e, z); };
  var num = function (v) { var n = Number(v); return isFinite(n) ? n : 0; };
  var arr = function (v) { return Array.isArray(v) ? v : []; };
  var ROUTES = { arhome:1, ardictionary:1, arculture:1, archapter:1, arcard:1, arproverbs:1, arkitchen:1, arrecipe:1,
    arcalendar:1, argames:1, argame:1, arword:1, arme:1 };
  function rt(r) { return ROUTES[r] ? r : 'arhome'; }
  function ic(name, cls) { return typeof window.hpArIcon === 'function' ? window.hpArIcon(name, cls) : ''; }

  /* Reference cover drawings (inline SVG, no remote assets). */
  var COVER = {
    eye:'<ellipse cx="50" cy="50" rx="34" ry="18" fill="none" stroke="#e9c46a" stroke-width="5"/><circle cx="50" cy="50" r="10" fill="#3b82c4"/><path d="M20 78 l10-14 l10 14 M60 78 l10-14 l10 14" stroke="#4c9a5a" stroke-width="5" fill="none"/>',
    tent:'<path d="M12 74 L50 30 L88 74 Z" fill="#7a3b1e"/><path d="M12 74 L50 30 L88 74" fill="none" stroke="#e9c46a" stroke-width="4"/><path d="M44 74 L50 52 L56 74Z" fill="#1a0d0b"/><circle cx="76" cy="24" r="7" fill="#e9c46a"/>',
    fort:'<rect x="20" y="40" width="60" height="38" fill="#b9845a"/><path d="M20 40 v-8 h8 v8 h8 v-8 h8 v8 h8 v-8 h8 v8 h8 v-8 h4 v8" fill="#b9845a"/><rect x="44" y="56" width="12" height="22" fill="#5a3422"/><path d="M84 78 v-30 M84 48 c-10 -2 -14 6 -18 8 M84 48 c8 -6 14 -2 16 2 M84 48 c-4 -10 2 -14 6 -14" stroke="#4c9a5a" stroke-width="4" fill="none"/>',
    dallah:'<path d="M36 78 h30 l-4 -26 c8 -2 8 -14 0 -16 l2 -8 h-28 l2 8 c-8 2 -8 14 0 16 z" fill="#e9c46a"/><path d="M66 52 c10 -6 16 -14 18 -22" stroke="#e9c46a" stroke-width="5" fill="none"/><circle cx="51" cy="22" r="5" fill="#e9c46a"/>',
    book:'<path d="M14 30 c14 -6 26 -6 36 2 v44 c-10 -8 -22 -8 -36 -2 z" fill="#f6ecd9"/><path d="M86 30 c-14 -6 -26 -6 -36 2 v44 c10 -8 22 -8 36 -2 z" fill="#e8dcc0"/><path d="M22 42 h20 M22 50 h20 M58 42 h20 M58 50 h20" stroke="#c8332b" stroke-width="3"/>',
    quote:'<path d="M30 40 l-12 12 l12 12 M44 40 l-12 12 l12 12 M56 40 l12 12 l-12 12 M70 40 l12 12 l-12 12" stroke="#e9c46a" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    pot:'<ellipse cx="50" cy="44" rx="34" ry="8" fill="#e9c46a"/><path d="M18 44 c0 30 64 30 64 0" fill="#c8332b"/><path d="M38 30 c-4 -8 4 -10 0 -18 M52 30 c-4 -8 4 -10 0 -18 M66 30 c-4 -8 4 -10 0 -18" stroke="#b39e8f" stroke-width="3" fill="none"/>',
    moon:'<circle cx="50" cy="50" r="30" fill="#e9c46a"/><circle cx="62" cy="42" r="28" fill="#2e1914"/><circle cx="78" cy="26" r="3" fill="#e9c46a"/><circle cx="84" cy="44" r="2" fill="#e9c46a"/>',
    camel:'<path d="M18 70 h8 v-18 c0 -8 6 -14 12 -16 c4 -10 12 -10 14 0 c4 -8 12 -8 14 2 l6 -8 c4 -2 8 2 6 6 l-8 10 c0 10 -4 14 -8 16 v8 h-6 v-8 h-20 v8 h-6 z" fill="#c99a3a"/>'
  };
  function cover(key, dark) {
    var A = window.hpArAssets || {};
    if (A[key] && /^data:image\/png;base64,/.test(A[key])) return '<img class="hp-arx-cov" src="' + A[key] + '" alt="" aria-hidden="true">';
    return '<svg viewBox="0 0 100 100" class="hp-arx-cov" aria-hidden="true" focusable="false"><rect width="100" height="100" rx="18" fill="' + (dark ? '#2a120e' : '#3a1712') + '"/>' + (COVER[key] || COVER.book) + '</svg>';
  }
  function sadu() {
    var s = '', h = 14;
    for (var i = 0; i < 26; i++) { var x = i * h; s += '<path d="M' + x + ' ' + h + 'L' + (x + h / 2) + ' 0L' + (x + h) + ' ' + h + 'Z" fill="' + (i % 2 ? '#e9c46a' : '#c8332b') + '"/><path d="M' + (x + h / 4) + ' ' + h + 'L' + (x + h / 2) + ' ' + (h / 2) + 'L' + (x + 3 * h / 4) + ' ' + h + 'Z" fill="#1a0d0b"/>'; }
    return '<svg class="hp-arx-sadu" viewBox="0 0 360 14" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + s + '</svg>';
  }
  function ar(t, cls) { return '<span class="hp-arx-ar ' + (cls || '') + '" dir="rtl" lang="ar">' + E(t) + '</span>'; }
  function zh(t, cls) { return '<span class="' + (cls || '') + '" lang="zh-Hans">' + E(t) + '</span>'; }
  function say(text, label) {
    return text ? '<button type="button" class="hp-arx-say" data-ar-audio="' + E(text) + '" data-ar-rate="0.8" aria-label="' + E(label || T('استمع', 'Listen', '播放')) + '">' + ic('speaker') + '</button>' : '';
  }
  function nav(route, id, extra) { return ' data-arx-route="' + rt(route) + '"' + (id != null && id !== '' ? ' data-arx-id="' + E(id) + '"' : '') + (extra || ''); }
  function backBtn(route, id) {
    return '<button type="button" class="hp-arx-back"' + nav(route, id) + ' aria-label="' + E(T('رجوع', 'Back', '返回')) + '">' + ic('back') + '</button>';
  }
  function title(h, sub, backRoute) {
    return '<header class="hp-arx-head">' + (backRoute ? backBtn(backRoute) : '') + '<div class="hp-arx-head-t"><h1 class="hp-arx-h">' + E(h) + '</h1>' + (sub ? '<p class="hp-arx-sub">' + E(sub) + '</p>' : '') + '</div></header>';
  }
  function chhead(icKey, z, a, sub, backRoute, dark) {
    return '<header class="hp-arx-chhead">' + (backRoute ? backBtn(backRoute) : '') + cover(icKey, dark) + '<div class="hp-arx-chhead-t"><h1 class="hp-arx-h" lang="zh-Hans">' + E(z) + '</h1>' + ar(a, 'hp-arx-gold') + (sub ? '<p class="hp-arx-sub">' + E(sub) + '</p>' : '') + '</div></header>' + sadu();
  }
  function lockRow(t) {
    return '<li><div class="hp-arx-unit is-locked" aria-disabled="true"><span class="hp-arx-ic">' + ic('lock') + '</span><span class="hp-arx-unit-t">' + ar(t, 'hp-arx-ar-row') + '<span class="hp-arx-d">' + E(T('النسخة الكاملة', 'Full version', '完整版')) + '</span></span></div></li>';
  }
  function empty(msg) { return '<div class="hp-arx-empty"><span aria-hidden="true">' + ic('seal') + '</span><p>' + E(msg) + '</p></div>'; }
  function wrap(kind, inner) { return '<div class="hp-ar-page hp-arx hp-arx-' + kind + '">' + inner + '</div>'; }
  function hash(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  var V = {};

  /* ---------- Dictionary ---------- */
  var FILTERS = function (c) {
    c = c || {};
    return [['all', T('الكل', 'All', '全部'), c.all], ['A1', 'A1', c.A1],
      ...['A2','B1','B2','C1'].filter(function (k) { return c[k]; }).map(function (k) { return [k, k, c[k]]; }),
      ...(c.work?[['work', T('المهن', 'Work', '职业'), c.work]]:[]),
      ['culture', T('الثقافة', 'Culture', '文化'), c.culture]];
  };
  V.dictionaryResults = function (m) {
    var W = arr(m.words);
    if (!W.length) return empty(T('لا نتائج. جرّب كلمة أخرى.', 'No matches. Try another word.', '没有找到，换个词试试。'));
    var total=m.total==null?W.length:m.total,page=m.page||0,pages=m.pages||1;
    var range=(page*24+1)+'–'+(page*24+W.length);
    var pager=pages>1?'<nav class="hp-arc-dict-pager" aria-label="'+E(T('صفحات القاموس','Dictionary pages','词典分页'))+'"><button type="button" class="hp-arx-link" '+(page===0?'disabled':'data-ar-dict-page="'+(page-1)+'"')+'>'+E(T('السابق','Previous','上一页'))+'</button><span dir="ltr">'+(page+1)+' / '+pages+'</span><button type="button" class="hp-arx-link" '+(page>=pages-1?'disabled':'data-ar-dict-page="'+(page+1)+'"')+'>'+E(T('التالي','Next','下一页'))+'</button></nav>':'';
    return '<p class="hp-arx-count" role="status">' + E(T(range+' من '+total+' نتيجة',range+' of '+total+' results','第 '+range+' 条，共 '+total+' 条')) + '</p><ul class="hp-arx-list hp-arc-dict">' + W.map(function (w) {
      var meta = [w.translit, w.pos, w.kind === 'culture' ? T('الثقافة', 'Culture', '文化') : w.kind === 'sector' ? T('المهن', 'Work', '职业') : w.level].filter(Boolean).join(' · ');
      if (w.locked) return '<li><div class="hp-arx-ex is-locked"><span class="hp-arx-say is-off" aria-hidden="true">' + ic('lock') + '</span><div class="hp-arx-ex-b"><div class="hp-arx-ex-top">' + zh(w.zh, 'hp-arx-b') + ar(w.ar, 'hp-arx-ar-lg') + '</div><span class="hp-arx-d">' + E(meta) + ' · Pro</span></div><button type="button" class="hp-arx-mini" data-arx-action="pro">' + E(T('افتح', 'Unlock', '解锁')) + '</button></div></li>';
      return '<li><div class="hp-arx-ex">' + say(w.ar) + '<button type="button" class="hp-arx-ex-b hp-arx-ex-link"' + nav('arword', w.id, ' data-arx-from="ardictionary"') + '><span class="hp-arx-ex-top">' + zh(w.zh, 'hp-arx-b') + ar(w.ar, 'hp-arx-ar-lg') + '</span><span class="hp-arx-d" dir="auto">' + E(meta) + '</span></button></div></li>';
    }).join('') + '</ul>'+pager;
  };
  V.dictionary = function (m) {
    var f = m.filter || 'all', c = m.counts || {};
    var h = title(T('القاموس العربي الصيني', 'Arabic–Chinese dictionary', '阿汉词典'),
      T('ابحث بالصينية أو بالعربية (مع الحركات أو بدونها) أو بالحروف اللاتينية.', 'Search in Chinese, Arabic (with or without vowel marks) or Latin transliteration.', '可以用中文、阿拉伯语（带或不带元音符号）或拉丁转写搜索。') +
      (c.all != null ? ' ' + T('الكلمات المتاحة: ' + num(c.all), num(c.all) + ' entries available.', '当前收录 ' + num(c.all) + ' 个词。') : ''));
    h += '<label class="hp-ar-sr" for="hp-ar-dict-query">' + E(T('ابحث في القاموس', 'Search the dictionary', '搜索词典')) + '</label>' +
      '<input id="hp-ar-dict-query" class="hp-arx-srch" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" value="' + E(m.query || '') + '" placeholder="' + E(T('ابحث: طبيب · 医生 · tabib', 'Search: 医生 · طبيب · tabib', '搜索：医生 · طبيب · tabib')) + '">';
    h += '<div class="hp-arx-seg" role="group" aria-label="' + E(T('تصفية', 'Filter', '筛选')) + '">' + FILTERS(c).map(function (x) {
      return '<button type="button" data-arx-filter="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + E(x[1]) + (x[2] != null ? ' <span class="hp-arx-n" dir="ltr">' + E(num(x[2])) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
    h = h.replace('class="hp-arx-seg"', 'class="hp-arx-seg hp-arc-seg"');
    var so = m.sort || 'course';
    h += '<div class="hp-arc-sort" role="group" aria-label="' + E(T('ترتيب النتائج', 'Sort results', '结果排序')) + '"><span class="hp-arc-sort-l" aria-hidden="true">' + E(T('الترتيب', 'Sort', '排序')) + '</span>' +
      [['course', T('ترتيب الدروس', 'Lesson order', '课程顺序')], ['arabic', T('أبجدي عربي', 'Arabic A–Z', '阿拉伯字母序')], ['chinese', T('صيني (بينيين)', 'Chinese (pinyin)', '中文拼音序')]].map(function (x) {
        return '<button type="button" data-ar-dict-sort="' + x[0] + '" aria-pressed="' + (so === x[0]) + '">' + E(x[1]) + '</button>';
      }).join('') + '</div>';
    h += '<div id="hp-ar-dict-results" aria-live="polite">' + V.dictionaryResults(m) + '</div>';
    return wrap('dictionary', h);
  };

  /* ---------- Culture ---------- */
  V.culture = function (m) {
    var C = arr(m.chapters);
    var h = title(T('الثقافة', 'Culture', '文化'), T('أساطير وشخصيات وتاريخ وثقافة سعودية وروائع وأمثال ومطبخ ومناسبات. في كل بطاقة نص عربي قصير مع قراءة ومفردات واختبار صغير.', 'Legends, people, history, Saudi culture, classics, proverbs, kitchen and occasions. Each card has a short Arabic reading, audio, key words and a mini quiz.', '传说、人物、历史、沙特文化、经典、谚语、厨房和节日。每张卡片都有阿拉伯语短文、朗读、关键词和小测验。')) + sadu();
    var R = { proverbs:'arproverbs', kitchen:'arkitchen', calendar:'arcalendar' };
    h += C.length ? '<div class="hp-arx-chgrid">' + C.map(function (c) {
      return '<button type="button" class="hp-arx-chtile"' + nav(R[c.k] || 'archapter', R[c.k] ? '' : c.k) + '>' + ((c.photo && typeof window.hpArContentPhoto === 'function' && window.hpArContentPhoto(c.photo, { compact: true })) || cover(c.icon)) + zh(c.zh, 'hp-arx-b') + ar(c.ar, 'hp-arx-gold') + '<small lang="zh-Hans">' + E(c.sub) + '</small>' +
        (c.count != null ? '<span class="hp-arx-cnt" dir="ltr">' + E(num(c.count)) + '</span>' : '') + '</button>';
    }).join('') + '</div>' : empty(T('لا توجد فصول بعد.', 'No chapters yet.', '暂无章节。'));
    return wrap('culture', h);
  };
  function plain(h) { return String(h == null ? '' : h).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); }
  function cut(t, n) { t = plain(t); return t.length > n ? t.slice(0, n).replace(/[，。、；\s]+$/, '') + '…' : t; }
  function cardRow(c) {
    var k = c.card || c, W = arr(k.words), rd = k.read || '', ex = cut(k.body, 74);
    var head = '<button type="button" class="hp-arx-unit"' + nav('arcard', c.id) + '>' + cover(k.ic) + '<span class="hp-arx-unit-t">' + zh(k.zh, 'hp-arx-b') + ar(k.ar, 'hp-arx-ar-row') + (k.tag ? '<span class="hp-arx-art-meta" lang="zh-Hans">' + E(k.tag) + '</span>' : '') + '</span><span class="hp-arx-r">' + (c.done ? '<span class="hp-arx-ok" role="img" aria-label="' + E(T('مكتمل', 'Done', '已完成')) + '">' + ic('check') + '</span>' : ic('forward', 'hp-arx-chev')) + '</span></button>';
    if (!ex && !rd && !W.length) return '<li>' + head + '</li>';
    var meta = [W.length ? T(W.length + ' كلمات', W.length + ' key words', W.length + ' 个关键词') : '', arr(k.q).length >= 2 ? T('اختبار صغير', 'Mini quiz', '小测验') : '', c.done ? T('مكتمل', 'Completed', '已完成') : ''].filter(Boolean).join(' · ');
    var ph = k.expansion && k.photo && typeof window.hpArContentPhoto === 'function' ? window.hpArContentPhoto(k.photo, { compact: true, illustrative: k.kind === 'wisdom' }) : '';
    return '<li class="hp-arx-art">' + head + ph + '<div class="hp-arx-art-b">' +
      (ex ? '<p class="hp-arx-art-ex" lang="zh-Hans">' + E(ex) + '</p>' : '') +
      (rd ? '<div class="hp-arx-art-read">' + say(rd, T('اقرأ النص', 'Read passage', '朗读短文')) + ar(cut(rd, 90)) + '</div>' : '') +
      (W.length ? '<ul class="hp-arx-art-kw" aria-label="' + E(T('كلمات مفتاحية', 'Key words', '关键词')) + '">' + W.map(function (w) { return '<li>' + ar(w[0]) + zh(w[1]) + '</li>'; }).join('') + '</ul>' : '') +
      (meta ? '<span class="hp-arx-art-meta">' + E(meta) + '</span>' : '') + '</div></li>';
  }
  function planned(list) {
    list = arr(list); if (!list.length) return '';
    return '<details class="hp-arx-plan"><summary>' + E(T('مواضيع قيد الإعداد (' + list.length + ') · غير متاحة بعد', 'Topics in preparation (' + list.length + ') · not yet available', '筹备中的主题（' + list.length + '）· 尚未提供')) + '</summary><ul>' + list.map(function (t) { return '<li>' + ar(t) + '</li>'; }).join('') + '</ul></details>';
  }
  function overview(st, cards) {
    st = st || {};
    var total = num(st.total) || cards.length, done = st.completed != null ? num(st.completed) : cards.filter(function (x) { return x.done; }).length;
    var words = st.words != null ? num(st.words) : cards.reduce(function (s, x) { return s + arr((x.card || x).words).length; }, 0);
    var quiz = st.quizzes != null ? num(st.quizzes) : cards.filter(function (x) { return arr((x.card || x).q).length >= 2; }).length;
    if (!total) return '';
    var pct = Math.max(0, Math.min(100, Math.round(done / total * 100)));
    var cell = function (l, v) { return '<div><dt>' + E(l) + '</dt><dd dir="ltr">' + E(v) + '</dd></div>'; };
    return '<dl class="hp-arx-chov">' + cell(T('مقالات', 'Articles', '文章'), total) + cell(T('مكتملة', 'Done', '已完成'), done + '/' + total) + cell(T('كلمات', 'Words', '关键词'), words) + cell(T('اختبارات', 'Quizzes', '测验'), quiz) + '</dl>' +
      '<div class="hp-arx-chbar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + done + '" aria-label="' + E(T('التقدم في الفصل', 'Chapter progress', '本章进度')) + '"><i style="width:' + pct + '%"></i></div>';
  }
  V.chapter = function (m) {
    var c = m.chapter || {}, cards = arr(m.cards), byId = {};
    cards.forEach(function (x) { byId[x.id] = x; });
    var h = chhead(c.icon || c.ic, c.zh, c.ar, c.sub, 'arculture') + overview(m.stats, cards);
    if (c.timeline) h += '<button type="button" class="hp-arx-btn hp-arx-sec" data-arx-action="timeline" data-arx-id="' + E(c.k) + '">' + E(T('الخط الزمني (ميلادي · هجري)', 'Timeline (Gregorian · Hijri)', '时间线（公历 · 伊斯兰历）')) + '</button>';
    if (arr(c.groups).length) {
      h += c.groups.map(function (g) {
        var own = arr(g[2]).map(function (id) { return byId[id]; }).filter(Boolean);
        return '<div class="hp-arx-lvl"><b lang="zh-Hans">' + E(g[0]) + '</b>' + ar(g[1]) + '</div>' + (own.length ? '<ul class="hp-arx-path">' + own.map(cardRow).join('') + '</ul>' : '') + planned(g[3]);
      }).join('');
    } else {
      h += cards.length ? '<ul class="hp-arx-path">' + cards.map(cardRow).join('') + '</ul>' : empty(T('لا توجد بطاقات بعد.', 'No cards yet.', '暂无卡片。'));
      h += planned(c.more);
    }
    return wrap('chapter', h);
  };
  V.card = function (m) {
    var c = m.card || {}, id = m.id, q = arr(c.q);
    var h = '<header class="hp-arx-cardhero">' + backBtn('arculture') + cover(c.ic, 1) + '<div class="hp-arx-chhead-t"><p class="hp-arx-sub hp-arx-k" lang="zh-Hans">' + E(c.tag) + '</p><h1 class="hp-arx-h" lang="zh-Hans">' + E(c.zh) + '</h1>' + ar(c.ar, 'hp-arx-gold hp-arx-ar-xl') + '</div></header>' + sadu();
    if (arr(c.story).length) h += '<button type="button" class="hp-arx-btn" data-arx-action="story" data-arx-id="' + E(id) + '">' + E(T('وضع القصة', 'Story mode', '故事模式')) + ' <span dir="ltr">(' + c.story.length + ')</span></button>';
    if (c.body) h += '<p class="hp-arx-body" lang="zh-Hans">' + E(c.body) + '</p>';
    if (c.read) h += '<section class="hp-arx-card"><div class="hp-arx-row"><b>' + E(T('نص عربي قصير', 'Short Arabic reading', '阿拉伯语短文')) + '</b>' + say(c.read, T('اقرأ النص', 'Read passage', '朗读短文')) + '</div>' + ar(c.read, 'hp-arx-read') + (c.readzh ? '<p class="hp-arx-sub hp-arx-tight" lang="zh-Hans">' + E(c.readzh) + '</p>' : '') + '</section>';
    if (arr(c.words).length) h += '<section class="hp-arx-card"><b>' + E(T('كلمات مفتاحية', 'Key words', '关键词')) + '</b><ul class="hp-arx-kw">' + c.words.map(function (w) {
      return '<li>' + say(w[0]) + zh(w[1], 'hp-arx-kw-zh') + ar(w[0], 'hp-arx-ar-lg') + '</li>';
    }).join('') + '</ul></section>';
    if (q.length >= 2) {
      var opts = q.slice(1).map(function (o, i) { return [o, i === 0 ? 1 : 0]; }), r = hash(id) % opts.length;
      opts = opts.slice(r).concat(opts.slice(0, r));
      h += '<section class="hp-arx-card" id="hp-arx-quiz"><b>' + E(T('اختبار صغير', 'Mini quiz', '小测验')) + '</b><p class="hp-arx-q" lang="zh-Hans">' + E(q[0]) + '</p><div class="hp-arx-opts">' + opts.map(function (o) {
        return '<button type="button" class="hp-arx-opt" data-arx-action="culture-quiz" data-arx-id="' + E(id) + '" data-arx-correct="' + o[1] + '" lang="zh-Hans">' + E(o[0]) + '</button>';
      }).join('') + '</div>' + (m.done ? '<p class="hp-arx-sub hp-arx-done">' + ic('check') + E(T('أكملت هذه البطاقة', 'Card completed', '已完成本卡片')) + '</p>' : '') + '</section>';
    }
    if (c.src) h += '<p class="hp-arx-src"><span>' + E(T('المصدر', 'Source', '来源')) + '</span><button type="button" class="hp-arx-link" data-arx-action="source" data-arx-id="' + E(id) + '" dir="ltr">' + E(String(c.src).replace(/^https?:\/\//, '')) + '</button></p>';
    return wrap('card', h);
  };
  V.proverbs = function (m) {
    var P = arr(m.proverbs);
    var h = chhead('quote', '谚语', 'أَمْثَالٌ', T('المعنى الحرفي + المثل الصيني المقابل', 'Literal meaning + matching Chinese idiom', '字面意思 + 对应的中文成语'), 'arculture');
    h += P.length ? '<ul class="hp-arx-list">' + P.map(function (p) {
      return '<li class="hp-arx-ex">' + say(p[0]) + '<div class="hp-arx-ex-b">' + ar(p[0], 'hp-arx-read') + '<span class="hp-arx-d" lang="zh-Hans">' + E(T('حرفيًا: ', 'Literally: ', '字面：')) + E(p[1]) + '</span><b lang="zh-Hans">≈ ' + E(p[2]) + '</b></div></li>';
    }).join('') + '</ul>' : empty(T('لا توجد أمثال بعد.', 'No proverbs yet.', '暂无谚语。'));
    return wrap('proverbs', h);
  };
  V.kitchen = function (m) {
    var R = m.recipe || {}, more = arr(R.more);
    var h = chhead('pot', '沙特厨房', 'الْمَطْبَخُ السُّعُودِيُّ', T('وصفات سعودية حلال', 'Halal Saudi recipes', '沙特菜谱，全部清真'), 'arculture');
    h += '<ul class="hp-arx-path">' + (R.zh ? '<li><button type="button" class="hp-arx-unit"' + nav('arrecipe', R.id || '') + '>' + cover('pot') + '<span class="hp-arx-unit-t">' + zh(R.zh, 'hp-arx-b') + ar(R.ar, 'hp-arx-ar-row') + '</span><span class="hp-arx-r">' + ic('forward', 'hp-arx-chev') + '</span></button></li>' : '') + more.map(lockRow).join('') + '</ul>';
    if (!R.zh) h += empty(T('لا توجد وصفات بعد.', 'No recipes yet.', '暂无菜谱。'));
    return wrap('kitchen', h);
  };
  V.recipe = function (m) {
    var R = m.recipe || {};
    var h = '<header class="hp-arx-cardhero">' + backBtn('arkitchen') + cover('pot', 1) + '<div class="hp-arx-chhead-t"><h1 class="hp-arx-h" lang="zh-Hans">' + E(R.zh) + '</h1>' + ar(R.ar, 'hp-arx-gold hp-arx-ar-xl') + '<p class="hp-arx-sub hp-arx-tight" lang="zh-Hans">' + E(R.sub) + (R.serves ? ' · ' + E(T(num(R.serves) + ' أشخاص', 'Serves ' + num(R.serves), num(R.serves) + ' 人份')) : '') + '</p></div></header>' + sadu();
    h += '<section class="hp-arx-card"><b>' + E(T('المكوّنات', 'Ingredients', '材料')) + ' · ' + '</b>' + ar('الْمُكَوِّنَاتُ') + '<ul class="hp-arx-kw">' + arr(R.ing).map(function (w) {
      return '<li>' + say(w[0]) + '<span class="hp-arx-kw-zh" lang="zh-Hans">' + E(w[1]) + (w[2] ? ' <span class="hp-arx-d">' + E(w[2]) + '</span>' : '') + '</span>' + ar(w[0], 'hp-arx-ar-lg') + '</li>';
    }).join('') + '</ul></section>';
    h += '<h2 class="hp-arx-h2">' + E(T('الطريقة', 'Method', '做法')) + ' · ' + ar('الطَّرِيقَةُ') + '</h2><ol class="hp-arx-list">' + arr(R.steps).map(function (s, i) {
      var sec = num(s[2]);
      return '<li class="hp-arx-ex hp-arx-step"><span class="hp-arx-stepn" dir="ltr">' + (i + 1) + '</span><div class="hp-arx-ex-b">' + ar(s[0], 'hp-arx-read') + '<span lang="zh-Hans">' + E(s[1]) + '</span>' +
        (s[3] ? '<span class="hp-arx-d">' + E(T('الفعل: ', 'Verb: ', '动词：')) + ar(s[3], 'hp-arx-ar-sm') + ' <span lang="zh-Hans">' + E(s[4]) + '</span></span>' : '') +
        (sec > 0 ? '<button type="button" class="hp-arx-btn hp-arx-sec hp-arx-tmr" data-arx-action="timer" data-arx-seconds="' + sec + '">' + ic('review') + '<span>' + E(T(Math.round(sec / 60) + ' دقيقة', Math.round(sec / 60) + ' min', Math.round(sec / 60) + ' 分钟')) + '</span></button>' : '') +
        '</div>' + say(s[0]) + '</li>';
    }).join('') + '</ol>';
    return wrap('recipe', h);
  };
  V.calendar = function (m) {
    var O = arr(m.occasions);
    var h = '<header class="hp-arx-head">' + backBtn('arculture') + '<div class="hp-arx-head-t"><h1 class="hp-arx-h">' + E(T('المناسبات والتقويم', 'Occasions and calendar', '节日与日历')) + '</h1></div></header>';
    h += '<section class="hp-arx-card hp-arx-hero"><p class="hp-arx-sub hp-arx-tight">' + E(T('اليوم', 'Today', '今天')) + '</p><p class="hp-arx-h">' + E(m.todayGregorian || '') + '</p>' +
      (m.todayHijri ? ar(m.todayHijri, 'hp-arx-gold hp-arx-ar-xl') : '<p class="hp-arx-sub">' + E(T('هذا الجهاز لا يدعم التقويم الهجري', 'This device does not support the Hijri calendar', '此设备不支持伊斯兰历')) + '</p>') + '</section>';
    h += '<p class="hp-arx-sub">' + E(T('التقويم الهجري قمري، والسنة نحو 354 يومًا، لذا تتقدم المناسبات نحو 11 يومًا كل سنة ميلادية. تُعتمد المواعيد الدينية بعد إعلان رؤية الهلال رسميًا.', 'The Hijri calendar is lunar (about 354 days), so occasions move about 11 days earlier each Gregorian year. Religious dates are confirmed after the official moon sighting.', '伊斯兰历是阴历，一年约 354 天，所以斋月和两个节日每年在公历中提前约 11 天。宗教节日的确切日期以官方观测新月后的宣布为准。')) + '</p>';
    h += O.length ? '<ul class="hp-arx-list">' + O.map(function (o) {
      var days = o.daysUntil != null ? o.daysUntil : o.days;
      return '<li class="hp-arx-ex hp-arx-evt"><div class="hp-arx-cnt-box"><b dir="ltr">' + E(days == null ? '—' : num(days)) + '</b><small>' + E(T('يومًا', 'days', '天后')) + '</small></div><div class="hp-arx-ex-b"><span><b lang="zh-Hans">' + E(o.zh || o.name) + '</b> <span class="hp-arx-d">' + E(o.dateLabel || o.date || '') + '</span></span>' + ar(o.ar || o.greeting, 'hp-arx-read') + '<span class="hp-arx-d" lang="zh-Hans">' + E(o.noteZh || o.note || '') + '</span></div>' + say(o.ar || o.greeting, T('استمع إلى التهنئة', 'Play greeting', '播放祝福语')) + '</li>';
    }).join('') + '</ul>' : empty(T('لا توجد مناسبات.', 'No occasions.', '暂无节日。'));
    return wrap('calendar', h);
  };

  /* ---------- Games ---------- */
  function L(o) { o = o || {}; return T(o.ar || '', o.en || '', o.zh || ''); }
  V.games = function (m) {
    var G = arr(m.games), free = G.filter(function (g) { return !g.locked; }).length;
    var h = title(T('الألعاب', 'Games', '游戏'), T('تعلّم العربية وأنت تلعب.', 'Learn Arabic while you play.', '边玩边学阿拉伯语。') + (G.length ? ' ' + T('المتاح: ' + free + ' / ' + G.length, 'Open: ' + free + ' / ' + G.length, '已开放 ' + free + ' / ' + G.length) : '')) + sadu();
    h += G.length ? '<ul class="hp-arx-path hp-arc-games">' + G.slice().sort(function (a, b) { return (a.locked ? 1 : 0) - (b.locked ? 1 : 0); }).map(function (g) {
      var t = g.title || {};
      return '<li><button type="button" class="hp-arx-unit' + (g.locked ? ' is-pro' : '') + '"' + nav('argame', g.key) + '>' + cover(g.icon || g.key) + '<span class="hp-arx-unit-t"><span class="hp-arx-b">' + E(L(t)) + '</span><span class="hp-arx-d">' + E(L(g.desc)) + '</span></span><span class="hp-arx-r">' + (g.locked ? '<span class="hp-arx-pro">PRO</span>' : E(g.requiresPro ? T('مفتوح', 'Unlocked', '已解锁') : T('مجاني', 'Free', '免费'))) + '</span></button></li>';
    }).join('') + '</ul>' : empty(T('لا توجد ألعاب بعد.', 'No games yet.', '暂无游戏。'));
    return wrap('games', h);
  };

  window.hpArTabView = function (kind, m) {
    var f = Object.prototype.hasOwnProperty.call(V, kind) ? V[kind] : null;
    if (!f) return '';
    try { return f(m || {}); } catch (e) { return empty(T('تعذّر عرض هذه الصفحة.', 'This page could not be shown.', '无法显示此页面。')); }
  };
  window.hpArTabHelpers = { sadu: sadu, cover: cover, backBtn: backBtn };
})();
