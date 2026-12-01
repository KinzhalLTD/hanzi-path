// Course access is native evidence, never S.proAr or an imported progress flag.
function hpArabicBilling(){
  return hpNativeStatus.billing.arabic||{status:'unavailable',active:hpContentAccess(),source:'shared-transition',checkoutEnabled:false};
}
function hpArContentAccess(){return hpArabicBilling().active===true||hpNativeStatus.team?.active===true;}
function hpArabicBillingError(code){
  const messages={
    'arabic-release-hold':['اشتراك العربية الجديد غير متاح للشراء قبل إكمال إعداد المتجر واعتماد المحتوى. لم يتغير وصول المشتركين الحاليين.','New Arabic subscriptions are unavailable until store setup and content approval are complete. Existing subscriber access is unchanged.','阿拉伯语独立订阅需完成商店配置和内容审校后才可购买。现有订阅用户的访问权限不变。'],
    'price-configuration':['سعر Apple لا يطابق الخطة المعتمدة؛ أُوقف الشراء.','Apple’s price does not match the approved plan; checkout was stopped.','Apple 价格与已批准的方案不符，已停止购买。'],
    'product-unavailable':['هذه الخطة غير متاحة لدى Apple بعد.','This plan is not yet available from Apple.','Apple 暂未提供此方案。'],
    'account-changed':['تغيّر الحساب. أعد فتح الاشتراكات قبل المتابعة.','Your account changed. Reopen subscriptions before continuing.','账户已更改，请重新打开订阅页面后继续。'],
    'signed-ios-required':['يتطلب الشراء تطبيق iOS الموقّع، ولا يتوفر في المتصفح أو Expo Go.','Purchases require the signed iOS app, not the browser or Expo Go.','购买需要已签名的 iOS 应用，不支持浏览器或 Expo Go。'],
    'purchase-configuration':['إعداد الدفع الأصلي غير مكتمل. الشراء غير متاح.','Native billing setup is incomplete. Checkout is unavailable.','原生支付配置尚未完成，暂时无法购买。'],
    'purchase-identity':['تعذّر التحقق من هوية المشتري. أعد فتح الحساب ثم استعد المشتريات.','The purchase identity could not be verified. Reopen Account, then restore purchases.','无法验证购买账户，请重新打开账户，再恢复购买。'],
  };
  return tx(...(messages[code]||['تعذّر تأكيد العملية. تحقّق من سجل مشتريات Apple واستعد المشتريات قبل المحاولة مجددًا.','Completion could not be confirmed. Check Apple purchase history and restore purchases before buying again.','无法确认操作已完成。请先检查 Apple 购买记录并恢复购买，再尝试购买。']));
}
let hpArabicSelectedPlan='monthly';
function hpUpdateArabicProDetails(){
  const panel=$('.hp-ar-billing-sheet');if(!panel)return;
  const billing=hpArabicBilling(),team=hpNativeStatus.team?.active===true;
  const busy=!!panel.querySelector('[aria-busy="true"]');
  if(panel.dataset.accountEpoch!==String(hpNativeStatus.epoch)){
    delete panel.dataset.pendingPurchase;
    panel.dataset.accountEpoch=String(hpNativeStatus.epoch);
    $('#hp-native-error',panel).textContent='';
  }
  if(billing.active||team){
    if(panel.dataset.pendingPurchase==='true')$('#hp-native-error',panel).textContent=tx('الوصول للعربية فعّال.','Arabic access is active.','阿拉伯语访问权限已生效。');
    delete panel.dataset.pendingPurchase;
  }
  for(const key of ['monthly','yearly']){
    const card=$(`[data-ar-plan="${key}"]`,panel),plan=billing.plans?.[key];
    card.disabled=busy;card.setAttribute('aria-checked',String(key===hpArabicSelectedPlan));
    $('.hp-pro-amount',card).textContent=RN?hpPlanPrice(plan||{})||tx('السعر غير متاح','Price unavailable','价格暂不可用'):hpBrowserPreviewPrices[key];
  }
  const active=tx('فعّال','Active','已生效'),inactive=tx('غير فعّال','Not active','未生效');
  $('#hp-ar-status',panel).textContent=(billing.active||team)?active:inactive;
  $('#hp-ar-zh-status',panel).textContent=hpContentAccess()?active:inactive;
  $('#hp-ar-access-source',panel).textContent=team
    ?tx('يشمل مقعد الجهة الموثّق كلا المقررين.','Your verified team seat covers both courses.','已验证的团队席位包含两门课程。')
    :['legacy-chinese','shared-transition'].includes(billing.source)&&billing.active
      ?tx('يشمل اشتراكك الحالي الوصول للعربية ما دام فعّالًا.','Your existing subscription includes Arabic while it remains active.','当前订阅有效期间继续包含阿拉伯语访问权限。'):'';
  const selected=billing.plans?.[hpArabicSelectedPlan],buy=$('#hp-ar-buy',panel);
  buy.textContent=hpArabicSelectedPlan==='yearly'?tx('اشترك سنويًا','Subscribe yearly','按年订阅'):tx('اشترك شهريًا','Subscribe monthly','按月订阅');
  buy.disabled=busy||!RN||billing.status!=='ready'||billing.checkoutEnabled!==true||selected?.status!=='ready'
    ||billing.active||team||panel.dataset.pendingPurchase==='true';
  $$('[data-ar-billing-operation]',panel).forEach(b=>{b.disabled=busy||!RN;});
  $('#hp-ar-billing-availability',panel).textContent=!RN
    ?tx('أسعار مرجعية للعرض فقط؛ لا يمكن الشراء هنا. تؤكد Apple السعر المحلي داخل التطبيق الموقّع.','Labelled preview prices only; purchases are unavailable here. Apple confirms the local price in the signed app.','仅为预览参考价格，此处无法购买；Apple 会在已签名的应用内确认当地价格。')
    :billing.status==='loading'?tx('جارٍ التحقق من متجر Apple…','Checking Apple’s store…','正在检查 Apple 商店…')
    :['signed-ios-required','purchase-configuration','purchase-identity'].includes(billing.reason)?hpArabicBillingError(billing.reason)
    :billing.checkoutEnabled!==true?hpArabicBillingError('arabic-release-hold')
    :billing.active||team?tx('الوصول للعربية فعّال.','Arabic access is active.','阿拉伯语访问权限已生效。')
    :selected?.status==='ready'?tx('تؤكد Apple السعر والإجمالي قبل الدفع.','Apple confirms the price and total before payment.','Apple 会在付款前确认价格和总额。')
    :hpArabicBillingError(selected?.reason||billing.reason);
}
function hpOpenArabicPro(){
  const T=(...args)=>esc(tx(...args)),billing=hpArabicBilling();
  hpArabicSelectedPlan=billing.plans?.yearly?.status==='ready'?'yearly':'monthly';
  hpNativeSheet(T('Pro العربية','Arabic Pro','阿拉伯语 Pro'),`
    <p>${T('اشتراك مستقل عن Pro الصينية. شراء المقررين يعني اشتراكين منفصلين.','A separate subscription from Chinese Pro. Buying both means two independent subscriptions.','此订阅独立于中文 Pro。同时购买两者意味着两项独立订阅。')}</p>
    <dl class="hp-ar-meta"><div><dt>${T('Pro العربية','Arabic Pro','阿拉伯语 Pro')}</dt><dd id="hp-ar-status"></dd></div><div><dt>${T('Pro الصينية','Chinese Pro','中文 Pro')}</dt><dd id="hp-ar-zh-status"></dd></div></dl>
    <p id="hp-ar-access-source" role="status"></p>
    <p>${T('الحروف وأول خمس وحدات مجانية. المحتوى العربي الإضافي قيد التطوير والمراجعة اللغوية؛ لا تشترك لميزات غير معتمدة.','The alphabet and first five units are free. Additional Arabic content is being developed and language-reviewed; do not subscribe for unapproved features.','字母和前五个单元免费。更多阿拉伯语内容正在开发和语言审校中，请勿为尚未批准的功能订阅。')}</p>
    <div class="hp-pro-plans" role="radiogroup" aria-label="${T('فترة الاشتراك','Billing period','订阅周期')}">
      ${['monthly','yearly'].map(key=>`<button type="button" class="hp-pro-plan" role="radio" aria-checked="false" data-ar-plan="${key}">
        <span class="hp-pro-period">${key==='monthly'?T('شهري','Monthly','每月'):T('سنوي','Yearly','每年')}</span>
        <bdi class="hp-pro-amount">—</bdi><span class="hp-pro-plan-term">${!RN?T('سعر مرجعي للعرض · ','Preview price · ','预览参考价 · '):''}${key==='monthly'?T('يُحصّل كل شهر','Billed each month','每月收取'):T('يُحصّل كاملًا كل سنة','Billed in full yearly','每年一次性全额收取')}</span></button>`).join('')}
    </div>
    <p id="hp-ar-billing-availability" role="status"></p>
    <p>${T('تُحصّل الدفعة من حساب Apple. تتجدد الخطة تلقائيًا ما لم تُلغَ قبل نهاية الفترة بـ24 ساعة على الأقل. يتم تحصيل كامل المبلغ السنوي دفعة واحدة للخطة السنوية. للإدارة أو الإلغاء: إعدادات الآيفون ← اسمك ← الاشتراكات.','Payment is charged to your Apple account. Renews automatically unless cancelled at least 24 hours before the period ends. The yearly plan charges the full annual total at once. Manage or cancel in iPhone Settings → your name → Subscriptions.','费用将从 Apple 账户扣除，除非至少在当前周期结束前 24 小时取消，否则自动续订。年付方案一次性收取全年总额。可在 iPhone 设置 → 你的姓名 → 订阅中管理或取消。')}</p>
    <button class="btn block" id="hp-ar-buy" disabled>${T('اشترك','Subscribe','订阅')}</button>
    <button class="btn ghost block" id="hp-ar-restore" data-ar-billing-operation>${T('استعادة مشتريات المقررين','Restore both courses’ purchases','恢复两门课程的购买')}</button>
    <button class="btn ghost block" id="hp-ar-refresh" data-ar-billing-operation>${T('تحديث المتجر','Refresh store','刷新商店')}</button>
    <button class="btn ghost block" id="hp-ar-manage">${T('إدارة اشتراكات Apple','Manage Apple subscriptions','管理 Apple 订阅')}</button>
    <div class="row"><button class="link" id="hp-ar-policy">${T('سياسة الخصوصية','Privacy policy','隐私政策')}</button><button class="link" id="hp-ar-terms">${T('شروط الاستخدام','Terms of use','使用条款')}</button></div>`,panel=>{
      panel.classList.add('hp-ar-billing-sheet');
      panel.dataset.accountEpoch=String(hpNativeStatus.epoch);
      const status=$('#hp-native-error',panel);
      async function run(button,operation){
        if(button.disabled||panel.querySelector('[aria-busy="true"]'))return;
        button.setAttribute('aria-busy','true');status.textContent='';hpUpdateArabicProDetails();
        try{await operation();}catch(error){if(status.isConnected)status.textContent=hpArabicBillingError(error.message);}
        finally{button.removeAttribute('aria-busy');hpUpdateArabicProDetails();}
      }
      $$('[data-ar-plan]',panel).forEach(b=>{
        b.onclick=()=>{hpArabicSelectedPlan=b.dataset.arPlan;hpUpdateArabicProDetails();};
        b.onkeydown=event=>{
          if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
          event.preventDefault();const key=event.key==='Home'?'monthly':event.key==='End'?'yearly':hpArabicSelectedPlan==='monthly'?'yearly':'monthly';
          const target=$(`[data-ar-plan="${key}"]`,panel);if(target&&!target.disabled){target.click();target.focus();}
        };
      });
      $('#hp-ar-buy',panel).onclick=()=>run($('#hp-ar-buy',panel),async()=>{
        const result=await hpNativeCall('purchase',{course:'ar',sku:hpArabicSelectedPlan==='yearly'?'pro_yearly':'pro_monthly'});
        if(!status.isConnected)return;
        if(result.cancelled)status.textContent=tx('أُلغي الشراء؛ لم يتغير الوصول.','Purchase cancelled; access is unchanged.','已取消购买，访问权限未更改。');
        else if(result.pending){panel.dataset.pendingPurchase='true';status.textContent=tx('بانتظار موافقة Apple. لا تكرر الشراء.','Awaiting Apple approval. Do not buy again.','正在等待 Apple 批准，请勿重复购买。');}
        else status.textContent=result.active?tx('الوصول للعربية فعّال.','Arabic access is active.','阿拉伯语访问权限已生效。'):hpArabicBillingError('purchase-failed');
      });
      $('#hp-ar-restore',panel).onclick=()=>run($('#hp-ar-restore',panel),async()=>{
        const result=await hpNativeCall('restore',{course:'ar'});
        if(status.isConnected)status.textContent=result.active?tx('تم التحقق من الوصول للعربية واستعادة مشتريات المقررين.','Arabic access is verified; purchases for both courses have been restored.','已验证阿拉伯语权限，并恢复两门课程的购买。'):tx('لم يُعثر على وصول عربي فعّال. حُدّثت حالة المقررين.','No active Arabic access was found. Both course statuses were refreshed.','未找到有效的阿拉伯语权限，两门课程的状态均已刷新。');
      });
      $('#hp-ar-refresh',panel).onclick=()=>run($('#hp-ar-refresh',panel),()=>hpNativeCall('store:refresh',{course:'ar'}));
      $('#hp-ar-manage',panel).onclick=()=>openUrl('https://apps.apple.com/account/subscriptions');
      $('#hp-ar-policy',panel).onclick=()=>{closeSheet();hpShowLegal('privacy');};
      $('#hp-ar-terms',panel).onclick=()=>{closeSheet();hpShowLegal('terms');};
      hpUpdateArabicProDetails();
    });
}
