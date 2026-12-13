// Help/search must describe this candidate, not the archive's different billing,
// cloud-sync and advertising configuration.
FAQ.splice(0,FAQ.length,
  ['كيف أبدأ؟','How do I start?',
   'ابدأ درسًا من الرئيسية، أو اختر تدريبًا حرًا أو مراجعة كلماتك. تتكوّن الدروس من بطاقات مفردات ثم تمارين قصيرة.',
   'Start a lesson on Home, or choose free practice or word review. Lessons combine vocabulary cards with short exercises.'],
  ['ما المتاح حاليًا؟','What is available now?',
   'يمكنك استخدام محتوى الدراسة والألعاب المضمّن دون شراء اشتراك. لم يُفعّل الوصول المدفوع في هذه النسخة.',
   'The included study content and games are currently available without buying a subscription. Paid access has not been activated in this candidate.'],
  ['ما خطة Pro؟','What is the Pro plan?',
   'تفتح خطة Pro للصينية دروس HSK 2–6 والقواعد المتقدمة، مع بقاء HSK 1 والألعاب الأساسية مجانية. السعر في السعودية 37.49 ر.س شهريًا أو 339.00 ر.س سنويًا، وتعرض Apple السعر المحلي قبل التأكيد. لا توجد تجربة مجانية أو حزم عملات مدفوعة.',
   'Chinese Pro unlocks HSK 2–6 lessons and advanced grammar, while HSK 1 and core games stay free. Saudi pricing is SAR 37.49 monthly or SAR 339.00 yearly, and Apple confirms your localized price before payment. There is no free trial or paid coin pack.'],
  ['كيف أدير اشتراك Apple سابقًا؟','How do I manage an existing Apple subscription?',
   'افتح إعدادات الآيفون، ثم اسمك، ثم الاشتراكات. حذف بيانات الدراسة أو حساب مسار هانزي لا يلغي اشتراك Apple. تواصل مع الدعم إذا احتجت مساعدة.',
   'Open iPhone Settings, your name, then Subscriptions. Deleting study data or your Hanzi Path account does not cancel an Apple subscription. Contact support if you need help.'],
  ['هل يجب تسجيل الدخول؟','Do I have to sign in?',
   'لا. الدراسة المحلية متاحة كضيف. خيارات Apple وGoogle موجودة في بطاقة الحساب على iOS عند تهيئة النسخة. تسجيل الدخول وحده لا يزامن تقدم الدراسة تلقائيًا.',
   'No. You can study locally as a guest. Apple and Google options are in the Account card on configured iOS builds. Signing in alone does not automatically sync study progress.'],
  ['كيف أنقل تقدّمي إلى هاتف آخر؟','How do I move progress to another phone?',
   'افتح إدارة البيانات، واحفظ رمز تقدمك، ثم استورده على الهاتف الآخر. الاستيراد يستبدل التقدم المحلي؛ احفظ نسخة من الرمز الحالي أولًا. الحساب والمشتريات لا ينتقلان بالرمز.',
   'Open Manage data, keep your progress code, then import it on the other phone. Import replaces local progress, so keep the current code first. Accounts and purchases do not travel with a code.'],
  ['كيف تعمل المراجعة؟','How does review work?',
   'تعتمد المراجعة المتباعدة على إجاباتك السابقة. راجع الكلمات المستحقة من الرئيسية، أو اختر أخطاءك أو دفتر كلماتك في التدريب الحر.',
   'Spaced review uses your previous answers. Open due-word review on Home, or choose your mistakes or wordbook in free practice.'],
  ['كيف أختار تدريبي؟','How do I choose my practice?',
   'افتح التدريب الحر من الرئيسية، واختر مصدر الكلمات ونوع التمرين والعدد. احفظ الكلمات من صفحة الكلمة لتعود إليها لاحقًا.',
   'Open Free practice on Home and choose the word source, exercise type and number. Save words from their detail page to practise them later.'],
  ['ماذا لو لم أسمع النطق؟','What if pronunciation is unavailable?',
   'يعتمد النطق على أصوات الماندرين المتاحة على جهازك. استخدم السؤال المكتوب في تمارين الاستماع إذا تعذّر الصوت. لا تحتاج الدراسة إلى تسجيل صوتك.',
   'Pronunciation depends on the Mandarin voices available on your device. Use the written alternative in listening exercises if audio is unavailable. Studying does not require recording your voice.'],
  ['كيف أحذف تقدّمي المحلي؟','How do I delete local progress?',
   'من الملف الشخصي اختر حذف البيانات المحلية ثم أكّد الحذف. تُحذف بيانات الدراسة والنسخة الاحتياطية للتحديث. حذف حساب مسار هانزي إجراء منفصل في بطاقة الحساب على iOS، ولا يحذف حسابك لدى Apple أو Google.',
   'Choose Delete local data in your profile and confirm. This clears study data and the update backup. Deleting your Hanzi Path account is a separate action in the iOS Account card; it does not delete your Apple or Google account.']);
FAQ.push(
  ['لماذا بقي ترتيب دروسي القديم؟','Why is my original lesson order preserved?',
   'حُوفظ على ترتيب دروسك المحفوظ حتى لا تشير علامات الإكمال إلى كلمات مختلفة. تعرض بطاقات المفردات تصنيفات HSK المحدّثة.',
   'Your saved lesson sequence is kept so completion marks do not point to different words. Vocabulary cards use the updated HSK classifications.']);

const hpOriginalHelp=SCREENS.help;
SCREENS.help=(m,arg)=>{
  hpOriginalHelp(m,arg);
  const oldBilling=$('#hr',m)?.closest('.card');
  if(oldBilling){
    const heading=oldBilling.previousElementSibling;
    if(heading?.tagName==='H2') heading.textContent=hpText('Pro plan details','تفاصيل خطة Pro');
    const card=document.createElement('div');
    card.className='card col';card.style.gap='10px';
    card.innerHTML=`<p class="sub">${hpText('Paid purchases are not enabled in this candidate. Existing offline study access is unchanged.','المشتريات المدفوعة غير مفعّلة في هذه النسخة. لم يتغيّر وصولك الحالي إلى محتوى الدراسة دون اتصال.')}</p>
      <button class="btn ghost block" id="hp-help-pro">${hpText('View planned Pro benefits','اعرض مزايا Pro المخطّطة')}</button>`;
    oldBilling.replaceWith(card);
    $('#hp-help-pro',card).onclick=hpOpenProInfo;
  }
  $('#hs',m).onclick=()=>openUrl(LEGAL.support);
};
