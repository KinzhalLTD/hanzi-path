// Single source for Hanzi Path's in-app legal text and the public website copy.
// The app shows the full text offline; the website files under
// store/legal-host/hanzipath/ are generated from this module, byte-for-byte.
const urls = {
  apps: 'https://kinzhal.space/apps/',
  website: 'https://kinzhal.space/hanzi-path/',
  privacy: 'https://kinzhal.space/hanzi-path/privacy/',
  terms: 'https://kinzhal.space/hanzi-path/terms/',
  support: 'https://kinzhal.space/hanzi-path/support/',
  whatsapp: 'https://wa.me/966547245934',
  marketing: 'https://kinzhal.space/hanzi-path/',
  email: 'mailto:it@kinbss.org',
  eula: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
};

const meta = {
  publisher: 'Kinzhal LTD Co.',
  country: { en: 'Kingdom of Saudi Arabia', ar: 'المملكة العربية السعودية', zh: '沙特阿拉伯王国' },
  email: 'it@kinbss.org',
  effective: '2026-12-04',
  effectiveLabel: { en: '4 December 2026', ar: '4 ديسمبر 2026', zh: '2026 年 12 月 4 日' },
  name: { en: 'Hanzi Path', ar: 'مسار هانزي', zh: '汉字之路' },
};

const mail = '<a href="mailto:it@kinbss.org">it@kinbss.org</a>';
const site = '<a href="https://kinzhal.space/hanzi-path/">kinzhal.space/hanzi-path</a>';
const eula = label => `<a href="${urls.eula}">${label}</a>`;
const section = (h, p) => `<h2>${h}</h2><p>${p}</p>`;
const head = (title, lang) => `<h1>${title}</h1><p><b>${meta.name[lang]} · ${meta.publisher}</b><br>${
  { en: 'Effective', ar: 'تاريخ السريان', zh: '生效日期' }[lang]}: ${meta.effectiveLabel[lang]}</p>`;

const copy = {
  privacy: {
    en: head('Privacy Policy', 'en') + [
      section('Who we are', `Hanzi Path is published by ${meta.publisher}, ${meta.country.en}. It contains two self-study courses: Mandarin Chinese and Modern Standard Arabic. Contact us at ${mail}; website ${site}.`),
      section('What stays on your device', 'Offline study does not require an account. Progress for both courses, settings, saved words, rewards and certificate records stay on your device unless you explicitly back them up or share a team summary. A name you type on a certificate is used only to draw the image you choose to save or share. Local reminders and the daily-word widget are optional and do not upload a push token or your widget data.'),
      section('What the app does not do', 'The app does not record your microphone or use your camera, location, contacts or photos library. It does not run generative features, collect marketing analytics, sell personal data or track you across other companies’ apps and websites. Advertising is not active in this version; if optional rewarded ads are enabled later, this policy will be updated before they appear and watching an ad will never be required.'),
      section('Listening and word highlighting', 'Arabic and Mandarin audio is spoken by the voices installed on your device. The text being read is handled by your device’s speech engine; the app does not record or upload audio. Word highlighting uses timing events from that voice on the device.'),
      section('Optional accounts on iOS', 'If you sign in with Apple or Google, your chosen provider and Google Firebase Authentication process your sign-in. Your account record may include a provider identifier, a Firebase user ID, an email address (including an Apple relay address if you choose Hide My Email) and a profile name when available. We use this information to identify and manage your account. Authentication data is separate from your study progress. Your iOS session is stored in Keychain. Signing in is not required to study and does not enable cloud sync.'),
      section('Optional cloud backup, teams and purchases', 'If you choose Cloud backup, Google Firebase stores your study progress and preferences under your account; backup and restore are manual, not automatic. Joining an organisation authorizes its administrator to view the progress summary you submit (XP, streak, level, word and certificate counts), not individual answers. Apple and RevenueCat process subscription purchases and restores for the Chinese and Arabic courses, purchase history and an app user identifier, linked to your Firebase ID if signed in. They provide access verification, not advertising tracking.'),
      section('Retention and international processing', 'We retain an uploaded backup until it is replaced or deleted with your app account; leaving a team removes its membership summary. A minimal deletion flag tied to the old account identifier is retained solely to stop delayed requests from recreating erased cloud data. If your account or organisation seat is shared with another Kinzhal app, deleting it can also affect access there. Apple, Google and RevenueCat may process data outside Saudi Arabia under their applicable safeguards and privacy terms, and a legal or financial obligation may require them to retain transaction records.'),
      section('Sharing and contact', 'If you share a certificate, you choose the recipient or app. If you open WhatsApp or email us, that service processes the interaction under its own terms. We use information you send us only to answer and manage your request, and keep it only as long as needed for that purpose or to meet legal obligations.'),
      section('Children', 'Hanzi Path is a general-audience education app. Accounts are optional, and we do not knowingly collect personal information from children beyond what an optional sign-in requires. A parent or guardian can contact us to request deletion.'),
      section('Your choices and rights', `On iOS, use Me → Account → Delete account to permanently delete your Hanzi Path account after confirming your identity. Data uploaded through cloud or team features is removed before account deletion completes; if cleanup fails, the account is not reported deleted. This does not delete your Apple or Google account or cancel an Apple subscription. Use Me → Delete local data separately to remove local study progress, preferences, recovery backup, reminders and widget study data; it does not delete a cloud backup. Manage subscriptions in iPhone Settings → your name → Subscriptions. Neither action removes copies you have shared or messages you have sent. You may request access, correction or deletion of your personal data under the Saudi Personal Data Protection Law and other applicable law by contacting ${mail}.`),
      section('Changes to this policy', `We will show updated text in the app and at ${site} with a new effective date before material changes take effect.`),
    ].join('\n'),
    ar: head('سياسة الخصوصية', 'ar') + [
      section('من نحن', `تنشر ${meta.publisher} تطبيق «مسار هانزي» من ${meta.country.ar}. يضم التطبيق مقررين للتعلّم الذاتي: الصينية المندرينية والعربية الفصحى. للتواصل: ${mail}، والموقع: ${site}.`),
      section('ما يبقى على جهازك', 'لا تتطلب الدراسة دون اتصال حسابًا. يبقى تقدّمك في المقررين والإعدادات والكلمات المحفوظة والمكافآت وسجلات الشهادات على جهازك ما لم تختر النسخ الاحتياطي أو مشاركة ملخص مع فريق. يُستخدم الاسم الذي تكتبه على الشهادة فقط لرسم الصورة التي تختار حفظها أو مشاركتها. التذكيرات المحلية وأداة الكلمة اليومية اختياريتان ولا ترفعان رمز إشعارات أو بيانات الأداة.'),
      section('ما لا يفعله التطبيق', 'لا يسجّل التطبيق صوتك عبر الميكروفون ولا يستخدم الكاميرا أو الموقع أو جهات الاتصال أو مكتبة الصور. لا يشغّل ميزات توليدية ولا يجمع تحليلات تسويقية ولا يبيع البيانات الشخصية ولا يتتبعك عبر تطبيقات الشركات الأخرى ومواقعها. الإعلانات غير مفعّلة في هذا الإصدار؛ وإذا فُعّلت لاحقًا إعلانات اختيارية بمكافأة فستُحدَّث هذه السياسة قبل ظهورها، ولن تكون مشاهدة الإعلان إلزامية أبدًا.'),
      section('الاستماع وتظليل الكلمات', 'تُنطق النصوص العربية والمندرينية بالأصوات المثبّتة على جهازك. يعالج محرك النطق في الجهاز النص المقروء، ولا يسجّل التطبيق أي صوت ولا يرفعه. يعتمد تظليل الكلمات على إشارات التوقيت التي يرسلها صوت الجهاز نفسه.'),
      section('الحسابات الاختيارية على iOS', 'إذا سجّلت الدخول باستخدام Apple أو Google، يعالج موفّر تسجيل الدخول الذي اخترته وخدمة مصادقة Firebase من Google عملية تسجيل الدخول. قد يتضمن سجل حسابك معرّفًا لدى الموفّر ومعرّف مستخدم Firebase وعنوان بريد إلكتروني (بما فيه عنوان ترحيل من Apple إذا اخترت «إخفاء بريدي الإلكتروني») واسم الملف الشخصي عند توفره. نستخدم هذه المعلومات للتعرّف على حسابك وإدارته. تبقى بيانات المصادقة منفصلة عن تقدمك الدراسي، وتُحفظ جلسة iOS في سلسلة المفاتيح. لا يلزم تسجيل الدخول للدراسة، ولا يفعّل المزامنة السحابية.'),
      section('النسخ السحابي والفرق والمشتريات الاختيارية', 'عند اختيار النسخ السحابي، يخزّن Google Firebase تقدمك وإعداداتك تحت حسابك؛ النسخ والاستعادة يدويان وليسا تلقائيين. الانضمام إلى جهة يتيح لمسؤولها الاطلاع على الملخص الذي ترسله: الخبرة والسلسلة والمستوى وعدد الكلمات والشهادات، وليس إجاباتك الفردية. تعالج Apple وRevenueCat مشتريات اشتراكي الصينية والعربية واستعادتها وسجل الشراء ومعرّف مستخدم للتطبيق مرتبطًا بمعرّف Firebase عند تسجيل الدخول، للتحقق من الوصول وليس للتتبع الإعلاني.'),
      section('مدة الاحتفاظ والمعالجة الدولية', 'نحتفظ بالنسخة المرفوعة حتى استبدالها أو حذفها مع حساب التطبيق، وتزيل مغادرة الفريق ملخص عضويته. يُحتفظ بعلامة حذف دنيا مرتبطة بمعرّف الحساب القديم فقط لمنع الطلبات المتأخرة من إعادة إنشاء البيانات المحذوفة. إذا كان حسابك أو مقعد جهتك مشتركًا مع تطبيق آخر من Kinzhal، فقد يؤثر حذفه في الوصول هناك أيضًا. قد تعالج Apple وGoogle وRevenueCat البيانات خارج السعودية وفق ضماناتها وشروط خصوصيتها، وقد تلزمها الأنظمة المالية أو القانونية بالاحتفاظ بسجلات المعاملات.'),
      section('المشاركة والتواصل', 'عند مشاركة شهادة، تختار أنت المستلم أو التطبيق. إذا فتحت واتساب أو راسلتنا بالبريد الإلكتروني، تعالج الخدمة المعنية هذا التفاعل وفق شروطها. نستخدم ما ترسله إلينا فقط للرد على طلبك وإدارته، ونحتفظ به للمدة اللازمة لذلك أو للوفاء بالالتزامات النظامية.'),
      section('الأطفال', 'مسار هانزي تطبيق تعليمي لعامة الجمهور. الحسابات اختيارية، ولا نجمع عن قصد معلومات شخصية من الأطفال تتجاوز ما يتطلبه تسجيل الدخول الاختياري. يمكن لولي الأمر التواصل معنا لطلب الحذف.'),
      section('خياراتك وحقوقك', `على iOS، انتقل إلى «حسابي» ← «الحساب» ← «احذف الحساب» لحذف حساب مسار هانزي نهائيًا بعد التحقق من هويتك. تُحذف البيانات المرفوعة عبر ميزات السحابة والفرق قبل اكتمال حذف الحساب؛ وإذا فشل التنظيف فلا يُعلَن نجاح الحذف. لا يحذف ذلك حساب Apple أو Google ولا يلغي اشتراك Apple. يزيل «حذف البيانات المحلية» التقدم والتفضيلات والنسخة الاحتياطية المحلية والتذكيرات وبيانات الأداة، ولا يحذف النسخة السحابية. تُدار الاشتراكات من إعدادات الآيفون ← اسمك ← الاشتراكات. لا يُحذف ما شاركته أو أرسلته من رسائل. يحق لك طلب الوصول إلى بياناتك الشخصية أو تصحيحها أو حذفها وفق نظام حماية البيانات الشخصية في المملكة والأنظمة المعمول بها، عبر ${mail}.`),
      section('تحديث هذه السياسة', `سنعرض النص المحدّث داخل التطبيق وعلى ${site} مع تاريخ سريان جديد قبل نفاذ أي تغيير جوهري.`),
    ].join('\n'),
    zh: head('隐私政策', 'zh') + [
      section('我们是谁', `汉字之路由${meta.country.zh}的 ${meta.publisher} 发布，包含两门自学课程：普通话（中文）与现代标准阿拉伯语。联系邮箱：${mail}；网站：${site}。`),
      section('保存在你设备上的内容', '离线学习无需账户。两门课程的学习进度、设置、收藏词汇、奖励和证书记录都保存在你的设备上，除非你主动选择备份或向团队分享摘要。你在证书上输入的姓名只用于生成你选择保存或分享的图片。本地提醒和每日词汇小组件均为可选，不会上传推送令牌或小组件数据。'),
      section('本应用不会做的事', '本应用不会通过麦克风录音，也不会使用相机、位置、通讯录或照片图库；不运行生成式功能，不收集营销分析数据，不出售个人数据，也不会在其他公司的应用和网站之间跟踪你。本版本未启用广告；如果今后启用可选的激励广告，我们会在广告出现前更新本政策，并且绝不强制观看广告。'),
      section('朗读与逐词高亮', '阿拉伯语和普通话语音由你设备上已安装的声音朗读，所读文本由设备的语音引擎处理；本应用不会录制或上传任何音频。逐词高亮使用该设备声音提供的时间事件。'),
      section('iOS 上的可选账户', '如果你使用 Apple 或 Google 登录，你选择的服务商和 Google Firebase 身份验证会处理登录。账户记录可能包括服务商标识、Firebase 用户 ID、电子邮件地址（如选择“隐藏邮件地址”，则为 Apple 中转地址）以及可用时的个人资料名称。我们仅用这些信息识别和管理你的账户。身份验证数据与学习进度分开保存，iOS 登录会话保存在钥匙串中。学习无需登录，登录也不会自动开启云同步。'),
      section('可选云端备份、团队与购买', '选择云端备份时，Google Firebase 会在你的账户下保存学习进度和偏好；备份和恢复均需手动操作。加入机构即授权其管理员查看你提交的学习摘要（经验值、连续天数、等级、词汇数和证书数），而非具体答案。Apple 与 RevenueCat 处理中文课程和阿拉伯语课程订阅的购买与恢复、购买记录以及应用用户标识（登录时与 Firebase ID 关联），仅用于验证访问权限，不用于广告跟踪。'),
      section('保存期限与跨境处理', '上传的备份会保留到被替换，或随应用账户一起删除；退出团队会移除成员摘要。我们仅保留与旧账户标识关联的最小删除标记，用于防止延迟请求重新创建已删除的云端数据。如果你的账户或机构席位与 Kinzhal 的其他应用共享，删除也可能影响那里的访问。Apple、Google 和 RevenueCat 可能依其保障措施和隐私条款在沙特境外处理数据，并可能因法律或财务义务保留交易记录。'),
      section('分享与联系', '分享证书时，由你选择接收人或应用。如果你打开 WhatsApp 或发送邮件，相关服务会按其条款处理该互动。你发给我们的信息仅用于答复和处理你的请求，并只在实现该目的或履行法律义务所需的期限内保留。'),
      section('儿童', '汉字之路是面向一般受众的教育应用。账户为可选项，除可选登录所需信息外，我们不会有意收集儿童的个人信息。家长或监护人可联系我们申请删除。'),
      section('你的选择与权利', `在 iOS 上，前往“我的”→“账户”→“删除账户”，验证身份后即可永久删除汉字之路账户。通过云端或团队功能上传的数据会在账户删除完成前移除；若清理失败，不会显示删除成功。此操作不会删除你的 Apple 或 Google 账户，也不会取消 Apple 订阅。另可通过“我的”→“删除本地数据”移除本地进度、偏好、恢复备份、提醒和小组件学习数据；这不会删除云端备份。订阅请在 iPhone 设置 → 你的姓名 → 订阅中管理。上述操作都不会删除你已分享的副本或已发送的消息。你可依据沙特《个人数据保护法》及其他适用法律，通过 ${mail} 申请访问、更正或删除你的个人数据。`),
      section('政策更新', `如有重大变更，我们会在生效前于应用内和 ${site} 发布更新文本及新的生效日期。`),
    ].join('\n'),
  },
  terms: {
    en: head('Terms of Use', 'en') + [
      section('Agreement', `These terms apply when you use Hanzi Path, published by ${meta.publisher}, ${meta.country.en}. By using the app you agree to them. Contact: ${mail}.`),
      section('The courses', 'Hanzi Path offers two self-study courses: Mandarin Chinese (characters, pinyin and HSK-oriented vocabulary with English or Arabic explanations) and Modern Standard Arabic (letters, vowel marks, vocabulary, grammar and culture with Simplified Chinese explanations). Content is for personal learning. Culture readings label legends and folk tales separately from history, and photographs carry their credits. If you notice an error, please tell us.'),
      section('Practice tests and certificates', 'Practice tests and certificates in either course are informal learning achievements. They are not official HSK examinations, CEFR assessments, accredited qualifications or proof of proficiency. Arabic certificates are generated on your device from your saved progress; their local reference is not verified online.'),
      section('Accounts, progress and rewards', 'An account is optional. Cloud backup and restore require your explicit action; restore replaces local progress, so keep an exported progress code first. Organisation membership is checked by the native service. Coins, gems and other rewards are earned through practice only; they cannot be bought, have no cash value and cannot be exchanged. If a reward is random, its odds are shown before you open it. Deleting local data or removing the app may erase local progress.'),
      section('Subscriptions', 'Chinese Pro unlocks HSK 2–6 lessons and advanced grammar; HSK 1 and core games stay free. Arabic Pro is a separate subscription for the Arabic course’s premium lessons and games; the alphabet, vowel marks, culture samples and the first two Arabic games stay free. Arabic Pro can be purchased only when the app shows it as available. New Chinese Pro subscriptions cost SAR 37.49 charged monthly or SAR 339.00 charged in full once a year. Arabic Pro remains SAR 37.45 monthly or SAR 337.05 yearly. Apple shows the localized price and billing period before you confirm. Payment is charged to your Apple account, and a subscription renews automatically unless cancelled at least 24 hours before the current period ends. Manage or cancel in iPhone Settings → your name → Subscriptions, and restore purchases inside the app. People with an active Chinese Pro subscription when Arabic Pro becomes available keep Arabic access while that subscription stays active. Deleting app data or your account does not cancel a subscription. There is no free trial, lifetime plan or paid coin pack.'),
      section('Acceptable use', 'Do not copy or redistribute the app’s lessons for commercial use, attempt to bypass purchase checks, misuse organisation codes, or interfere with the app or its services.'),
      section('Content ownership', `The app’s lessons, design and original text are © 2026 ${meta.publisher}. The bundled Noto Naskh Arabic font is used under the SIL Open Font License, and photographs are used under the licences shown with their credits.`),
      section('Availability and responsibility', 'We work to keep lessons accurate and the app available, but device voices, offline storage and third-party services can vary. To the extent permitted by law, we are not responsible for indirect losses arising from use of the app. Nothing in these terms limits mandatory consumer rights.'),
      section('License and applicable law', `Apple’s ${eula('standard licensed application agreement')} governs the iOS app license. These terms are governed by the laws of the ${meta.country.en} to the extent permitted.`),
      section('Changes and contact', `We will show updated terms in the app and at ${site} with a new effective date before material changes take effect. Questions: ${mail}.`),
    ].join('\n'),
    ar: head('شروط الاستخدام', 'ar') + [
      section('الاتفاق', `تسري هذه الشروط عند استخدامك تطبيق «مسار هانزي» الذي تنشره ${meta.publisher} في ${meta.country.ar}. باستخدامك التطبيق فإنك توافق عليها. للتواصل: ${mail}.`),
      section('المقرران', 'يقدّم مسار هانزي مقررين للتعلّم الذاتي: الصينية المندرينية (الأحرف والبينيين ومفردات موجهة لاختبار HSK مع شروح بالعربية أو الإنجليزية)، والعربية الفصحى (الحروف والحركات والمفردات والقواعد والثقافة مع شروح بالصينية المبسطة). المحتوى مخصص للتعلّم الشخصي. تميّز قراءات الثقافة الأساطير والحكايات الشعبية عن التاريخ، وتحمل الصور بيانات مصادرها. إذا لاحظت خطأً فأخبرنا به.'),
      section('الاختبارات التدريبية والشهادات', 'الاختبارات التدريبية والشهادات في المقررين إنجازات تعلّم غير رسمية، وليست اختبارات HSK رسمية أو تقييمات وفق الإطار الأوروبي المرجعي أو مؤهلات معتمدة أو إثباتًا لمستوى الإتقان. تُنشأ شهادات العربية على جهازك من تقدّمك المحفوظ، ولا يُتحقق من مرجعها المحلي عبر الإنترنت.'),
      section('الحسابات والتقدم والمكافآت', 'الحساب اختياري. يتطلب النسخ السحابي والاستعادة إجراءً صريحًا منك؛ الاستعادة تستبدل التقدم المحلي، لذا احفظ رمز التقدم أولًا. تتحقق الخدمة الأصلية من عضوية الجهة. تُكتسب العملات والجواهر وسائر المكافآت بالتدريب فقط؛ لا تُشترى ولا قيمة نقدية لها ولا تُستبدل. إذا كانت المكافأة عشوائية فتُعرض احتمالاتها قبل فتحها. قد يمحو حذف البيانات المحلية أو إزالة التطبيق تقدمك المحلي.'),
      section('الاشتراكات', 'يفتح Pro للصينية دروس HSK 2–6 والقواعد المتقدمة، ويبقى HSK 1 والألعاب الأساسية مجانية. Pro للعربية اشتراك مستقل لدروس مقرر العربية وألعابه المميزة، وتبقى الحروف والحركات وعينات الثقافة وأول لعبتين عربيتين مجانية. لا يمكن شراء Pro للعربية إلا عندما يظهر متاحًا داخل التطبيق. سعر اشتراكات Pro الجديدة للصينية 37.49 ر.س تُحصّل شهريًا أو 339.00 ر.س تُحصّل كاملةً مرة واحدة في السنة. تبقى أسعار Pro للعربية 37.45 ر.س شهريًا أو 337.05 ر.س سنويًا. تعرض Apple السعر المحلي وفترة الاشتراك قبل التأكيد. تُحصّل الدفعة من حساب Apple، ويتجدد الاشتراك تلقائيًا ما لم يُلغَ قبل نهاية الفترة الحالية بـ24 ساعة على الأقل. تُدار الاشتراكات أو تُلغى من إعدادات الآيفون ← اسمك ← الاشتراكات، ويمكن استعادة المشتريات من داخل التطبيق. من لديه اشتراك Pro فعّال للصينية عند إتاحة Pro للعربية يحتفظ بالوصول إلى العربية ما دام اشتراكه فعّالًا. حذف بيانات التطبيق أو الحساب لا يلغي الاشتراك. لا توجد تجربة مجانية أو خطة دائمة أو حزم عملات مدفوعة.'),
      section('الاستخدام المقبول', 'لا تنسخ دروس التطبيق أو تعيد توزيعها لأغراض تجارية، ولا تحاول تجاوز التحقق من المشتريات أو إساءة استخدام رموز الجهات أو التدخل في عمل التطبيق وخدماته.'),
      section('ملكية المحتوى', `دروس التطبيق وتصميمه ونصوصه الأصلية محفوظة © 2026 لشركة ${meta.publisher}. يُستخدم خط Noto Naskh Arabic المضمّن وفق رخصة SIL المفتوحة للخطوط، وتُستخدم الصور وفق التراخيص الموضحة مع بيانات مصادرها.`),
      section('الإتاحة والمسؤولية', 'نعمل على دقة الدروس وإتاحة التطبيق، لكن أصوات الجهاز والتخزين دون اتصال والخدمات الخارجية قد تختلف. في الحدود التي يسمح بها النظام، لا نتحمل المسؤولية عن الخسائر غير المباشرة الناتجة عن استخدام التطبيق. لا يحد شيء في هذه الشروط من حقوق المستهلك الإلزامية.'),
      section('الترخيص والنظام المطبق', `تسري ${eula('اتفاقية ترخيص التطبيق القياسية من Apple')} على ترخيص إصدار iOS. تخضع هذه الشروط لأنظمة ${meta.country.ar} بالقدر المسموح به.`),
      section('التعديلات والتواصل', `سنعرض الشروط المحدّثة داخل التطبيق وعلى ${site} مع تاريخ سريان جديد قبل نفاذ أي تغيير جوهري. للاستفسارات: ${mail}.`),
    ].join('\n'),
    zh: head('使用条款', 'zh') + [
      section('协议', `你在使用由${meta.country.zh}的 ${meta.publisher} 发布的汉字之路时适用本条款。使用本应用即表示你同意本条款。联系邮箱：${mail}。`),
      section('课程', '汉字之路提供两门自学课程：普通话（汉字、拼音和面向 HSK 的词汇，配英文或阿拉伯文解释）与现代标准阿拉伯语（字母、元音符号、词汇、语法和文化，配简体中文解释）。内容仅供个人学习。文化阅读会将传说与民间故事和历史区分标注，照片均附来源说明。如发现错误，欢迎告诉我们。'),
      section('练习测试与证书', '两门课程中的练习测试和证书均为非正式的学习成就，不是官方 HSK 考试、CEFR 评估、认证资格或水平证明。阿拉伯语证书根据你保存的进度在设备上生成，其本地编号不提供在线验证。'),
      section('账户、进度与奖励', '账户为可选项。云端备份和恢复需要你主动确认；恢复会替换本地进度，请先保留导出的进度代码。机构成员资格由原生服务验证。金币、宝石等奖励只能通过练习获得，不能购买，没有现金价值，也不能兑换。如奖励为随机，开启前会显示概率。删除本地数据或卸载应用可能导致本地进度丢失。'),
      section('订阅', '中文 Pro 解锁 HSK 2–6 课程和进阶语法；HSK 1 与核心游戏保持免费。阿拉伯语 Pro 是独立订阅，用于阿拉伯语课程的高级课程与游戏；字母、元音符号、文化样章和前两款阿拉伯语游戏保持免费。只有在应用内显示可用时才能购买阿拉伯语 Pro。新中文 Pro 订阅价格为每月 37.49 沙特里亚尔，或每年一次性收取 339.00 沙特里亚尔。阿拉伯语 Pro 仍为每月 37.45 沙特里亚尔或每年 337.05 沙特里亚尔。确认前 Apple 会显示本地价格和计费周期。费用通过 Apple 账户收取，除非在当前周期结束前至少 24 小时取消，否则自动续订。可在 iPhone 设置 → 你的姓名 → 订阅中管理或取消，并可在应用内恢复购买。阿拉伯语 Pro 推出时已拥有有效中文 Pro 订阅的用户，在该订阅保持有效期间可继续使用阿拉伯语内容。删除应用数据或账户不会取消订阅。没有免费试用、终身方案或付费金币包。'),
      section('合理使用', '请勿为商业目的复制或传播本应用课程，不得试图绕过购买验证、滥用机构代码或干扰本应用及其服务。'),
      section('内容所有权', `本应用的课程、设计和原创文字版权归 ${meta.publisher} 所有 © 2026。内置 Noto Naskh Arabic 字体依据 SIL 开放字体许可证使用，照片依据其来源说明中的许可使用。`),
      section('可用性与责任', '我们努力保证课程准确、应用可用，但设备声音、离线存储和第三方服务可能存在差异。在法律允许的范围内，我们不对因使用本应用产生的间接损失负责。本条款不限制任何法定消费者权利。'),
      section('许可与适用法律', `iOS 应用许可适用 ${eula('Apple 标准许可协议')}。在法律允许的范围内，本条款适用${meta.country.zh}法律。`),
      section('变更与联系', `如有重大变更，我们会在生效前于应用内和 ${site} 发布更新条款及新的生效日期。问题请联系：${mail}。`),
    ].join('\n'),
  },
};

const pageStyle = `:root{color-scheme:light;background:#f7efe2;color:#271b17;font:17px/1.7 system-ui,-apple-system,"Segoe UI","Noto Naskh Arabic","PingFang SC",sans-serif}
body{max-width:780px;margin:0 auto;padding:28px 20px 64px}header{display:flex;align-items:center;gap:14px;flex-wrap:wrap;border-bottom:1px solid #d9b98f;padding-bottom:14px}
.seal{width:44px;height:44px;border-radius:12px;background:#b3261e;color:#fff;display:grid;place-items:center;font-size:24px;font-weight:700}
header b{font-size:1.15rem}nav{display:flex;gap:6px 14px;flex-wrap:wrap;margin:14px 0 4px}a{color:#8a231e}
h1,h2{line-height:1.25}h1{font-size:2rem;color:#8a231e;margin-bottom:.3em}h2{font-size:1.15rem;margin-top:1.6em}section{padding:12px 0}
hr{border:0;border-top:1px solid #d9b98f}footer{margin-top:28px;font-size:.9rem;color:#6b5348}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.card{background:#fffaf2;border:1px solid #e6cfae;border-radius:14px;padding:14px}
.card h3{margin:0 0 6px;color:#8a231e;font-size:1.05rem}`;
const shell = (title, body) => `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<meta name="description" content="Hanzi Path by Kinzhal LTD Co. · مسار هانزي · 汉字之路"><style>${pageStyle}</style>
<body><header><span class="seal" aria-hidden="true">汉</span><b>Hanzi Path · مسار هانزي · 汉字之路</b></header>
<nav aria-label="Site"><a href="${urls.apps}">Apps · التطبيقات · 应用</a><a href="${urls.website}">Home · الرئيسية · 首页</a><a href="${urls.privacy}">Privacy · الخصوصية · 隐私</a><a href="${urls.terms}">Terms · الشروط · 条款</a><a href="${urls.support}">Support · الدعم · 支持</a><a href="mailto:it@kinbss.org">it@kinbss.org</a></nav>
${body}
<footer>© 2026 ${meta.publisher} · ${meta.country.en} · <a href="mailto:it@kinbss.org">it@kinbss.org</a> · <a href="${urls.support}">Support · الدعم · 支持</a> · <a href="${urls.whatsapp}">WhatsApp</a></footer></body></html>`;

function legalPage(which) {
  const title = which === 'privacy' ? 'Privacy Policy | سياسة الخصوصية | 隐私政策' : 'Terms of Use | شروط الاستخدام | 使用条款';
  return shell(`${title} · Hanzi Path`, `<nav aria-label="Language"><a href="#en" lang="en">English</a><a href="#ar" lang="ar">العربية</a><a href="#zh" lang="zh-Hans">简体中文</a></nav>
<main><section id="en" lang="en">${copy[which].en}</section><hr><section id="ar" lang="ar" dir="rtl">${copy[which].ar}</section><hr><section id="zh" lang="zh-Hans">${copy[which].zh}</section></main>`);
}

const siteCopy = {
  en: ['Learn Mandarin or Arabic in short daily sessions', 'Hanzi Path is an iPhone app with two courses: Mandarin Chinese with English or Arabic explanations, and Modern Standard Arabic with Simplified Chinese explanations. Study offline, listen with your device’s voices, and play learning games.',
    [['Two courses', 'Chinese characters, pinyin and HSK-oriented vocabulary; Arabic letters, vowel marks, words, grammar and culture.'], ['Listen and follow', 'Normal and slow audio in Arabic and Mandarin, with Arabic word highlighting when your voice supports it.'], ['Culture library', 'Stories of wisdom, legends, history, Saudi culture, proverbs, recipes and occasions in Arabic and Chinese.'], ['Privacy first', 'No account needed, no tracking, no microphone. Accounts and backups are optional.']]],
  ar: ['تعلّم المندرينية أو العربية في جلسات يومية قصيرة', 'مسار هانزي تطبيق للآيفون يضم مقررين: الصينية المندرينية بشروح عربية أو إنجليزية، والعربية الفصحى بشروح صينية مبسطة. ادرس دون اتصال، واستمع بأصوات جهازك، والعب ألعابًا تعليمية.',
    [['مقرران', 'الأحرف الصينية والبينيين ومفردات HSK، وحروف العربية وحركاتها ومفرداتها وقواعدها وثقافتها.'], ['استمع وتابع', 'صوت عادي وبطيء بالعربية والمندرينية، مع تظليل الكلمات العربية عندما يدعم صوت الجهاز ذلك.'], ['مكتبة الثقافة', 'قصص الحكمة والأساطير والتاريخ والثقافة السعودية والأمثال والوصفات والمناسبات بالعربية والصينية.'], ['الخصوصية أولًا', 'لا حساب مطلوب ولا تتبع ولا ميكروفون. الحسابات والنسخ الاحتياطي اختيارية.']]],
  zh: ['每天几分钟，学习普通话或阿拉伯语', '汉字之路是一款 iPhone 应用，包含两门课程：配英文或阿拉伯文解释的普通话课程，以及配简体中文解释的现代标准阿拉伯语课程。可离线学习，用设备声音朗读，并通过游戏练习。',
    [['两门课程', '汉字、拼音和 HSK 词汇；阿拉伯语字母、元音符号、词汇、语法和文化。'], ['听读同步', '阿拉伯语和普通话常速与慢速朗读，设备声音支持时可逐词高亮阿拉伯语。'], ['文化书库', '阿拉伯语与中文双语的智慧故事、传说、历史、沙特文化、谚语、食谱和节日。'], ['隐私优先', '无需账户、不跟踪、不使用麦克风。账户和备份均为可选。']]],
};
function sitePage() {
  const part = (lang, dir) => {
    const [h, p, cards] = siteCopy[lang];
    return `<section id="${lang}" lang="${lang === 'zh' ? 'zh-Hans' : lang}"${dir ? ` dir="${dir}"` : ''}><h1>${h}</h1><p>${p}</p><div class="cards">${cards.map(([t, d]) => `<div class="card"><h3>${t}</h3><p>${d}</p></div>`).join('')}</div></section>`;
  };
  return shell('Hanzi Path · مسار هانزي · 汉字之路 — Kinzhal LTD Co.', `<nav aria-label="Language"><a href="#en" lang="en">English</a><a href="#ar" lang="ar">العربية</a><a href="#zh" lang="zh-Hans">简体中文</a></nav>
<main>${part('en')}<hr>${part('ar', 'rtl')}<hr>${part('zh')}
<hr><section><h2>Support · الدعم · 支持</h2><p><a href="${urls.support}">Support center · مركز الدعم · 支持中心</a> · <a href="mailto:it@kinbss.org">it@kinbss.org</a> · <a href="${urls.whatsapp}">WhatsApp</a></p></section></main>`);
}

module.exports = { urls, meta, copy, legalPage, sitePage };
