/* Phase-1 Arabic course foundation views. Pure markup; parent owns routing,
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
    return '<header class="hp-course-head"><p class="hp-course-eyebrow">' + T('المرحلة الأولى · أساس المقرر', 'Phase 1 · Course foundation', '第一阶段 · 课程基础') + '</p>' +
      '<h1 class="hp-course-title">' + title + '</h1>' + (sub ? '<p class="sub hp-course-sub">' + sub + '</p>' : '') + '</header>';
  }
  function banner() {
    return '<section class="hp-course-hero" aria-labelledby="hp-course-ar-head">' +
      '<h2 id="hp-course-ar-head" class="hp-ar-learning hp-course-arabic" lang="ar" dir="rtl">' + HEAD + '</h2>' +
      '<p class="hp-course-hero-gloss">' + T('العربية الفصحى المعاصرة للناطقين بالصينية', 'Modern Standard Arabic for Chinese speakers', '面向中文母语者的现代标准阿拉伯语') + '</p></section>';
  }
  function notice(extra) {
    return '<div class="hp-course-notice" role="note"><span class="hp-course-notice-mark" aria-hidden="true"></span><div>' +
      '<p class="hp-course-notice-title">' + T('وحدات تعلّم العربية غير مثبّتة بعد', 'Arabic learning modules are not installed yet', '阿拉伯语学习模块尚未安装') + '</p>' +
      '<p class="hp-course-notice-body">' + T('هذا أساس المرحلة الأولى فقط: لا توجد دروس أو اختبارات عربية في هذا الإصدار. ', 'This is the Phase-1 foundation only: no Arabic lessons or quizzes ship in this build. ', '这是第一阶段基础版本：此版本不包含阿拉伯语课程或测验。') + (extra || '') + '</p></div></div>';
  }
  function stats(p) {
    var items = [
      [p.xp, T('نقاط الخبرة', 'XP', '经验')],
      [p.streak, T('أيام متتالية', 'Day streak', '连续天数')],
      [p.units, T('وحدات مكتملة', 'Units done', '完成单元')],
      [p.letters, T('حروف', 'Letters', '字母')]
    ];
    return '<dl class="hp-course-stats" aria-label="' + T('تقدّمك المحفوظ', 'Your saved progress', '已保存的进度') + '">' + items.map(function (i) {
      return '<div class="hp-course-stat"><dt>' + i[1] + '</dt><dd>' + i[0] + '</dd></div>';
    }).join('') + '</dl>';
  }
  function list(rows) {
    return '<ul class="hp-course-list" role="list">' + rows.map(function (r) {
      return '<li><button type="button" class="hp-course-row" data-hp-action="' + r[0] + '"><span class="hp-course-row-text"><span class="hp-course-row-title">' + r[1] + '</span>' + (r[2] ? '<span class="hp-course-row-sub">' + r[2] + '</span>' : '') + '</span><span class="hp-course-chev" aria-hidden="true"></span></button></li>';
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
    home: function (p) {
      return head(T('مقرر العربية', 'Arabic course', '阿拉伯语课程'), T('تجربة صادقة: الأساس جاهز، والمحتوى لاحقًا.', 'Honest preview: the foundation is ready, content comes later.', '如实说明：基础已就绪，内容稍后推出。')) +
        banner() + stats(p) + notice(T('يمكنك متابعة الصينية في أي وقت.', 'You can keep studying Chinese at any time.', '你可以随时继续学习中文。')) +
        '<div class="hp-course-actions">' + btn('course-settings', T('التبديل إلى الصينية', 'Switch to Chinese', '切换到中文课程'), true) + btn('help', T('ما الذي تتضمنه المرحلة الأولى؟', 'What is in Phase 1?', '第一阶段包含什么？')) + '</div>';
    },
    review: function (p) {
      return head(T('المراجعة', 'Review', '复习')) +
        '<div class="hp-course-empty"><p class="hp-course-big" aria-hidden="true">' + p.srs + '</p><p>' + T('بطاقات عربية مستحقة للمراجعة', 'Arabic cards due for review', '待复习的阿拉伯语卡片') + '</p></div>' +
        notice(T('ستظهر بطاقات المراجعة عند تثبيت الوحدات.', 'Review cards will appear once modules are installed.', '安装模块后将显示复习卡片。')) +
        '<div class="hp-course-actions">' + btn('home', T('العودة إلى الرئيسية', 'Back to home', '返回首页'), true) + '</div>';
    },
    certificates: function (p) {
      return head(T('الشهادات', 'Certificates', '证书')) +
        '<div class="hp-course-empty"><span class="hp-course-seal" aria-hidden="true"></span><p>' + (p.certificates ? T('شهادات محفوظة: ', 'Saved certificates: ', '已保存证书：') + p.certificates : T('لا توجد شهادات عربية بعد.', 'No Arabic certificates yet.', '暂无阿拉伯语证书。')) + '</p></div>' +
        notice(T('لا تُمنح شهادات قبل توفر دروس فعلية.', 'Certificates are not awarded until real lessons exist.', '在正式课程推出前不会颁发证书。')) +
        '<div class="hp-course-actions">' + btn('home', T('العودة إلى الرئيسية', 'Back to home', '返回首页'), true) + '</div>';
    },
    me: function (p) {
      return head(T('حسابي', 'Me', '我的')) + stats(p) + list([
        ['profile', T('الملف الشخصي', 'Profile', '个人资料'), ''],
        ['account', T('الحساب', 'Account', '账户'), T('ضيف أو Apple', 'Guest or Apple', '访客或 Apple')],
        ['course-settings', T('إعدادات المقرر واللغة', 'Course and language settings', '课程与语言设置'), ''],
        ['certificates', T('الشهادات', 'Certificates', '证书'), ''],
        ['notifications', T('الإشعارات', 'Notifications', '通知'), ''],
        ['pro', 'Pro', T('خطط الاشتراك', 'Subscription plans', '订阅方案')],
        ['help', T('المساعدة', 'Help', '帮助'), '']
      ]);
    },
    settings: function () {
      return head(T('الإعدادات', 'Settings', '设置')) +
        seg(T('المقرر النشط', 'Active course', '当前课程'), 'data-hp-course', S.course, [['zh', T('تعلّم الصينية', 'Learn Chinese', '学中文')], ['ar', T('تعلّم العربية', 'Learn Arabic', '学阿拉伯语')]]) +
        seg(T('لغة الواجهة', 'Interface language', '界面语言'), 'data-hp-lang', S.lang, [['ar', 'العربية', 'ar'], ['en', 'English', 'en'], ['zh', '简体中文', 'zh-Hans']]) +
        list([
          ['theme', T('المظهر', 'Appearance', '外观'), S.theme === 'light' ? T('فاتح', 'Light', '浅色') : T('داكن', 'Dark', '深色')],
          ['sound', T('الصوت', 'Sound', '声音'), S.sound === false || S.sound === 'off' ? T('متوقف', 'Off', '关闭') : T('يعمل', 'On', '开启')],
          ['privacy', T('الخصوصية', 'Privacy', '隐私'), ''],
          ['terms', T('شروط الاستخدام', 'Terms of use', '使用条款'), '']
        ]);
    },
    help: function () {
      return head(T('المساعدة', 'Help', '帮助')) + banner() +
        '<div class="card hp-course-card"><h2>' + T('ما المتوفر الآن', 'Available now', '现已提供') + '</h2><ul class="hp-course-bullets">' +
        '<li>' + T('اختيار مقرر العربية وحفظ تقدّمه بشكل منفصل.', 'Choosing the Arabic course with separately saved progress.', '选择阿拉伯语课程，进度单独保存。') + '</li>' +
        '<li>' + T('واجهة بثلاث لغات وخط عربي مشكول.', 'Three-language interface and vowelled Arabic type.', '三语界面与带元音符号的阿拉伯文字体。') + '</li>' +
        '<li>' + T('دراستك للصينية لم تتغير.', 'Your Chinese study is unchanged.', '你的中文学习不受影响。') + '</li></ul></div>' +
        notice('') + list([['support', T('التواصل مع الدعم', 'Contact support', '联系支持'), ''], ['privacy', T('الخصوصية', 'Privacy', '隐私'), ''], ['terms', T('شروط الاستخدام', 'Terms of use', '使用条款'), '']]);
    },
    notifications: function () {
      return head(T('الإشعارات', 'Notifications', '通知')) +
        '<div class="hp-course-empty"><span class="hp-course-bell" aria-hidden="true"></span><p>' + T('لا توجد إشعارات لمقرر العربية.', 'No Arabic course notifications.', '暂无阿拉伯语课程通知。') + '</p><p class="sub">' + T('لن نرسل تذكيرات بدروس غير متوفرة.', 'We will not remind you about lessons that do not exist yet.', '我们不会提醒尚未推出的课程。') + '</p></div>' +
        '<div class="hp-course-actions">' + btn('home', T('العودة إلى الرئيسية', 'Back to home', '返回首页'), true) + '</div>';
    },
    account: function () {
      return head(T('الحساب', 'Account', '账户'), T('اختياري. يُحفظ التقدّم دون اتصال على هذا الجهاز.', 'Optional. Offline progress is saved on this device.', '可选。离线进度保存在此设备上。')) +
        '<div class="hp-course-actions hp-course-auth">' +
        '<button type="button" class="btn hp-course-btn hp-course-apple" data-hp-action="account">' + T('المتابعة باستخدام Apple', 'Continue with Apple', '通过 Apple 继续') + '</button>' +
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
