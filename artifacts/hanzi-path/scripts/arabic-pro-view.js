/* Hanzi Path - Arabic Pro subscription sheet body (pure renderer).
   window.hpArabicProView(model) -> inner HTML for hpNativeSheet. The billing
   controller owns every handler, price, status and disabled state. */
(function () {
  'use strict';
  var n = function (v, d) { var x = Number(v); return isFinite(x) && x >= 0 ? x : d; };
  function ic(name) { return typeof window.hpArIcon === 'function' ? window.hpArIcon(name, 'hp-arp-ic') : ''; }
  window.hpArabicProView = function (model) {
    var m = model || {}, T = function (a, e, z) { return esc(tx(a, e, z)); };
    var units = n(m.units, 30), words = n(m.words, 300), fu = n(m.freeUnits, 5), fw = n(m.freeWords, 50), gr = n(m.grammar, 20);
    var rows = [
      [T('وحدات A1–C1', 'A1–C1 units', 'A1–C1 单元'), String(fu), String(units)],
      [T('كلمات أساسية', 'Core words', '核心词汇'), String(fw), String(words)],
      [T('دروس القواعد', 'Grammar lessons', '语法课'), '—', String(gr)],
      ...(n(m.talks, 0) ? [[T('الحوارات اليومية والمهنية', 'Everyday and workplace dialogues', '日常与职场对话'), String(n(m.freeTalks, 0)), String(n(m.talks, 0))],
        [T('مواضيع مفردات المهن', 'Professional vocabulary topics', '行业词汇主题'), String(n(m.freeTopics, 0)), String(n(m.topics, 0))]] : []),
      [T('الألعاب', 'Games', '游戏'), '2', '6']
    ];
    var plan = function (key) {
      var mo = key === 'monthly';
      return '<button type="button" class="hp-pro-plan" role="radio" aria-checked="false" data-ar-plan="' + key + '">' +
        '<span class="hp-pro-period">' + (mo ? T('شهري', 'Monthly', '每月') : T('سنوي', 'Yearly', '每年')) + '</span>' +
        '<bdi class="hp-pro-amount">—</bdi>' +
        '<span class="hp-pro-plan-term">' + (m.preview ? T('سعر مرجعي للعرض · ', 'Preview price · ', '预览参考价 · ') : '') +
        (mo ? T('يُحصّل كل شهر', 'Billed each month', '每月收取') : T('يُحصّل كاملًا كل سنة', 'Billed in full yearly', '每年一次性全额收取')) + '</span></button>';
    };
    return '<div class="hp-ar-paywall">' +
      '<section class="hp-arp-hero"><span class="hp-arp-glyph" lang="ar" dir="rtl" aria-hidden="true">ض</span>' +
        '<div><p class="hp-arp-kicker">' + (units > 30 ? T('المقرر الكامل A1–C1', 'The full A1–C1 course', 'A1–C1 完整课程') : T('مقرر A1 الأساسي', 'The core A1 course', 'A1 核心课程')) + '</p>' +
        '<p class="hp-arp-lead">' + T(units + ' وحدة و' + words + ' كلمة و' + gr + ' درس قواعد وست ألعاب.', units + ' units, ' + words + ' words, ' + gr + ' grammar lessons and all six games.', units + ' 个单元、' + words + ' 个词、' + gr + ' 节语法课和全部六个游戏。') + '</p></div></section>' +
      '<dl class="hp-ar-meta hp-arp-status">' +
        '<div><dt>' + T('Pro العربية', 'Arabic Pro', '阿拉伯语 Pro') + '</dt><dd id="hp-ar-status"></dd></div>' +
        '<div><dt>' + T('Pro الصينية', 'Chinese Pro', '中文 Pro') + '</dt><dd id="hp-ar-zh-status"></dd></div></dl>' +
      '<p id="hp-ar-access-source" class="hp-arp-note" role="status"></p>' +
      '<p class="hp-arp-sep">' + ic('seal') + '<span>' + T('اشتراك مستقل عن Pro الصينية. شراء المقررين يعني اشتراكين منفصلين.', 'A separate subscription from Chinese Pro. Buying both means two independent subscriptions.', '此订阅独立于中文 Pro。同时购买两者意味着两项独立订阅。') + '</span></p>' +
      '<div class="hp-pro-plans" role="radiogroup" aria-label="' + T('فترة الاشتراك', 'Billing period', '订阅周期') + '">' + plan('monthly') + plan('yearly') + '</div>' +
      '<p id="hp-ar-billing-availability" class="hp-arp-avail" role="status"></p>' +
      '<button class="btn block" id="hp-ar-buy" disabled>' + T('اشترك', 'Subscribe', '订阅') + '</button>' +
      '<table class="hp-arp-cmp"><caption>' + T('المجاني مقابل Pro', 'Free vs Pro', '免费与 Pro 对比') + '</caption>' +
        '<thead><tr><th scope="col"><span class="hp-ar-sr">' + T('الميزة', 'Feature', '内容') + '</span></th><th scope="col">' + T('مجاني', 'Free', '免费') + '</th><th scope="col" class="hp-arp-pro">Pro</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td dir="ltr">' + r[1] + '</td><td dir="ltr" class="hp-arp-pro">' + r[2] + '</td></tr>'; }).join('') +
        '<tr><th scope="row">' + T('الحروف والحركات · عينات الثقافة · حفظ التقدم', 'Alphabet and vowel marks · culture samples · progress saving', '字母与元音符号 · 文化样章 · 进度保存') + '</th><td>' + ic('check') + '<span class="hp-ar-sr">' + T('مشمول', 'Included', '包含') + '</span></td><td class="hp-arp-pro">' + ic('check') + '<span class="hp-ar-sr">' + T('مشمول', 'Included', '包含') + '</span></td></tr>' +
      '</tbody></table>' +
      '<p class="hp-arp-note">' + T('المقرران الكاملان A2 وB1 قيد التطوير والمراجعة ولا يشملهما هذا العرض. الدروس النموذجية المرفقة ليست مستويين كاملين؛ لا تشترك لميزات غير معتمدة.', 'Full A2 and B1 courses are still in development and review and are not included in this offer. Supplied sample lessons are not complete levels; do not subscribe for unapproved features.', '完整 A2 和 B1 课程仍在开发和审校中，不属于本订阅内容。附带示例课不代表完整级别；请勿为尚未批准的功能订阅。') + '</p>' +
      '<p class="hp-arp-legal">' + T('تُحصّل الدفعة من حساب Apple. تتجدد الخطة تلقائيًا ما لم تُلغَ قبل نهاية الفترة بـ24 ساعة على الأقل. يتم تحصيل كامل المبلغ السنوي دفعة واحدة للخطة السنوية. للإدارة أو الإلغاء: إعدادات الآيفون ← اسمك ← الاشتراكات.', 'Payment is charged to your Apple account. Renews automatically unless cancelled at least 24 hours before the period ends. The yearly plan charges the full annual total at once. Manage or cancel in iPhone Settings → your name → Subscriptions.', '费用将从 Apple 账户扣除，除非至少在当前周期结束前 24 小时取消，否则自动续订。年付方案一次性收取全年总额。可在 iPhone 设置 → 你的姓名 → 订阅中管理或取消。') + '</p>' +
      '<div class="hp-arp-ops">' +
        '<button class="btn ghost" id="hp-ar-restore" data-ar-billing-operation>' + T('استعادة مشتريات المقررين', 'Restore both courses’ purchases', '恢复两门课程的购买') + '</button>' +
        '<button class="btn ghost" id="hp-ar-refresh" data-ar-billing-operation>' + T('تحديث المتجر', 'Refresh store', '刷新商店') + '</button>' +
        '<button class="btn ghost" id="hp-ar-manage">' + T('إدارة اشتراكات Apple', 'Manage Apple subscriptions', '管理 Apple 订阅') + '</button></div>' +
      '<div class="row hp-arp-links"><button class="link" id="hp-ar-policy">' + T('سياسة الخصوصية', 'Privacy policy', '隐私政策') + '</button><button class="link" id="hp-ar-terms">' + T('شروط الاستخدام', 'Terms of use', '使用条款') + '</button></div>' +
    '</div>';
  };
})();
