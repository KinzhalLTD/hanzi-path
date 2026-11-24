const urls = {
  privacy: 'https://hanzi-path-64170.web.app/privacy.html',
  terms: 'https://hanzi-path-64170.web.app/terms.html',
  support: 'https://wa.me/966547245934',
  marketing: 'https://wa.me/966547245934',
  email: 'mailto:it@kinbss.org',
};

const copy = {
  privacy: {
    en: `<h1>Privacy Policy</h1><p><b>Hanzi Path · Kinzhal LTD Co.</b></p>
<h2>What stays on your device</h2><p>The offline edition does not require an account. It stores your study progress, settings, saved words, rewards and any name you enter for a certificate locally. Kinzhal LTD Co. does not receive this information when you study. The app does not include advertising, tracking, analytics collection, microphone recording or cloud sync.</p>
<h2>Sharing and contact</h2><p>If you share a certificate, you choose the recipient or app. If you open WhatsApp or email us, the respective service processes that interaction under its own terms. We use information you provide to answer and manage your request, and retain it only as needed for that purpose or to meet legal obligations.</p>
<h2>Your choices</h2><p>In the Me tab, choose Delete local data to remove the app’s local progress and settings. This does not delete copies you have shared or communications you have sent. For privacy requests, including rights under applicable Saudi law, contact <a href="mailto:it@kinbss.org">it@kinbss.org</a>.</p>`,
    ar: `<h1>سياسة الخصوصية</h1><p><b>مسار هانزي · Kinzhal LTD Co.</b></p>
<h2>ما يبقى على جهازك</h2><p>لا يتطلب الإصدار غير المتصل حسابًا. يُحفظ تقدمك الدراسي وإعداداتك وكلماتك المحفوظة ومكافآتك وأي اسم تدخله للشهادة محليًا. لا تتلقى الشركة هذه البيانات عند استخدامك للتطبيق للتعلم. لا يتضمن التطبيق إعلانات أو تتبعًا أو جمع بيانات تحليلات أو تسجيلًا بالميكروفون أو مزامنة سحابية.</p>
<h2>المشاركة والتواصل</h2><p>عند مشاركة شهادة، تختار أنت المستلم أو التطبيق. إذا فتحت واتساب أو راسلتنا بالبريد الإلكتروني، تعالج الخدمة المعنية هذا التفاعل وفق شروطها. نستخدم المعلومات التي ترسلها للرد على طلبك وإدارته، ونحتفظ بها للمدة اللازمة لذلك أو للوفاء بالالتزامات القانونية.</p>
<h2>خياراتك</h2><p>من تبويب «أنا»، اختر «حذف البيانات المحلية» لإزالة تقدمك وإعداداتك من التطبيق. لا يحذف ذلك النسخ التي شاركتها أو المراسلات التي أرسلتها. للاستفسارات والطلبات المتعلقة بالخصوصية، بما في ذلك حقوقك بموجب الأنظمة السعودية السارية، راسلنا على <a href="mailto:it@kinbss.org">it@kinbss.org</a>.</p>`,
  },
  terms: {
    en: `<h1>Terms of Use</h1><p><b>Hanzi Path · Kinzhal LTD Co.</b></p>
<h2>Use of the app</h2><p>Hanzi Path is a tool for personal Mandarin practice. Its practice tests and certificates are informal learning aids, not official HSK exams, accredited qualifications or promises of proficiency.</p>
<h2>Local progress and rewards</h2><p>This offline edition has no account, subscription, paid coins or in-app purchases. Coins are for in-app practice and customization only, with no cash value. Deleting your data or removing the app may permanently erase progress. Keep independent copies of any certificates you wish to retain.</p>
<h2>License and applicable law</h2><p>Apple’s <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">standard licensed application agreement</a> governs the iOS app license. These use terms are governed by the laws of the Kingdom of Saudi Arabia to the extent permitted and do not limit any mandatory consumer rights. Questions: <a href="mailto:it@kinbss.org">it@kinbss.org</a>.</p>`,
    ar: `<h1>شروط الاستخدام</h1><p><b>مسار هانزي · Kinzhal LTD Co.</b></p>
<h2>استخدام التطبيق</h2><p>مسار هانزي أداة شخصية للتدرب على الصينية المندرينية. الاختبارات التدريبية والشهادات وسائل تعليمية غير رسمية وليست اختبارات HSK رسمية أو مؤهلات معتمدة أو ضمانًا لمستوى الإتقان.</p>
<h2>التقدم المحلي والمكافآت</h2><p>لا يتضمن هذا الإصدار غير المتصل حسابًا أو اشتراكًا أو عملات مدفوعة أو مشتريات داخل التطبيق. العملات للاستخدام داخل التطبيق في التدريب والتخصيص فقط وليس لها قيمة نقدية. قد يؤدي حذف البيانات أو إزالة التطبيق إلى فقدان تقدمك نهائيًا. احتفظ بنسخ مستقلة من الشهادات التي تود حفظها.</p>
<h2>الترخيص والنظام المطبق</h2><p>تسري <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">اتفاقية ترخيص التطبيق القياسية من Apple</a> على ترخيص إصدار iOS. تخضع شروط الاستخدام هذه لأنظمة المملكة العربية السعودية بالقدر المسموح به، ولا تحد من أي حقوق إلزامية للمستهلك. للاستفسارات: <a href="mailto:it@kinbss.org">it@kinbss.org</a>.</p>`,
  },
};

function legalPage(which) {
  const title = which === 'privacy' ? 'Privacy Policy | سياسة الخصوصية' : 'Terms of Use | شروط الاستخدام';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Hanzi Path</title>
<style>:root{color-scheme:light;background:#f7efe2;color:#271b17;font:17px/1.65 system-ui,sans-serif}body{max-width:760px;margin:0 auto;padding:34px 20px 65px}section{padding:20px 0}h1,h2{line-height:1.22}h1{font-size:2.25rem;color:#8a231e}h2{font-size:1.21rem;margin-top:1.7em}a{color:#8a231e}hr{border:0;border-top:1px solid #a96b52}</style>
<body><nav aria-label="Language"><a href="#en" lang="en">English</a> · <a href="#ar" lang="ar">العربية</a></nav>
<main><section id="en" lang="en">${copy[which].en}</section><hr><section id="ar" lang="ar" dir="rtl">${copy[which].ar}</section></main></body></html>`;
}

module.exports = { urls, copy, legalPage };
