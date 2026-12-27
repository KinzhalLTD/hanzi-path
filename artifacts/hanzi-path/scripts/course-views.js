/* Shared Arabic course account/settings views. Pure markup; parent owns routing,
   persistence and click binding (data-hp-action / data-hp-course / data-hp-lang). */
(function (g) {
  'use strict';
  var T = function (a, e, z) { return esc(tx(a, e, z)); };
  var HEAD = 'الْعَرَبِيَّةُ الْفُصْحَى';
  function prog() {
    var p = {};
    p = hpActiveCourseProgress();
    var n = function (v) { v = Number(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; };
    var values = function(v){return v&&typeof v==='object'?Object.values(v):[];};
    var completed = function (v) { return values(v).filter(function (entry) { return entry===true || (entry && entry.done===true); }).length; };
    return { xp:n(p.xp),streak:n(p.streak),units:completed(p.units),srs:values(p.srs).length,
      letters:completed(p.letters),certificates:values(p.certificates).length };
  }
  function btn(action, label, primary) {
    return '<button type="button" class="btn hp-course-btn' + (primary ? ' hp-course-btn-primary' : '') + '" data-hp-action="' + action + '">' + label + '</button>';
  }
  function head(title, sub) {
    return '<header class="hp-course-head"><p class="hp-course-eyebrow">' + T('مساحة التعلّم', 'Learning space', '学习空间') + '</p>' +
      '<h1 class="hp-course-title">' + title + '</h1>' + (sub ? '<p class="sub hp-course-sub">' + sub + '</p>' : '') + '</header>';
  }
  function banner() {
    return '<section class="hp-course-hero" aria-labelledby="hp-course-ar-head">' +
      '<h2 id="hp-course-ar-head" class="hp-ar-learning hp-course-arabic" lang="ar" dir="rtl">' + HEAD + '</h2>' +
      '<p class="hp-course-hero-gloss">' + T('العربية الفصحى المعاصرة للناطقين بالصينية', 'Modern Standard Arabic for Chinese speakers', '面向中文母语者的现代标准阿拉伯语') + '</p></section>';
  }
  function notice(extra) {
    return '<div class="hp-course-notice" role="note"><span class="hp-course-notice-mark" aria-hidden="true"></span><div>' +
      '<p class="hp-course-notice-title">' + T('مراجعة لغوية مطلوبة قبل النشر', 'Language review required before release', '发布前需要母语审校') + '</p>' +
      '<p class="hp-course-notice-body">' + T('يتضمن المقرر الحروف ووحدات المستويات من A1 إلى C1 مع القواعد والحوارات ومفردات المهن. يلزم اعتماد مراجعَين للعربية والصينية قبل النشر. ', 'The course includes the alphabet and units from A1 to C1 with grammar, dialogues and professional vocabulary. Arabic and Chinese reviewers must approve the content before release. ', '课程包含字母、A1 至 C1 各级单元、语法、对话和行业词汇；发布前仍需阿拉伯语与中文母语审校。') + (extra || '') + '</p></div></div>';
  }
  function stats(p) {
    var items = [
      [p.xp, T('نقاط الخبرة', 'XP', '经验')],
      [p.streak, T('أيام التعلّم', 'Learning days', '学习天数')],
      [p.units, T('وحدات مكتملة', 'Units done', '完成单元')],
      [p.letters, T('حروف', 'Letters', '字母')]
    ];
    return '<dl class="hp-course-stats" aria-label="' + T('تقدّمك المحفوظ', 'Your saved progress', '已保存的进度') + '">' + items.map(function (i) {
      return '<div class="hp-course-stat"><dt>' + i[1] + '</dt><dd>' + i[0] + '</dd></div>';
    }).join('') + '</dl>';
  }
  function list(rows) {
    return '<ul class="hp-course-list" role="list">' + rows.map(function (r) {
      var icon = r[3] && typeof g.hpLcIcon === 'function' ? '<span class="hp-course-row-ic">' + g.hpLcIcon(r[3]) + '</span>' : '';
      return '<li><button type="button" class="hp-course-row" data-hp-action="' + r[0] + '">' + icon + '<span class="hp-course-row-text"><span class="hp-course-row-title">' + r[1] + '</span>' + (r[2] ? '<span class="hp-course-row-sub">' + r[2] + '</span>' : '') + '</span><span class="hp-course-chev" aria-hidden="true"></span></button></li>';
    }).join('') + '</ul>';
  }
  function seg(label, attr, cur, opts) {
    return '<fieldset class="hp-course-seg"><legend>' + label + '</legend><div class="hp-course-seg-row">' + opts.map(function (o) {
      return '<button type="button" ' + attr + '="' + o[0] + '" aria-pressed="' + (cur === o[0]) + '"' + (o[2] ? ' lang="' + o[2] + '"' : '') + '>' + o[1] + '</button>';
    }).join('') + '</div></fieldset>';
  }
  function wrap(kind, inner) {
    var dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    return '<div class="hp-course-page hp-course-' + kind + '" dir="' + dir + '" data-hp-course-view="' + kind + '">' + inner + '</div>';
  }

  var views = {
    choose: function () {
      return head(T('ماذا تريد أن تتعلّم؟', 'What would you like to learn?', '你想学什么？'),
        T('حساب واحد، وتقدّم مستقل لكل مقرر.', 'One account, separate progress for each course.', '同一账户，两门课程分别保存进度。')) +
        seg(T('اختر المقرر', 'Choose a course', '选择课程'), 'data-hp-course', '', [
          ['ar', T('العربية · الفصحى المعاصرة', 'Arabic · Modern Standard Arabic', 'العربية · 学阿拉伯语（标准语）')],
          ['zh', T('الصينية', 'Chinese', '学中文（面向阿拉伯语和英语用户）')]
        ]);
    },
    home: function (p) {
      return head(T('مقرر العربية', 'Arabic course', '阿拉伯语课程'), T('حروف ومفردات وقواعد', 'Letters, vocabulary and grammar', '字母、词汇与语法')) +
        banner() + stats(p) + notice(T('يمكنك متابعة الصينية في أي وقت.', 'You can keep studying Chinese at any time.', '你可以随时继续学习中文。')) +
        '<div class="hp-course-actions">' + btn('course-settings', T('التبديل إلى الصينية', 'Switch to Chinese', '切换到中文课程'), true) + btn('help', T('مساعدة المقرر', 'Course help', '课程帮助')) + '</div>';
    },
    review: function (p) {
      return head(T('المراجعة', 'Review', '复习')) +
        '<div class="hp-course-empty"><p class="hp-course-big" aria-hidden="true">' + p.srs + '</p><p>' + T('بطاقات عربية مستحقة للمراجعة', 'Arabic cards due for review', '待复习的阿拉伯语卡片') + '</p></div>' +
        notice(T('تُحدَّث مواعيد المراجعة بعد إكمال التمارين.', 'Review dates update when practice is completed.', '完成练习后会更新复习时间。')) +
        '<div class="hp-course-actions">' + btn('home', T('العودة إلى الرئيسية', 'Back to home', '返回首页'), true) + '</div>';
    },
    certificates: function (p) {
      return head(T('الشهادات', 'Certificates', '证书')) +
        '<div class="hp-course-empty"><span class="hp-course-seal" aria-hidden="true"></span><p>' + (p.certificates ? T('شهادات محفوظة: ', 'Saved certificates: ', '已保存证书：') + p.certificates : T('لا توجد شهادات عربية بعد.', 'No Arabic certificates yet.', '暂无阿拉伯语证书。')) + '</p></div>' +
        notice(T('لا تمنح هذه المرحلة شهادة كفاءة لغوية.', 'This core phase does not award a language proficiency certificate.', '此核心阶段不颁发语言能力证书。')) +
        '<div class="hp-course-actions">' + btn('home', T('العودة إلى الرئيسية', 'Back to home', '返回首页'), true) + '</div>';
    },
    me: function (p) {
      var cell = function (v, l) { return '<div class="hp-course-stat"><dt>' + l + '</dt><dd>' + v + '</dd></div>'; };
      var grp = function (t, rows) { return '<section class="hp-arc-me-grp"><h2 class="hp-arc-me-h">' + t + '</h2>' + list(rows) + '</section>'; };
      return '<div class="hp-arc-me">' + head(T('حسابي', 'Me', '我的')) +
        '<dl class="hp-course-stats hp-arc-me-stats" aria-label="' + T('تقدّمك المحفوظ', 'Your saved progress', '已保存的进度') + '">' +
        cell(p.xp, T('نقاط الخبرة', 'XP', '经验')) + cell(p.streak, T('أيام التعلّم', 'Learning days', '学习天数')) +
        cell(p.units, T('وحدات مكتملة', 'Units done', '完成单元')) + cell(p.letters, T('حروف', 'Letters', '字母')) +
        cell(p.srs, T('بطاقات المراجعة', 'Review cards', '复习卡片')) + cell(p.certificates, T('شهادات', 'Certificates', '证书')) + '</dl>' +
        grp(T('التعلّم', 'Learning', '学习'), [
          ['certificates', T('الشهادات', 'Certificates', '证书'), p.certificates ? T('محفوظة: ', 'Saved: ', '已保存：') + p.certificates : '', 'award'],
          ['course-settings', T('إعدادات المقرر واللغة', 'Course and language settings', '课程与语言设置'), '', 'settings'],
          ['notifications', T('الإشعارات', 'Notifications', '通知'), '', 'bell']
        ]) +
        grp(T('الحساب', 'Account', '账户'), [
          ['profile', T('الملف الشخصي', 'Profile', '个人资料'), '', 'user'],
          ['account', T('الحساب', 'Account', '账户'), T('ضيف أو Apple أو Google', 'Guest, Apple or Google', '访客、Apple 或 Google'), 'apple'],
          ['pro', 'Pro', T('خطط الاشتراك', 'Subscription plans', '订阅方案'), 'star']
        ]) +
        grp(T('الدعم والقانونية', 'Support & legal', '支持与法律'), [
          ['help', T('المساعدة', 'Help', '帮助'), T('ما المتوفر في المقرر', 'What the course includes', '课程包含的内容'), 'help'],
          ['device', T('فحص الجهاز', 'Device check', '设备检查'), T('الأصوات والتخزين والنص', 'Voices, storage and text', '语音、存储与文字'), 'device'],
          ['legal', T('القانونية والدعم', 'Legal & support', '法律与支持'), T('الخصوصية والشروط والتواصل', 'Privacy, terms and contact', '隐私、条款与联系'), 'scale']
        ]) + '</div>';
    },
    settings: function () {
      return head(T('الإعدادات', 'Settings', '设置')) +
        seg(T('المقرر النشط', 'Active course', '当前课程'), 'data-hp-course', S.course, [['zh', T('تعلّم الصينية', 'Learn Chinese', '学中文')], ['ar', T('تعلّم العربية', 'Learn Arabic', '学阿拉伯语')]]) +
        seg(T('لغة الواجهة', 'Interface language', '界面语言'), 'data-hp-lang', S.lang, [['ar', 'العربية', 'ar'], ['en', 'English', 'en'], ['zh', '简体中文', 'zh-Hans']]) +
        list([
          ['theme', T('المظهر', 'Appearance', '外观'), S.theme === 'light' ? T('فاتح', 'Light', '浅色') : T('داكن', 'Dark', '深色'), 'theme'],
          ['sound', T('الصوت', 'Sound', '声音'), S.sound === false || S.sound === 'off' ? T('متوقف', 'Off', '关闭') : T('يعمل', 'On', '开启'), 'speaker'],
          ['music', T('الموسيقى والأجواء', 'Music and ambience', '音乐与环境音'), typeof musVol === 'function' && musVol() > 0 ? T('تعمل', 'On', '开启') : T('متوقفة', 'Off', '关闭'), 'music'],
          ['privacy', T('الخصوصية', 'Privacy', '隐私'), '', 'shield'],
          ['terms', T('شروط الاستخدام', 'Terms of use', '使用条款'), '', 'scale'],
          ['legal', T('القانونية والدعم', 'Legal & support', '法律与支持'), '', 'document']
        ]);
    },
    help: function () {
      return head(T('المساعدة', 'Help', '帮助')) + banner() +
        '<div class="card hp-course-card"><h2>' + T('ما المتوفر الآن', 'Available now', '现已提供') + '</h2><ul class="hp-course-bullets">' +
        '<li>' + T('28 حرفًا مع تتبّع، وأكثر من 5000 كلمة مشكولة من A1 إلى C1، وقواعد كل مستوى، وحوارات يومية ومهنية، ومفردات 27 مجالًا مهنيًا.', '28 traceable letters, more than 5,000 vowelled words from A1 to C1, grammar for every level, everyday and workplace dialogues, and vocabulary for 27 professional fields.', '28 个可描写字母、A1 至 C1 共 5000 多个带元音词汇、各级语法、日常与职场对话，以及 27 个行业的专业词汇。') + '</li>' +
        '<li>' + T('الحروف وأول خمس وحدات مجانية، وكذلك أول حوار في كل مستوى وأول موضوع في كل مجال مهني. تُعرض حالة الوصول الموثّق وخطة العربية المستقلة في الاشتراكات، مع الحفاظ على وصول المشتركين الحاليين.', 'Alphabet and first five units are free, as are the first dialogue of each level and the first topic of each professional field. Subscriptions shows verified access and the separate Arabic plan while preserving existing subscriber access.', '字母和前五单元免费，每个级别的第一段对话和每个行业的第一个主题也免费。订阅页面显示已验证的访问权限和独立阿拉伯语方案，并保留现有订阅用户的访问权限。') + '</li>' +
        '<li>' + T('يتطلب الصوت صوتًا عربيًا مثبتًا على الجهاز. لا تُسجَّل أصوات أو صور للكتابة.', 'Audio needs an installed Arabic device voice. No voice or handwriting images are recorded.', '发音需要设备已安装阿拉伯语语音；不录音，也不保存手写图像。') + '</li>' +
        '<li>' + T('واجهة بثلاث لغات وخط عربي مشكول.', 'Three-language interface and vowelled Arabic type.', '三语界面与带元音符号的阿拉伯文字体。') + '</li>' +
        '<li>' + T('دراستك للصينية لم تتغير.', 'Your Chinese study is unchanged.', '你的中文学习不受影响。') + '</li></ul></div>' +
        notice('') + list([['support', T('التواصل مع الدعم', 'Contact support', '联系支持'), 'WhatsApp · it@kinbss.org', 'chat'], ['device', T('فحص الجهاز', 'Device check', '设备检查'), '', 'device'], ['privacy', T('الخصوصية', 'Privacy', '隐私'), '', 'shield'], ['terms', T('شروط الاستخدام', 'Terms of use', '使用条款'), '', 'scale'], ['legal', T('القانونية والدعم', 'Legal & support', '法律与支持'), '', 'document']]);
    },
    notifications: function () {
      return head(T('الإشعارات', 'Notifications', '通知')) +
        '<div class="hp-course-empty"><span class="hp-course-bell" aria-hidden="true"></span><p>' + T('لا توجد إشعارات لمقرر العربية.', 'No Arabic course notifications.', '暂无阿拉伯语课程通知。') + '</p><p class="sub">' + T('لم تُجدول تذكيرات للعربية ولم تُطلب أذونات جديدة.', 'No Arabic reminders are scheduled and no new permissions were requested.', '尚未安排阿拉伯语提醒，也没有请求新权限。') + '</p></div>' +
        '<div class="hp-course-actions">' + btn('home', T('العودة إلى الرئيسية', 'Back to home', '返回首页'), true) + '</div>';
    },
    account: function () {
      return head(T('الحساب', 'Account', '账户'), T('اختياري. يُحفظ التقدّم دون اتصال على هذا الجهاز.', 'Optional. Offline progress is saved on this device.', '可选。离线进度保存在此设备上。')) +
        '<div class="hp-course-actions hp-course-auth">' +
        '<button type="button" class="btn hp-course-btn hp-course-apple" data-hp-action="account">' + T('تسجيل الدخول باستخدام Apple أو Google', 'Sign in with Apple or Google', '通过 Apple 或 Google 登录') + '</button>' +
        btn('home', T('المتابعة كضيف', 'Continue as guest', '以访客身份继续')) + '</div>' +
        '<p class="hp-course-legal">' + T('بالمتابعة فإنك توافق على ', 'By continuing you agree to the ', '继续即表示你同意') +
        '<button type="button" class="hp-course-link" data-hp-action="terms">' + T('شروط الاستخدام', 'Terms of use', '使用条款') + '</button> · ' +
        '<button type="button" class="hp-course-link" data-hp-action="privacy">' + T('سياسة الخصوصية', 'Privacy policy', '隐私政策') + '</button></p>';
    }
  };

  g.hpArabicCourseMarkup = function (kind) {
    var k = views[kind] ? kind : 'home';
    return wrap(k, views[k](prog()));
  };
})(typeof window !== 'undefined' ? window : globalThis);
