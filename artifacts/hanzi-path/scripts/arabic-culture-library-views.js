/* Hanzi Path - complete culture library views (hub, chapter, paged results).
   Wraps window.hpArTabView for kinds 'library', 'libraryChapter', 'libraryResults'. */
(function () {
  'use strict';
  var E = function (v) { return esc(v == null ? '' : String(v)); };
  var T = function (a, e, z) { return tx(a, e, z); };
  var arr = function (v) { return Array.isArray(v) ? v : []; };
  var H = window.hpArTabHelpers || {};
  function ic(n, c) { return typeof window.hpArIcon === 'function' ? window.hpArIcon(n, c) : ''; }
  function cover(k, d) { return H.cover ? H.cover(k || 'book', d) : ''; }
  function sadu() { return H.sadu ? H.sadu() : ''; }
  function mode() { var a = T('ar', 'en', 'zh'); return a === 'ar' || a === 'en' ? a : 'zh'; }
  function L(o) { return T(o.ar || '', o.en || o.ar || '', o.zh || ''); }
  function cut(t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/[，。、；,.\s]+$/, '') + '…' : t; }
  var KIND = {
    wisdom: ['قصة خيالية أصلية', 'Original fiction', '原创故事'],
    culture: ['ثقافة', 'Culture', '文化'],
    folklore: ['حكاية شعبية', 'Folklore', '民间故事'],
    literature: ['أدب كلاسيكي', 'Literature', '文学'],
    history: ['تاريخ', 'History', '历史'],
    biography: ['سيرة تاريخية', 'Biography', '人物传记']
  };
  function kindLabel(k) { var x = KIND[k] || KIND.culture; return T(x[0], x[1], x[2]); }
  window.hpArCLKindLabel = kindLabel;
  function bar(done, total, label) {
    var pct = total ? Math.round(done / total * 100) : 0;
    return '<div class="hp-arx-chbar hp-cl-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + done + '" aria-label="' + E(label) + '"><i style="width:' + pct + '%"></i></div>';
  }
  function search(ph) {
    return '<label class="hp-ar-sr" for="hp-cl-query">' + E(T('ابحث في المقالات', 'Search articles', '搜索文章')) + '</label>' +
      '<input id="hp-cl-query" class="hp-arx-srch hp-cl-srch" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="' + E(ph) + '">';
  }
  function row(x) {
    var k = x.card || {}, md = mode(), W = arr(k.words);
    var ttl = k.ar;
    var intro = k.body;
    var meta = [kindLabel(k.kind), W.length ? T(W.length + ' كلمات', W.length + ' words', W.length + ' 个词') : '', x.done ? T('مكتمل', 'Done', '已完成') : ''].filter(Boolean).join(' · ');
    return '<li><button type="button" class="hp-cl-row' + (x.done ? ' is-done' : '') + '" data-arx-route="arcard" data-arx-id="' + E(x.id) + '">' +
      '<span class="hp-cl-row-t"><span class="hp-cl-kind">' + E(meta) + '</span><b class="hp-cl-ttl" dir="auto">' + E(ttl) + '</b>' +
      '<span class="hp-cl-ar" dir="ltr" lang="zh-Hans">' + E(k.zh) + '</span>' +
      (intro ? '<span class="hp-cl-ex" dir="auto">' + E(cut(intro, 96)) + '</span>' : '') + '</span>' +
      '<span class="hp-arx-r">' + (x.done ? '<span class="hp-arx-ok" role="img" aria-label="' + E(T('مكتمل', 'Done', '已完成')) + '">' + ic('check') + '</span>' : ic('forward', 'hp-arx-chev')) + '</span></button></li>';
  }
  function pager(m) {
    if (m.pages <= 1) return '';
    var b = function (p, lab, dis) { return '<button type="button" class="hp-cl-pg"' + (dis ? ' disabled' : ' data-cl-page="' + p + '"') + '>' + E(lab) + '</button>'; };
    return '<nav class="hp-cl-pager" aria-label="' + E(T('الصفحات', 'Pages', '分页')) + '">' + b(m.page - 1, T('السابق', 'Previous', '上一页'), m.page === 0) +
      '<span dir="ltr" aria-live="polite">' + (m.page + 1) + ' / ' + m.pages + '</span>' + b(m.page + 1, T('التالي', 'Next', '下一页'), m.page >= m.pages - 1) + '</nav>';
  }
  var V = {};
  V.libraryResults = function (m) {
    var items = arr(m.items);
    if (m.scope === 'all' && !String(m.query || '').trim()) return '';
    if (!items.length && !String(m.query || '').trim() && (m.show === 'done' || m.show === 'todo')) return '<div class="hp-arx-empty hp-cl-status-empty">' + ic('seal') + '<p>' + E(m.show === 'done'
      ? T('لم تكمل مقالات في هذا الفصل بعد. ابدأ من «للقراءة».', 'No completed articles in this chapter yet. Start with “To read”.', '本章还没有已完成的文章。从“待阅读”开始吧。')
      : T('أكملت كل مقالات هذا الفصل.', 'You have completed every article in this chapter.', '你已完成本章所有文章。')) + '</p></div>';
    if (!items.length) return '<div class="hp-arx-empty">' + ic('seal') + '<p>' + E(T('لا توجد مقالات مطابقة. جرّب كلمة أخرى.', 'No matching articles. Try another word.', '没有匹配的文章，换个词试试。')) + '</p></div>';
    var from = m.page * 8 + 1, to = from + items.length - 1;
    return '<p class="hp-arx-count" role="status" dir="auto">' + E(T(from + '–' + to + ' من ' + m.total, from + '–' + to + ' of ' + m.total, '第 ' + from + '–' + to + ' 篇，共 ' + m.total + ' 篇')) + '</p>' +
      '<ul class="hp-cl-list">' + items.map(row).join('') + '</ul>' + pager(m);
  };
  V.library = function (m) {
    var C = arr(m.chapters), total = m.total || 0, done = m.done || 0;
    var h = '<header class="hp-arx-head"><div class="hp-arx-head-t"><h1 class="hp-arx-h">' + E(T('مكتبة الثقافة', 'Culture library', '文化书库')) + '</h1><p class="hp-arx-sub hp-arx-tight">' +
      E(T('نصوص عربية كاملة مع استماع ومفردات وسؤال فهم.', 'Full Arabic texts with audio, glossary and a comprehension check.', '完整阿拉伯语原文，配朗读、词汇和理解测验。')) + '</p></div></header>' + sadu();
    if (total) h += '<section class="hp-cl-prog"><div class="hp-arx-row"><b>' + E(T('تقدمك في المكتبة', 'Library progress', '书库进度')) + '</b><span dir="ltr">' + done + ' / ' + total + '</span></div>' + bar(done, total, T('تقدم المكتبة', 'Library progress', '书库进度')) + '</section>';
    h += '<div id="hp-cl-search-wrap">' + search(T('ابحث في كل المقالات', 'Search all articles', '搜索全部文章')) + '<div id="hp-cl-results" aria-live="polite"></div></div>';
    h += '<div class="hp-cl-grid hp-arc-lib">' + C.map(function (c) {
      var t = c.title || {}, R = { proverbs: 'arproverbs', kitchen: 'arkitchen', calendar: 'arcalendar' };
      var route = c.complete ? 'archapter' : (R[c.k] || 'archapter');
      var desc = T(t.descAr, t.descEn, t.descZh);
      return '<button type="button" class="hp-cl-tile" data-arx-route="' + route + '"' + (route === 'archapter' ? ' data-arx-id="' + E(c.k) + '"' : '') + '>' +
        cover(c.icon) + '<span class="hp-cl-tile-t"><b dir="auto">' + E(L(t)) + '</b>' + (mode() !== 'ar' ? '<span class="hp-arx-ar hp-cl-ar" dir="rtl" lang="ar">' + E(t.ar) + '</span>' : '') +
        (desc ? '<small dir="auto">' + E(desc) + '</small>' : '') +
        (c.complete && c.total ? '<span class="hp-cl-tile-n" dir="ltr">' + c.done + ' / ' + c.total + '</span>' + bar(c.done, c.total, L(t)) : (c.total != null ? '<span class="hp-cl-tile-n" dir="ltr">' + E(c.total) + '</span>' : '')) +
        '</span></button>';
    }).join('') + '</div>';
    return '<div class="hp-ar-page hp-arx hp-cl">' + h + '</div>';
  };
  V.libraryChapter = function (m) {
    var c = m.chapter || {}, t = c.title || {}, st = m.stats || {}, G = arr(m.groups);
    var desc = T(t.descAr, t.descEn, t.descZh);
    var h = '<header class="hp-arx-chhead"><button type="button" class="hp-arx-back" data-arx-route="arculture" aria-label="' + E(T('رجوع', 'Back', '返回')) + '">' + ic('back') + '</button>' + cover(c.icon) +
      '<div class="hp-arx-chhead-t"><h1 class="hp-arx-h" dir="auto">' + E(L(t)) + '</h1>' + (mode() !== 'ar' ? '<span class="hp-arx-ar hp-arx-gold" dir="rtl" lang="ar">' + E(t.ar) + '</span>' : '') +
      (desc ? '<p class="hp-arx-sub hp-arx-tight" dir="auto">' + E(desc) + '</p>' : '') + '</div></header>' + sadu();
    var cell = function (l, v) { return '<div><dt>' + E(l) + '</dt><dd dir="ltr">' + E(v) + '</dd></div>'; };
    h += '<dl class="hp-arx-chov">' + cell(T('مقالات', 'Articles', '文章'), st.total) + cell(T('مكتملة', 'Done', '已完成'), st.done + '/' + st.total) + cell(T('كلمات', 'Words', '词汇'), st.words) + cell(T('اختبارات', 'Quizzes', '测验'), st.quizzes) + '</dl>' + bar(st.done, st.total, T('التقدم في الفصل', 'Chapter progress', '本章进度'));
    var extra = [];
    if (c.timeline) extra.push('<button type="button" class="hp-arx-btn hp-arx-sec" data-arx-action="timeline" data-arx-id="' + E(c.k) + '">' + E(T('الخط الزمني', 'Timeline', '时间线')) + '</button>');
    if (m.hasDates) extra.push('<button type="button" class="hp-arx-btn hp-arx-sec" data-arx-route="arcalendar" data-arx-id="dates">' + ic('review') + E(T('التواريخ القادمة', 'Upcoming dates', '近期日期')) + '</button>');
    if (m.hasRecipe) extra.push('<button type="button" class="hp-arx-btn hp-arx-sec" data-arx-route="arrecipe">' + E(T('وصفة مع مؤقتات', 'Recipe with timers', '带计时器的菜谱')) + '</button>');
    if (m.hasList) extra.push('<button type="button" class="hp-arx-btn hp-arx-sec" data-arx-route="arproverbs" data-arx-id="list">' + E(T('قائمة الأمثال السريعة', 'Quick proverb list', '谚语速览')) + '</button>');
    if (extra.length) h += '<div class="hp-cl-tools">' + extra.join('') + '</div>';
    h += search(T('ابحث في هذا الفصل', 'Search this chapter', '搜索本章'));
    if (G.length > 1) h += '<div class="hp-arx-seg hp-cl-groups" role="group" aria-label="' + E(T('الأقسام', 'Sections', '分组')) + '"><button type="button" data-cl-group="all" aria-pressed="true">' + E(T('الكل', 'All', '全部')) + ' <span class="hp-arx-n" dir="ltr">' + st.total + '</span></button>' +
      G.map(function (g) { return '<button type="button" data-cl-group="' + E(g.key) + '" aria-pressed="false" dir="auto">' + E(T(g.ar, g.en || g.ar, g.zh)) + ' <span class="hp-arx-n" dir="ltr">' + g.ids.length + '</span></button>'; }).join('') + '</div>';
    if (st.total > 3) {
      var shown = m.show || 'all', left = Math.max(0, st.total - st.done);
      h += '<div class="hp-arx-seg hp-cl-status" role="group" aria-label="' + E(T('حالة القراءة', 'Reading status', '阅读状态')) + '">' +
        [['all', T('الكل', 'All', '全部'), st.total], ['todo', T('للقراءة', 'To read', '待阅读'), left], ['done', T('مكتملة', 'Completed', '已完成'), st.done]].map(function (x) {
          return '<button type="button" data-cl-show="' + x[0] + '" aria-pressed="' + (shown === x[0]) + '">' + E(x[1]) + ' <span class="hp-arx-n" dir="ltr">' + x[2] + '</span></button>';
        }).join('') + '</div>';
    }
    h += '<div id="hp-cl-results" aria-live="polite"></div>';
    return '<div class="hp-ar-page hp-arx hp-cl hp-arx-chapter">' + h + '</div>';
  };
  V.libraryDates = function(m){
    return '<div class="hp-ar-page hp-arx hp-cl"><button class="hp-arx-back" data-arx-route="archapter" data-arx-id="calendar">'+E(T('رجوع','Back','返回'))+'</button><h1>'+E(T('التواريخ القادمة','Upcoming dates','近期日期'))+'</h1><p>'+E(T('التواريخ الهجرية تقديرية؛ اعتمد الإعلان الرسمي. لا تعني كل مناسبة إجازة عامة.','Hijri dates are estimates; follow official announcements. Not every occasion is a public holiday.','伊斯兰历日期仅供估计，请以官方公告为准。并非所有纪念日都放假。'))+'</p><ul class="hp-cl-list">'+m.occasions.map(function(o){
      var c=m.cards['occasion-'+o.id];
      return '<li><button class="hp-cl-row" data-arx-route="arcard" data-arx-id="occasion-'+E(o.id)+'"><span><b>'+E(T(c.ar,c.en,c.zh))+'</b><p dir="ltr">'+E(o.dateLabel)+'</p><span>'+E(o.daysUntil==null?T('التاريخ غير متاح','Date unavailable','日期不可用'):T('بعد '+o.daysUntil+' يومًا','In '+o.daysUntil+' days',o.daysUntil+'天后'))+'</span></span></button></li>';
    }).join('')+'</ul></div>';
  };
  V.libraryProverbs=function(m){
    return '<div class="hp-ar-page hp-arx hp-cl"><button class="hp-arx-back" data-arx-route="archapter" data-arx-id="proverbs">'+E(T('رجوع','Back','返回'))+'</button><h1>'+E(T('ستون مثلًا وتعبيرًا','60 proverbs and expressions','60条谚语与表达'))+'</h1><ul class="hp-cl-list">'+m.items.map(function(x){
      return '<li><button class="hp-cl-row" data-arx-route="arcard" data-arx-id="'+E(x.id)+'"><span><b class="hp-arx-ar" dir="rtl" lang="ar">'+E(x.card.ar)+'</b><p dir="ltr" lang="zh-Hans">'+E(x.p[1])+'</p><small lang="zh-Hans">'+E(x.p[2])+'</small></span></button></li>';
    }).join('')+'</ul></div>';
  };
  var prior = window.hpArTabView;
  window.hpArTabView = function (kind, m) {
    if (Object.prototype.hasOwnProperty.call(V, kind)) {
      try { return V[kind](m || {}); } catch (e) { return '<div class="hp-arx-empty"><p>' + E(T('تعذّر عرض هذه الصفحة.', 'This page could not be shown.', '无法显示此页面。')) + '</p></div>'; }
    }
    return typeof prior === 'function' ? prior(kind, m) : '';
  };
})();
