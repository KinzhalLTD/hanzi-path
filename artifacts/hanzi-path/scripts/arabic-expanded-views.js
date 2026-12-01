/* Hanzi Path - Arabic expanded illustrated reader (wisdom + culture records).
   Wraps window.hpArTabView: kind 'card' with model.card.expansion -> new reader;
   everything else forwards to the prior renderer unchanged.
   Exposes window.hpArContentPhoto(key, {compact, illustrative}) -> HTML. */
(function () {
  'use strict';
  var E = function (v) { return esc(v == null ? '' : String(v)); };
  var T = function (a, e, z) { return tx(a, e, z); };
  var arr = function (v) { return Array.isArray(v) ? v : []; };
  var KEYS = { coffee:1, palms:1, weaving:1, diriyah:1 };
  function ic(n, c) { return typeof window.hpArIcon === 'function' ? window.hpArIcon(n, c) : ''; }
  function L(o) { o = o || {}; return T(o.ar || o.en || '', o.en || '', o.zh || o.en || ''); }
  function mode() { var a = T('ar', 'en', 'zh'); return a === 'ar' || a === 'en' ? a : 'zh'; }
  function hash(s) { var h = 0; s = String(s || ''); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function meta(key) {
    var d = hpArExtraData(), p = d && d.photos && d.photos[key];
    if (!p) throw new Error('hpArContentPhoto: missing metadata for ' + key);
    return p;
  }
  function src(key) {
    var A = window.hpArPhotoAssets || {}, s = A[key];
    return typeof s === 'string' && /^data:image\/webp;base64,/.test(s) ? s : '';
  }
  function say(text, rate, label) {
    return '<button type="button" class="hp-arx-say hp-arex-say' + (rate < .7 ? ' is-slow' : '') + '" data-ar-audio="' + E(text) + '" data-ar-rate="' + rate + '" aria-label="' + E(label) + '">' + ic('speaker') + (rate < .7 ? '<span class="hp-arex-slow" aria-hidden="true">0.55</span>' : '') + '</button>';
  }

  function photo(key, opt) {
    opt = opt || {};
    if (!KEYS[key]) throw new Error('hpArContentPhoto: unknown photo key ' + key);
    var s = src(key);
    if (!s) throw new Error('hpArContentPhoto: missing asset for ' + key);
    var m = meta(key), alt = L(m.alt) || T('صورة توضيحية', 'Illustrative photo', '配图');
    var w = Number(m.width) || 0, h = Number(m.height) || 0;
    var dims = w && h ? ' width="' + w + '" height="' + h + '"' : '';
    var img = '<img class="hp-ar-photo-img" src="' + s + '" alt="' + E(alt) + '"' + dims + ' loading="lazy" decoding="async">';
    var tag = opt.illustrative ? '<span class="hp-ar-photo-tag">' + E(T('صورة توضيحية للموضوع', 'Theme illustration', '主题配图')) + '</span>' : '';
    if (opt.compact) return '<span class="hp-ar-photo hp-ar-photo--compact hp-ar-photo--' + key + '">' + img + tag + '</span>';
    var cap = L(m.caption);
    var credit = '<p class="hp-ar-photo-credit">' +
      '<span>' + E(T('الصورة: ', 'Photo: ', '摄影：')) + '<bdi>' + E(m.author || T('غير معروف', 'Unknown', '未知')) + '</bdi></span>' +
      '<button type="button" class="hp-arx-link hp-ar-photo-act" data-arx-action="photo-license" data-arx-id="' + key + '" dir="ltr">' + E(m.license || T('الترخيص', 'License', '许可')) + '</button>' +
      '<button type="button" class="hp-arx-link hp-ar-photo-act" data-arx-action="photo-source" data-arx-id="' + key + '">' + E(T('المصدر', 'Source', '来源')) + '</button></p>' +
      (m.changes ? '<p class="hp-ar-photo-chg">' + E(T('تمت إعادة التحجيم والضغط إلى WebP؛ قد يُقص العرض.', m.changes, '已调整尺寸并压缩为 WebP，显示时可能裁切。')) + '</p>' : '');
    return '<figure class="hp-ar-photo hp-ar-photo--' + key + '">' + img + tag + '<figcaption>' + (cap ? '<span class="hp-ar-photo-cap">' + E(cap) + '</span>' : '') + credit + '</figcaption></figure>';
  }
  window.hpArContentPhoto = function (key, opt) { return photo(key, opt || {}); };

  function back(m) {
    var bc = m.backChapter;
    return '<button type="button" class="hp-arx-back" data-arx-route="' + (bc ? 'archapter' : 'arculture') + '"' + (bc ? ' data-arx-id="' + E(bc) + '"' : '') + ' aria-label="' + E(T('رجوع', 'Back', '返回')) + '">' + ic('back') + '</button>';
  }

  function reader(m) {
    var c = m.card || {}, id = m.id, md = mode(), wis = c.kind === 'wisdom';
    var h = '<header class="hp-arex-head">' + back(m) + '<div class="hp-arex-head-t"><p class="hp-arex-kicker">' +
      E(wis ? T('قصة حكمة', 'Wisdom story', '智慧故事') : T('ثقافة', 'Culture', '文化')) + (c.tag ? ' · <span lang="zh-Hans">' + E(c.tag) + '</span>' : '') + '</p>' +
      '<h1 class="hp-arx-h">' + E(T(c.ar, c.en || c.zh, c.zh)) + '</h1>' +
      (md !== 'ar' ? '<span class="hp-arx-ar hp-arex-title-ar" dir="rtl" lang="ar">' + E(c.ar) + '</span>' : '') + '</div></header>';
    if (wis) h += '<p class="hp-arex-note" role="note">' + ic('seal') + '<span>' + E(T('قصة تعليمية خيالية أصلية، وليست حدثًا تاريخيًا ولا حديثًا ولا حكاية شعبية ولا قولًا لحكيم معروف. الصورة توضح الموضوع فقط.', 'Original fictional educational story, not a historical event, hadith, folklore or a quotation from a named sage. The photo illustrates the theme only.', '原创虚构教学故事，并非历史事件、圣训、民间传说或某位名人的语录。图片仅用于说明主题。')) + '</span></p>';
    if (!c.photo) throw new Error('Expanded card ' + id + ' is missing its required photo');
    h += photo(c.photo, { illustrative: wis });
    var body = T(c.bodyAr || '', c.bodyEn || c.body, c.body);
    if (body) h += '<p class="hp-arex-body" dir="auto">' + E(body) + '</p>';
    if (c.read) {
      var tr = md === 'en' ? (c.readEn || '') : md === 'zh' ? (c.readzh || '') : '';
      h += '<section class="hp-arex-card hp-arex-read"><div class="hp-arex-row"><h2>' + E(T('النص العربي', 'Arabic reading', '阿拉伯语短文')) + '</h2><div class="hp-arex-play">' +
        say(c.read, 0.8, T('استمع بسرعة عادية', 'Play at normal speed', '正常语速播放')) + say(c.read, 0.55, T('استمع ببطء', 'Play slowly', '慢速播放')) + '</div></div>' +
        '<p class="hp-arx-ar hp-arex-passage" dir="rtl" lang="ar">' + E(c.read) + '</p>' +
        (tr ? '<details class="hp-arex-tr" open><summary>' + E(T('', 'Translation', '译文')) + '</summary><p' + (md === 'zh' ? ' lang="zh-Hans"' : '') + '>' + E(tr) + '</p></details>' : '') + '</section>';
    }
    if (wis && c.moral) h += '<section class="hp-arex-moral"><h2>' + ic('seal') + E(T('العبرة', 'The moral', '寓意')) + '</h2>' +
      (c.moral.ar ? '<p class="hp-arx-ar" dir="rtl" lang="ar">' + E(c.moral.ar) + '</p>' : '') + (md !== 'ar' ? '<p>' + E(T('', c.moral.en, c.moral.zh)) + '</p>' : '') + '</section>';
    var W = arr(c.words);
    if (W.length) h += '<section class="hp-arex-card"><h2>' + E(T('المفردات', 'Glossary', '词汇表')) + '</h2><ul class="hp-arex-gl">' + W.map(function (w) {
      var mean = md === 'en' ? (w[2] || w[1]) : md === 'zh' ? w[1] : [w[1], w[2]].filter(Boolean).join(' · ');
      return '<li>' + say(w[0], 0.8, T('استمع: ', 'Listen: ', '播放：') + w[0]) + '<span class="hp-arx-ar hp-arex-gl-ar" dir="rtl" lang="ar">' + E(w[0]) + '</span><span class="hp-arex-gl-m" dir="auto">' + E(mean) + '</span></li>';
    }).join('') + '</ul></section>';
    var q = md === 'ar' ? arr(c.qAr) : md === 'en' ? arr(c.qEn) : arr(c.q);
    if (q.length < 3) q = arr(c.q);
    if (q.length >= 3) {
      var opts = q.slice(1).map(function (o, i) { return [o, i === 0 ? 1 : 0]; }), r = hash(id) % opts.length;
      opts = opts.slice(r).concat(opts.slice(0, r));
      h += '<section class="hp-arex-card" id="hp-arx-quiz"><h2>' + E(T('سؤال الفهم', 'Comprehension check', '理解测验')) + '</h2><p class="hp-arx-q" dir="auto">' + E(q[0]) + '</p><div class="hp-arx-opts">' + opts.map(function (o) {
        return '<button type="button" class="hp-arx-opt" dir="auto" data-arx-action="culture-quiz" data-arx-id="' + E(id) + '" data-arx-correct="' + o[1] + '">' + E(o[0]) + '</button>';
      }).join('') + '</div>' + (m.done ? '<p class="hp-arx-sub hp-arx-done">' + ic('check') + E(T('أكملت هذه البطاقة', 'Card completed', '已完成本卡片')) + '</p>' : '') + '</section>';
    }
    if (c.src && !wis) h += '<p class="hp-arx-src"><span>' + E(T('المصدر', 'Source', '来源')) + '</span><button type="button" class="hp-arx-link" data-arx-action="source" data-arx-id="' + E(id) + '" dir="ltr">' + E(String(c.src).replace(/^https?:\/\//, '')) + '</button></p>';
    return '<div class="hp-ar-page hp-arx hp-arx-card hp-ar-expanded hp-arex-' + (wis ? 'wisdom' : 'culture') + '">' + h + '</div>';
  }

  var prior = window.hpArTabView;
  window.hpArTabView = function (kind, m) {
    if (kind === 'card' && m && m.card && m.card.expansion) {
      return reader(m);
    }
    return typeof prior === 'function' ? prior(kind, m) : '';
  };
})();
