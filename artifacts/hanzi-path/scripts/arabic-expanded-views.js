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
  function sayZh(text,slow,label){
    var name=label+' · '+(slow?T('صيني بطيء','Slow Chinese','中文慢速'):T('صيني','Chinese','中文'));
    return '<button type="button" class="hp-arx-say hp-arex-say hp-example-button" data-hp-example="'+E(text)+'" data-slow="'+(slow?'1':'0')+'" data-hp-example-label="'+E(name)+'" aria-label="'+E(name)+'" aria-pressed="false">'+ic('speaker')+'<span class="hp-example-label">'+E(slow?'中文 · 0.5':'中文')+'</span></button>';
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
    if(o.zh)h+='<div class="hp-arex-zh" lang="zh-Hans" dir="ltr"><p>'+E(o.zh)+'</p><div class="hp-arex-voice">'+sayZh(o.zh,false,label)+sayZh(o.zh,true,label)+'</div></div>';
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
      '<h1 class="hp-arx-h" dir="rtl" lang="ar">' + E(c.ar) + '</h1><p lang="zh-Hans" dir="ltr">' + E(c.zh) + '</p></div></header>';
    if(c.bodyAr)h+='<p class="hp-arex-body" dir="rtl" lang="ar">'+E(c.bodyAr)+'</p>';
    if(c.body)h+='<p class="hp-arex-body" dir="ltr" lang="zh-Hans">'+E(c.body)+'</p>';
    if (c.read) {
      var P = paras(c.read), TR = paras(c.readzh);
      var paired = TR.length === P.length;
      h += '<section class="hp-arex-card hp-arex-read"><div class="hp-arex-row"><h2>' + E(T('النص العربي', 'Arabic text', '阿拉伯语原文')) + ' <small dir="ltr">' + P.length + '</small></h2><div class="hp-arex-play">' +
        say(c.read, 0.8, T('استمع إلى النص كاملًا', 'Play full text', '朗读全文')) + say(c.read, 0.55, T('استمع إلى النص كاملًا ببطء', 'Play full text slowly', '慢速朗读全文')) + '</div></div>';
      h+='<div class="hp-arex-voice">'+sayZh(c.readzh,false,T('النص كاملًا','Full text','全文'))+sayZh(c.readzh,true,T('النص كاملًا','Full text','全文'))+'<button type="button" class="hp-arx-link" data-ar-stop>'+E(T('إيقاف الصوت','Stop audio','停止播放'))+'</button></div>';
      h += P.map(function (p, i) {
        var lab = T('فقرة ', 'Paragraph ', '第 ') + (i + 1) + T('', '', ' 段');
        return '<div class="hp-arex-para"><div class="hp-arex-para-a">' + say(p, 0.8, lab) + say(p, 0.55, lab + ' · ' + T('بطيء', 'slow', '慢速')) + '</div>' + arLine(p, 'hp-arex-passage') +
          (paired && TR[i] ? '<div class="hp-arex-zh" lang="zh-Hans" dir="ltr"><p>'+E(TR[i])+'</p><div class="hp-arex-voice">'+sayZh(TR[i],false,lab)+sayZh(TR[i],true,lab)+'</div></div>' : '') + '</div>';
      }).join('');
      if (!paired && TR.length) h += '<div class="hp-arex-zh" lang="zh-Hans" dir="ltr"><h3>'+E(T('الترجمة الصينية كاملة','Full Chinese translation','完整中文译文'))+'</h3>'+TR.map(function(t){return '<p>'+E(t)+'</p>';}).join('')+'</div>';
      h += '</section>';
    }
    var S = arr(c.sections);
    if (S.length) h += S.map(function (s, i) {
      var tt = s.title || {};
      return '<section class="hp-arex-card"><h2 dir="rtl" lang="ar">' + E(tt.ar) + '</h2><p lang="zh-Hans" dir="ltr">'+E(tt.zh)+'</p>' + trilingual(s.text, md, T('القسم ', 'Section ', '第 ') + (i + 1)) + '</section>';
    }).join('');
    var R = c.recipeData;
    if (R) {
      h += '<section class="hp-arex-card hp-arex-recipe"><h2>' + E(T('المكوّنات', 'Ingredients', '材料')) + (R.servings ? ' <small>' + E(T(R.servings + ' أشخاص', 'serves ' + R.servings, R.servings + ' 人份')) + '</small>' : '') + '</h2><ul class="hp-arex-terms">' +
        arr(R.ingredients).map(function (g) { return '<li>'+trilingual(g,md,T('مكوّن','Ingredient','材料'))+'</li>'; }).join('') + '</ul>';
      h += '<h2>' + E(T('الطريقة', 'Method', '做法')) + '</h2><ol class="hp-arex-steps">' + arr(R.steps).map(function (st, i) {
        return '<li><span class="hp-arx-stepn" dir="ltr">' + (i + 1) + '</span>' + trilingual(st, md, T('الخطوة ', 'Step ', '第 ') + (i + 1)) + '</li>';
      }).join('') + '</ol>';
      if (R.safety) h += '<div class="hp-arex-safety" role="note"><h2>' + E(T('السلامة', 'Safety', '安全提示')) + '</h2>' + trilingual(R.safety, md, T('السلامة', 'Safety', '安全提示')) + '</div>';
      h += '</section>';
    }
    if (wis && c.moral) h += '<section class="hp-arex-moral"><h2>' + ic('seal') + E(T('العبرة', 'The moral', '寓意')) + '</h2>' +
      trilingual(c.moral,md,T('العبرة','Moral','寓意'))+'</section>';
    h += art(c, wis);
    var W = arr(c.words);
    if (W.length) h += '<section class="hp-arex-card"><h2>' + E(T('المفردات', 'Glossary', '词汇表')) + '</h2><ul class="hp-arex-terms">' + W.map(function (w) {
      return '<li>'+trilingual({ar:w[0],zh:w[1]},md,T('مفردة','Term','词语'))+'</li>';
    }).join('') + '</ul></section>';
    var q = arr(c.qAr);
    if (q.length < 3) q = arr(c.q);
    if (q.length >= 3) {
      var opts = q.slice(1).map(function (o, i) { return [o, i === 0 ? 1 : 0,c.q[i+1]]; }), r = hash(id) % opts.length;
      opts = opts.slice(r).concat(opts.slice(0, r));
      h += '<section class="hp-arex-card" id="hp-arx-quiz"><h2>' + E(T('سؤال الفهم', 'Comprehension check', '理解测验')) + '</h2>'+trilingual({ar:q[0],zh:c.q[0]},md,T('سؤال','Question','问题'))+'<div class="hp-arx-opts">' + opts.map(function (o) {
        return '<button type="button" class="hp-arx-opt" data-arx-action="culture-quiz" data-arx-id="' + E(id) + '" data-arx-correct="' + o[1] + '"><span dir="rtl" lang="ar">' + E(o[0]) + '</span><span dir="ltr" lang="zh-Hans">'+E(o[2])+'</span></button>';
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
