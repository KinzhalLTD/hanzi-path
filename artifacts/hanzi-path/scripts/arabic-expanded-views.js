/* Hanzi Path - Arabic expanded illustrated reader (wisdom + culture records).
   Wraps window.hpArTabView: kind 'card' with model.card.expansion -> new reader;
   everything else forwards to the prior renderer unchanged.
   Exposes window.hpArContentPhoto(key, {compact, illustrative}) -> HTML. */
(function () {
  'use strict';
  var E = function (v) { return esc(v == null ? '' : String(v)); };
  var T = function (a, e, z) { return tx(a, e, z); };
  var arr = function (v) { return Array.isArray(v) ? v : []; };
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
    var s = src(key);
    if (!s) throw new Error('hpArContentPhoto: missing asset for ' + key);
    var m = meta(key), alt = L(m.alt) || T('صورة توضيحية', 'Illustrative photo', '配图');
    var w = Number(m.width) || 0, h = Number(m.height) || 0;
    var dims = w && h ? ' width="' + w + '" height="' + h + '"' : '';
    var img = '<img class="hp-ar-photo-img" src="' + s + '" alt="' + E(alt) + '"' + dims + ' loading="lazy" decoding="async">';
    var tag = opt.illustrative ? '<span class="hp-ar-photo-tag">' + E(T('صورة توضيحية للموضوع', 'Theme illustration', '主题配图')) + '</span>' : '';
    if (opt.compact) return '<span class="hp-ar-photo hp-ar-photo--compact hp-ar-photo--' + E(key) + '">' + img + tag + '</span>';
    var cap = L(m.caption);
    if (opt.noCredit) return '<figure class="hp-ar-photo hp-ar-photo--' + E(key) + '">' + img + tag + (cap ? '<figcaption><span class="hp-ar-photo-cap">' + E(cap) + '</span></figcaption>' : '') + '</figure>';
    return '<figure class="hp-ar-photo hp-ar-photo--' + E(key) + '">' + img + tag + '<figcaption>' + (cap ? '<span class="hp-ar-photo-cap">' + E(cap) + '</span>' : '') + credit(key) + '</figcaption></figure>';
  }
  function credit(key) {
    var m = meta(key);
    return '<p class="hp-ar-photo-credit">' +
      '<span>' + E(T('الصورة: ', 'Photo: ', '摄影：')) + '<bdi>' + E(m.author || T('غير معروف', 'Unknown', '未知')) + '</bdi></span>' +
      '<button type="button" class="hp-arx-link hp-ar-photo-act" data-arx-action="photo-license" data-arx-id="' + E(key) + '" dir="ltr">' + E(m.license || T('الترخيص', 'License', '许可')) + '</button>' +
      '<button type="button" class="hp-arx-link hp-ar-photo-act" data-arx-action="photo-source" data-arx-id="' + E(key) + '">' + E(T('المصدر', 'Source', '来源')) + '</button></p>' +
      (m.changes ? '<p class="hp-ar-photo-chg">' + E(T('تمت إعادة التحجيم والضغط إلى WebP؛ قد يُقص العرض.', m.changes, '已调整尺寸并压缩为 WebP，显示时可能裁切。')) + '</p>' : '');
  }
  window.hpArContentPhoto = function (key, opt) { return photo(key, opt || {}); };

  function back(m) {
    var bc = m.backChapter;
    return '<button type="button" class="hp-arx-back" data-arx-route="' + (bc ? 'archapter' : 'arculture') + '"' + (bc ? ' data-arx-id="' + E(bc) + '"' : '') + ' aria-label="' + E(T('رجوع', 'Back', '返回')) + '">' + ic('back') + '</button>';
  }

  function paras(t) { return String(t || '').split(/\n\s*\n/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function trOf(o, md) { o = o || {}; return md === 'en' ? (o.en || '') : (o.zh || ''); }
  function others(o, md) {
    o = o || {}; var out = [];
    if (md !== 'zh' && o.zh) out.push('<span lang="zh-Hans">' + E(o.zh) + '</span>');
    if (md !== 'en' && o.en) out.push('<span lang="en">' + E(o.en) + '</span>');
    return out.join('<br>');
  }
  function arLine(text, cls) { return '<p class="hp-arx-ar ' + (cls || '') + '" dir="rtl" lang="ar">' + E(text) + '</p>'; }
  function trilingual(o, md, label) {
    o = o || {};
    var h = '<div class="hp-arex-tl">' + (o.ar ? '<div class="hp-arex-row">' + arLine(o.ar, 'hp-arex-tl-ar') + say(o.ar, 0.8, label + ' · ' + T('عادي', 'normal', '正常')) + say(o.ar, 0.55, label + ' · ' + T('بطيء', 'slow', '慢速')) + '</div>' : '');
    var tr = md === 'ar' ? '' : trOf(o, md);
    if (tr) h += '<p class="hp-arex-tl-tr" dir="auto">' + E(tr) + '</p>';
    var ot = others(o, md);
    if (ot) h += '<details class="hp-arex-tr hp-arex-more"><summary>' + E(T('الترجمات', 'Other languages', '其他语言')) + '</summary><p>' + ot + '</p></details>';
    return h + '</div>';
  }
  function art(c, wis) {
    if (c.photo) return photo(c.photo, { illustrative: wis || !!c.artOnly, noCredit: true });
    if (!c.artOnly) throw new Error('Expanded card is missing its required photo');
    var A = window.hpArAssets || {}, k = A[c.ic] ? c.ic : 'book';
    var cov = window.hpArTabHelpers && window.hpArTabHelpers.cover ? window.hpArTabHelpers.cover(k, 1) : '';
    return cov ? '<div class="hp-arex-icon" role="img" aria-label="' + E(T('رسم توضيحي', 'Illustration', '插图')) + '">' + cov + '<span>' + E(T('رسم توضيحي، وليس صورة', 'Illustration, not a photo', '插图，非照片')) + '</span></div>' : '';
  }
  function reader(m) {
    var c = m.card || {}, id = m.id, md = mode(), wis = c.kind === 'wisdom';
    var kl = typeof window.hpArCLKindLabel === 'function' ? window.hpArCLKindLabel(c.kind) : (wis ? T('قصة خيالية أصلية', 'Original fiction', '原创故事') : T('ثقافة', 'Culture', '文化'));
    var h = '<header class="hp-arex-head">' + back(m) + '<div class="hp-arex-head-t"><p class="hp-arex-kicker">' + E(kl) +
      (c.tag && md === 'zh' ? ' · <span lang="zh-Hans">' + E(c.tag) + '</span>' : '') + '</p>' +
      '<h1 class="hp-arx-h" dir="auto">' + E(T(c.ar, c.en || c.zh, c.zh)) + '</h1>' +
      (md !== 'ar' ? '<span class="hp-arx-ar hp-arex-title-ar" dir="rtl" lang="ar">' + E(c.ar) + '</span>' : '') + '</div></header>';
    var body = T(c.bodyAr || '', c.bodyEn || c.body, c.body);
    if (body) h += '<p class="hp-arex-body" dir="auto">' + E(body) + '</p>';
    if (c.read) {
      var P = paras(c.read), TR = paras(md === 'en' ? c.readEn : md === 'zh' ? c.readzh : c.readzh);
      var paired = TR.length === P.length;
      h += '<section class="hp-arex-card hp-arex-read"><div class="hp-arex-row"><h2>' + E(T('النص العربي', 'Arabic text', '阿拉伯语原文')) + ' <small dir="ltr">' + P.length + '</small></h2><div class="hp-arex-play">' +
        say(c.read, 0.8, T('استمع إلى النص كاملًا', 'Play full text', '朗读全文')) + say(c.read, 0.55, T('استمع إلى النص كاملًا ببطء', 'Play full text slowly', '慢速朗读全文')) + '</div></div>';
      h += P.map(function (p, i) {
        var lab = T('فقرة ', 'Paragraph ', '第 ') + (i + 1) + T('', '', ' 段');
        return '<div class="hp-arex-para"><div class="hp-arex-para-a">' + say(p, 0.8, lab) + say(p, 0.55, lab + ' · ' + T('بطيء', 'slow', '慢速')) + '</div>' + arLine(p, 'hp-arex-passage') +
          (paired && TR[i] ? '<details class="hp-arex-tr"' + (md === 'ar' ? '' : ' open') + '><summary>' + E(T('الترجمة الصينية', 'Translation', '译文')) + '</summary><p' + (md !== 'en' ? ' lang="zh-Hans"' : '') + '>' + E(TR[i]) + '</p></details>' : '') + '</div>';
      }).join('');
      if (!paired && TR.length) h += '<details class="hp-arex-tr"><summary>' + E(T('الترجمة الصينية كاملة', 'Full translation', '全文译文')) + '</summary>' + TR.map(function (t) { return '<p' + (md !== 'en' ? ' lang="zh-Hans"' : '') + '>' + E(t) + '</p>'; }).join('') + '</details>';
      if (md === 'zh' && c.readEn || md === 'en' && c.readzh || md === 'ar' && c.readEn) {
        var alt = md === 'en' ? c.readzh : c.readEn;
        h += '<details class="hp-arex-tr"><summary>' + E(md === 'en' ? 'Chinese translation' : T('الترجمة الإنجليزية', '', '英文译文')) + '</summary>' + paras(alt).map(function (t) { return '<p dir="auto">' + E(t) + '</p>'; }).join('') + '</details>';
      }
      h += '</section>';
    }
    var S = arr(c.sections);
    if (S.length) h += S.map(function (s, i) {
      var tt = s.title || {};
      return '<section class="hp-arex-card"><h2 dir="auto">' + E(T(tt.ar, tt.en || tt.ar, tt.zh)) + '</h2>' + trilingual(s.text, md, T('القسم ', 'Section ', '第 ') + (i + 1)) + '</section>';
    }).join('');
    var R = c.recipeData;
    if (R) {
      h += '<section class="hp-arex-card hp-arex-recipe"><h2>' + E(T('المكوّنات', 'Ingredients', '材料')) + (R.servings ? ' <small>' + E(T(R.servings + ' أشخاص', 'serves ' + R.servings, R.servings + ' 人份')) + '</small>' : '') + '</h2><ul class="hp-arex-gl">' +
        arr(R.ingredients).map(function (g) { return '<li>' + say(g.ar, 0.8, T('استمع: ', 'Listen: ', '播放：') + g.ar) + '<span class="hp-arx-ar hp-arex-gl-ar" dir="rtl" lang="ar">' + E(g.ar) + '</span><span class="hp-arex-gl-m" dir="auto">' + E(md === 'ar' ? [g.zh, g.en].filter(Boolean).join(' · ') : trOf(g, md)) + (md !== 'ar' && others(g, md) ? ' · ' + E(md === 'en' ? g.zh : g.en) : '') + '</span></li>'; }).join('') + '</ul>';
      h += '<h2>' + E(T('الطريقة', 'Method', '做法')) + '</h2><ol class="hp-arex-steps">' + arr(R.steps).map(function (st, i) {
        return '<li><span class="hp-arx-stepn" dir="ltr">' + (i + 1) + '</span>' + trilingual(st, md, T('الخطوة ', 'Step ', '第 ') + (i + 1)) + '</li>';
      }).join('') + '</ol>';
      if (R.safety) h += '<div class="hp-arex-safety" role="note"><h2>' + E(T('السلامة', 'Safety', '安全提示')) + '</h2>' + trilingual(R.safety, md, T('السلامة', 'Safety', '安全提示')) + '</div>';
      h += '</section>';
    }
    if (wis && c.moral) h += '<section class="hp-arex-moral"><h2>' + ic('seal') + E(T('العبرة', 'The moral', '寓意')) + '</h2>' +
      (c.moral.ar ? '<p class="hp-arx-ar" dir="rtl" lang="ar">' + E(c.moral.ar) + '</p>' : '') + (md !== 'ar' ? '<p>' + E(T('', c.moral.en, c.moral.zh)) + '</p>' : '') + '</section>';
    h += art(c, wis);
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
    var cr = '';
    if (wis) cr += '<p class="hp-arex-note" role="note">' + ic('seal') + '<span>' + E(T('قصة تعليمية خيالية أصلية، وليست حدثًا تاريخيًا ولا حديثًا ولا حكاية شعبية ولا قولًا لحكيم معروف. الصورة توضح الموضوع فقط.', 'Original fictional educational story, not a historical event, hadith, folklore or a quotation from a named sage. The image illustrates the theme only.', '原创虚构教学故事，并非历史事件、圣训、民间传说或某位名人的语录。图片仅用于说明主题。')) + '</span></p>';
    if (c.photo) cr += credit(c.photo);
    if (c.author || c.license) cr += '<p class="hp-arex-lic">' + (c.author ? E(T('النص: ', 'Text: ', '文本：')) + '<bdi>' + E(c.author) + '</bdi>' : '') + (c.license ? ' · <bdi>' + E(c.license) + '</bdi>' : '') + '</p>';
    if(c.sourceNote)cr+='<p dir="auto">'+E(T(c.sourceNote.ar,c.sourceNote.en,c.sourceNote.zh))+'</p>';
    if (c.src && !wis) cr += '<p class="hp-arx-src"><span>' + E(T('مرجع للمتابعة', 'Further reading', '延伸阅读')) + '</span><button type="button" class="hp-arx-link" data-arx-action="source" data-arx-id="' + E(id) + '" dir="ltr">' + E(String(c.src).replace(/^https?:\/\//, '')) + '</button></p>';
    if (cr) h += '<details class="hp-arex-credits"' + (wis ? ' open' : '') + '><summary>' + E(wis ? T('عن هذه القصة والصورة', 'About this story and image', '关于本故事与图片') : T('المصادر والحقوق', 'Sources and credits', '来源与版权')) + '</summary>' + cr + '</details>';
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
