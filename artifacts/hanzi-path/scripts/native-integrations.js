// Native capability bridge. Browser preview never simulates a purchase, cloud
// backup, membership or OS permission. Uploaded progress cannot grant Pro.
let hpNativeStatus={signedIn:false,epoch:0,cloudReady:false,billing:{status:'unavailable',active:false},team:null};
function hpContentAccess(){
  // Catalogue/network availability is not entitlement evidence. RevenueCat's
  // supported cached CustomerInfo can retain verified active access offline.
  return hpNativeStatus.billing.active===true || hpNativeStatus.team?.active===true;
}
const hpGoBeforePaidLessons=go;
go=(name,arg)=>{
  // Home Continue, results/retry and map buttons must share the same boundary.
  // Custom vocabulary review and HSK 1 remain free.
  if(name==='lesson'&&arg&&!arg.custom&&+arg.l>1&&!hpContentAccess()){
    hpOpenProInfo();return;
  }
  return hpGoBeforePaidLessons(name,arg);
};
function hpIntegrationError(code){
  const messages={
    signin:['Sign in from the Account card first.','سجّل الدخول من بطاقة الحساب أولًا.'],
    'cloud-disabled':['Cloud and team services are not enabled in this build. Their Firebase rules and function must be deployed and verified first. Your progress stays local.','خدمات السحابة والفرق غير مفعّلة في هذه النسخة. يجب نشر قواعد Firebase ووظيفتها والتحقق منهما أولًا. يبقى تقدمك محليًا.'],
    'team-app':['This code is for a different application.','هذا الرمز خاص بتطبيق آخر.'],
    'signed-ios-required':['This feature needs the signed iOS app. The browser and Expo Go cannot complete it.','تتطلب هذه الميزة تطبيق iOS الموقّع. لا يمكن إكمالها في المتصفح أو Expo Go.'],
    'purchase-configuration':['Store billing is not configured in this build. Rebuild after adding the public iOS RevenueCat key.','إعداد فوترة المتجر غير مكتمل في هذه النسخة. أعد البناء بعد إضافة مفتاح RevenueCat العام لنظام iOS.'],
    'store-unavailable':['Apple’s store could not be reached right now. Check your connection and tap Refresh store.','تعذّر الوصول إلى متجر Apple حاليًا. تحقّق من الاتصال ثم اضغط تحديث المتجر.'],
    'product-unavailable':['This plan is not available from Apple. Retry after its store setup is complete.','هذه الخطة غير متاحة لدى Apple. حاول مجددًا بعد إكمال إعدادها في المتجر.'],
    'price-configuration':['The Saudi store price does not match the approved plan. Purchasing was stopped.','سعر المتجر السعودي لا يطابق الخطة المعتمدة، لذلك أُوقف الشراء.'],
    'trial-configuration':['Apple returned an introductory offer that is not part of this plan. Checkout is unavailable until its configuration is corrected.','أعادت Apple عرضًا تمهيديًا ليس جزءًا من هذه الخطة. يتوقف الدفع حتى تصحيح إعداده.'],
    'cloud-permission':['Firebase denied access to your backup. Its owner-only rules need checking; local progress is unchanged.','رفض Firebase الوصول إلى نسختك الاحتياطية. يلزم فحص قواعد وصول صاحب الحساب؛ لم يتغير تقدمك المحلي.'],
    'cloud-conflict':['The cloud backup changed. Inspect it again before replacing or restoring it.','تغيّرت النسخة السحابية. اعرضها مجددًا قبل استبدالها أو استعادتها.'],
    'account-changed':['Your account changed. Reopen this screen before continuing.','تغيّر حسابك. افتح هذه الشاشة مجددًا قبل المتابعة.'],
    'team-code':['That join code is not valid.','رمز الانضمام غير صحيح.'],
    'team-full':['This organisation has no available seats.','لا توجد مقاعد متاحة في هذه الجهة.'],
    'team-expired':['This organisation’s licence has expired.','انتهى ترخيص هذه الجهة.'],
    'team-unavailable':['The team service is unavailable. Its Firebase function may still need deployment. No membership was confirmed.','خدمة الفرق غير متاحة. قد يلزم نشر وظيفتها في Firebase. لم تُؤكّد عضوية.'],
    'purchase-failed':['Apple or RevenueCat could not confirm completion. Check your Apple purchase history and use Restore purchases before trying to buy again.','لم تتمكن Apple أو RevenueCat من تأكيد الإكمال. افحص سجل مشتريات Apple واستخدم استعادة المشتريات قبل الشراء مجددًا.'],
    'widget-native-build':['The widget needs a new signed iOS build containing its extension. No widget update was confirmed.','تحتاج الأداة إلى نسخة iOS موقّعة جديدة تتضمن امتدادها. لم يُؤكّد تحديث الأداة.'],
    'notification-settings':['Notifications are blocked. Open iPhone Settings to allow them.','الإشعارات محظورة. افتح إعدادات الآيفون للسماح بها.'],
    'notification-permission':['Choose Enable notifications to request permission first.','اختر تفعيل الإشعارات لطلب الإذن أولًا.'],
    'progress-size':['This backup exceeds the cloud size limit. Use a progress code instead.','تتجاوز النسخة حد التخزين السحابي. استخدم رمز التقدم بدلًا منها.'],
  };
  return hpText(...(messages[code]||['Could not finish. Check your connection and retry. No success was confirmed.','تعذّر الإكمال. تحقّق من الاتصال وحاول مجددًا. لم يُؤكّد نجاح العملية.']));
}
async function hpNativeCall(type,payload={}){
  if(!RN) throw Error('signed-ios-required');
  const response=await native(type,payload);
  if(response?.cancelled||response?.pending)return response;
  if(!response?.ok) throw Error(response?.error||'integration-unavailable');
  if(response.snapshot) hpReceiveIntegrations(response.snapshot);
  return response;
}
function hpUpdateAccountCards(root=document){
  const account=$('#hp-account',root),pro=$('#hp-pro',root);
  if(account) account.textContent=hpNativeStatus.signedIn?hpText('Account','الحساب'):hpText('Sign in','تسجيل الدخول');
  if(pro) pro.textContent=hpNativeStatus.billing.active||hpNativeStatus.team?.active?hpText('Manage Pro','إدارة Pro'):hpText('View plan','عرض الخطة');
}
function hpReceiveIntegrations(value){
  if(!value||typeof value!=='object'||!value.billing) return;
  const changed=hpNativeStatus.billing.active!==value.billing.active||hpNativeStatus.billing.status!==value.billing.status
    ||hpNativeStatus.billing.arabic?.active!==value.billing.arabic?.active||hpNativeStatus.billing.arabic?.status!==value.billing.arabic?.status||hpNativeStatus.team?.active!==value.team?.active;
  hpNativeStatus=value;
  S.pro=!!value.billing.active||value.team?.active===true;
  // No account identifier, auth token or customer object enters the HTML.
  hpUpdateAccountCards();
  hpUpdateProDetails();
  if(typeof hpUpdateArabicProDetails==='function')hpUpdateArabicProDetails();
  if(changed&&['home','me','level','grammar','arhome','arunit','argrammar','arpoint'].includes(route.name)&&!$('.sheet')) render();
}
let hpSelectedProPlan='monthly';
// Publisher-approved display references, never catalogue data or checkout input.
const hpBrowserPreviewPrices=Object.freeze({monthly:'SAR 37.99',yearly:'SAR 379.99'});
const hpArabicBrowserPreviewPrices=Object.freeze({monthly:'SAR 37.99',yearly:'SAR 379.99'});
function hpStorePlan(key){
  const b=hpNativeStatus.billing;
  // Older signed clients can still use monthly; never invent yearly availability.
  return b.plans?.[key]||(key==='monthly'?{status:b.status,price:b.price,reason:b.reason}:{status:'unavailable',reason:'product-unavailable'});
}
function hpPlanPrice(plan){
  if(typeof plan.price==='string'&&plan.price.trim())return plan.price;
  // Format only actual store amounts, never guessed or fallback marketing prices.
  if(Number.isFinite(plan.amount)&&plan.amount>=0&&/^[A-Z]{3}$/.test(plan.currency||'')){
    return new Intl.NumberFormat(S.lang==='ar'?'ar-SA':S.lang==='zh'?'zh-CN':'en',{
      style:'currency',currency:plan.currency,
    }).format(plan.amount);
  }
  return '';
}
function hpUpdateProDetails(){
  const panel=$('.hp-pro-sheet');if(!panel)return;
  const arabicStatus=$('#hp-ar-subscription-status',panel);
  if(arabicStatus){
    const active=typeof hpArContentAccess==='function'&&hpArContentAccess();
    arabicStatus.textContent=S.lang==='zh'?'阿拉伯语 Pro · '+(active?'已生效':'查看状态')
      :hpText('Arabic Pro · '+(active?'Active':'View status'),'Pro العربية · '+(active?'فعّال':'عرض الحالة'));
  }
  const billing=hpNativeStatus.billing,buy=$('#hp-buy-monthly',panel);
  if(!buy)return;
  const selected=hpStorePlan(hpSelectedProPlan),busy=buy.hasAttribute('aria-busy');
  for(const key of ['monthly','yearly']){
    const card=$(`[data-pro-plan="${key}"]`,panel);if(!card)continue;
    card.setAttribute('aria-checked',String(key===hpSelectedProPlan));card.disabled=busy;
    const plan=hpStorePlan(key),amount=$('.hp-pro-amount',card),price=RN?hpPlanPrice(plan):hpBrowserPreviewPrices[key];
    amount.textContent=price||(billing.status==='loading'
      ?hpText('Loading price…','جارٍ تحميل السعر…'):hpText('Price unavailable','السعر غير متاح'));
    amount.dataset.priceState=!RN?'preview':price?'available':'missing';
    const reference=$('.hp-pro-preview-label',card);
    reference.hidden=!!RN;
    reference.textContent=hpText('Preview price','سعر مرجعي للعرض');
  }
  const monthly=hpStorePlan('monthly'),yearly=hpStorePlan('yearly'),badge=$('#hp-yearly-saving',panel);
  const saving=monthly.status==='ready'&&yearly.status==='ready'&&monthly.currency===yearly.currency
    &&monthly.amount>0&&yearly.amount>0?Math.floor((1-yearly.amount/(monthly.amount*12))*100+.000001):0;
  if(badge){badge.hidden=saving<=0;badge.textContent=hpText(`Save ${saving}% vs monthly`,`وفّر ${saving}٪ مقارنة بالشهري`);}
  const selectedPrice=hpPlanPrice(selected);
  buy.textContent=(hpSelectedProPlan==='yearly'?hpText('Subscribe yearly','اشترك سنويًا'):hpText('Subscribe monthly','اشترك شهريًا'))+(selectedPrice?' · '+selectedPrice:'');
  if(!RN)buy.textContent=hpText('Purchases unavailable in preview','الشراء غير متاح في العرض التجريبي');
  if(!busy)buy.disabled=!RN||panel.dataset.pendingPurchase==='true'||billing.status!=='ready'||selected.status!=='ready'||billing.active||hpNativeStatus.team?.active===true;
  if(billing.active&&panel.dataset.pendingPurchase==='true'){
    delete panel.dataset.pendingPurchase;
    $('#hp-native-error',panel).textContent=hpText('Pro is active. Enjoy your next lesson.','خطة Pro فعّالة. استمتع بدرسك التالي.');
  }
  $('#hp-renewal-note',panel).textContent=(hpSelectedProPlan==='yearly'
    ?hpText('Yearly subscription. The full yearly amount is charged at once. ','اشتراك سنوي. تُحصّل القيمة السنوية كاملةً دفعة واحدة. ')
    :hpText('Monthly subscription. ','اشتراك شهري. '))+hpText('Payment is charged to your Apple account. Renews automatically unless cancelled at least 24 hours before the period ends. Manage or cancel in iPhone Settings → your name → Subscriptions. Apple confirms the localized price before payment.','تُحصّل الدفعة من حساب Apple. يتجدد الاشتراك تلقائيًا ما لم يُلغَ قبل نهاية الفترة بـ24 ساعة على الأقل. للإدارة أو الإلغاء: إعدادات الآيفون ← اسمك ← الاشتراكات. تؤكد Apple السعر المحلي قبل الدفع.');
  if(!RN)$('#hp-pro-availability',panel).textContent=hpText('Preview prices—purchases unavailable. Apple confirms the actual localized price in the signed iOS app.','أسعار مرجعية للعرض فقط — الشراء غير متاح. تؤكد Apple السعر المحلي الفعلي داخل تطبيق iOS الموقّع.');
  else if(billing.active||hpNativeStatus.team?.active)$('#hp-pro-availability',panel).textContent=hpText('Pro is active. Your saved progress is preserved.','خطة Pro فعّالة. تقدمك المحفوظ محفوظ.');
  else if(billing.status==='loading')$('#hp-pro-availability',panel).textContent=hpText('Checking your account and Apple’s store…','جارٍ فحص حسابك ومتجر Apple…');
  else $('#hp-pro-availability',panel).textContent=billing.status==='ready'&&selected.status==='ready'?hpText('Choose monthly or yearly. Both unlock the same Pro benefits.','اختر الاشتراك الشهري أو السنوي. كلاهما يفتح مزايا Pro نفسها.'):hpIntegrationError(selected.reason||billing.reason||'product-unavailable');
  if(RN&&!hpPlanPrice(selected))$('#hp-pro-availability',panel).textContent+=' '+hpText(
    'Prices appear after Apple’s store connects. Open the signed iOS app and refresh the store. Checkout stays disabled until a verified price is available.',
    'تظهر الأسعار بعد الاتصال بمتجر Apple. افتح تطبيق iOS الموقّع ثم حدّث المتجر. يبقى الدفع معطّلًا حتى يتوفر سعر مؤكّد.');
  if(RN&&billing.status!=='ready'&&typeof billing.diagnostic==='string'&&billing.diagnostic.trim()){
    $('#hp-pro-availability',panel).textContent+=' ('+billing.diagnostic.trim()+')';
  }
}
const hpNativePreviousReceiver=window.__fromNative;
window.__fromNative=message=>{
  let value=message;
  try{if(typeof value==='string')value=JSON.parse(value);}catch{return;}
  if(value?.type==='hp:integrations'){hpReceiveIntegrations(value);return;}
  return hpNativePreviousReceiver?.(message);
};
const hpNativePreviousEntry=hpAccountEntry;
hpAccountEntry=m=>{hpNativePreviousEntry(m);hpUpdateAccountCards(m);};
function hpNativeSheet(title,contents,bind){
  const opener=document.activeElement;
  sheet(`<h2 id="hp-native-title" tabindex="-1">${title}</h2>${contents}<p id="hp-native-error" role="alert" class="sub"></p><button id="hp-native-close" class="btn ghost block">${t('close')}</button>`,panel=>{
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','hp-native-title');
    $('#hp-native-close',panel).onclick=()=>{closeSheet();if(opener?.isConnected)opener.focus();};
    panel.onkeydown=event=>{
      if(event.key==='Escape'){event.preventDefault();$('#hp-native-close',panel).click();}
      if(event.key==='Tab'){
        const controls=[...panel.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)')].filter(el=>el.getClientRects().length);
        const i=controls.indexOf(document.activeElement);
        if(event.shiftKey&&i<=0){event.preventDefault();controls.at(-1)?.focus();}
        else if(!event.shiftKey&&(i===controls.length-1||i<0)){event.preventDefault();controls[0]?.focus();}
      }
    };
    bind(panel);$('#hp-native-title',panel).focus({preventScroll:true});
  });
}
async function hpIntegrationRun(panel,button,task){
  if(button.disabled||panel.querySelector('[aria-busy="true"]'))return;
  button.disabled=true;const status=$('#hp-native-error',panel);if(status)status.textContent='';
  button.setAttribute('aria-busy','true');
  try{await task();}catch(error){if(status?.isConnected)status.textContent=hpIntegrationError(error.message);}
  finally{if(button.isConnected){button.disabled=false;button.removeAttribute('aria-busy');if(button.id==='hp-buy-monthly')hpUpdateProDetails();}}
}

const hpPreviousProInfo=hpOpenProInfo;
hpOpenProInfo=opener=>{
  hpPreviousProInfo(typeof opener?.focus==='function'?opener:document.activeElement);
  const panel=$('.hp-pro-sheet'),billing=hpNativeStatus.billing;
  hpSelectedProPlan='monthly';
  $('.hp-pro-price',panel).outerHTML=`<div class="hp-pro-plans" role="radiogroup" aria-label="${hpText('Billing period','فترة الاشتراك')}">
    ${['monthly','yearly'].map(key=>`<button type="button" role="radio" aria-checked="${key==='monthly'}" class="hp-pro-plan" data-pro-plan="${key}">
      <span class="hp-pro-period">${key==='monthly'?hpText('Monthly','شهري'):hpText('Yearly','سنوي')}</span>
      <bdi class="hp-pro-amount">—</bdi>
      <span class="hp-pro-plan-term hp-pro-preview-label" hidden></span>
      <span class="hp-pro-plan-term">${key==='monthly'?hpText('Billed each month','تُحصّل شهريًا'):hpText('Billed in full each year','تُحصّل كاملةً كل سنة')}</span>
      ${key==='yearly'?'<span id="hp-yearly-saving" class="hp-pro-saving" hidden></span>':''}
    </button>`).join('')}</div>`;
  $('.hp-pro-comparison caption',panel).textContent=hpText('Free and Pro','مجاني وPro');
  $('#hp-pro-availability',panel).textContent=billing.active||hpNativeStatus.team?.active
    ?hpText('Pro is active. Your saved progress is preserved.','خطة Pro فعّالة. تقدمك المحفوظ محفوظ.')
    :hpText('Monthly, automatically renewing unless cancelled. Apple shows the final localized price before confirmation. If the store is unavailable, existing offline access stays unchanged.','اشتراك شهري يتجدد تلقائيًا ما لم يُلغَ. تعرض Apple السعر المحلي النهائي قبل التأكيد. إذا تعذّر الاتصال بالمتجر فلن يتغيّر وصولك الحالي دون اتصال.');
  $('#hp-pro-close',panel).insertAdjacentHTML('beforebegin',`
    <div class="col" style="gap:8px">
      <p class="sub" id="hp-renewal-note">${hpText('Monthly subscription. Payment is charged to your Apple account. It renews automatically unless cancelled at least 24 hours before the period ends. Manage or cancel in iPhone Settings → your name → Subscriptions. Apple confirms the localized price before payment.','اشتراك شهري. تُحصّل الدفعة من حساب Apple ويتجدد تلقائيًا ما لم يُلغَ قبل نهاية الفترة بـ24 ساعة على الأقل. للإدارة أو الإلغاء: إعدادات الآيفون ← اسمك ← الاشتراكات. تؤكد Apple السعر المحلي قبل الدفع.')}</p>
      <button class="btn block" id="hp-buy-monthly" ${billing.status!=='ready'||billing.active||hpNativeStatus.team?.active?'disabled':''}>${hpText('Subscribe monthly','اشترك شهريًا')}${billing.price?' · '+esc(billing.price):''}</button>
      <button class="btn ghost block" id="hp-restore">${hpText('Restore purchases','استعادة المشتريات')}</button>
      <button class="btn ghost block" id="hp-store-refresh">${hpText('Refresh store','تحديث المتجر')}</button>
      <button class="link" id="hp-manage-subscription">${hpText('Manage Apple subscriptions','إدارة اشتراكات Apple')}</button>
       <button class="link" id="hp-ar-subscription-status">${S.lang==='zh'?'阿拉伯语订阅状态':hpText('Arabic subscription status','حالة اشتراك العربية')}</button>
      <div class="row" style="flex-wrap:wrap;gap:12px"><button class="link" id="hp-pro-privacy">${t('privacy')}</button><button class="link" id="hp-pro-terms">${t('termsL')}</button></div>
      <p id="hp-native-error" role="alert" class="sub"></p>
    </div>`);
  $('#hp-buy-monthly',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-buy-monthly',panel),async()=>{
    const sku=hpSelectedProPlan==='yearly'?'pro_yearly':'pro_monthly';
    hpUpdateProDetails();
    const result=await hpNativeCall('purchase',{sku});
    if(result.cancelled){$('#hp-native-error',panel).textContent=hpText('Purchase cancelled. No access was changed.','أُلغي الشراء. لم يتغير الوصول.');return;}
    if(result.pending){panel.dataset.pendingPurchase='true';$('#hp-native-error',panel).textContent=hpText('Purchase is awaiting Apple approval. Pro will unlock only after the purchase is confirmed. Do not buy again while it is pending.','الشراء بانتظار موافقة Apple. لن تُفتح Pro إلا بعد تأكيد الشراء. لا تكرر الشراء أثناء الانتظار.');return;}
    $('#hp-native-error',panel).textContent=result.active?hpText('Pro is active. Enjoy your next lesson.','خطة Pro فعّالة. استمتع بدرسك التالي.'):hpText('No active Pro entitlement was confirmed. Retry Restore purchases later.','لم يُؤكّد استحقاق Pro فعّال. حاول استعادة المشتريات لاحقًا.');
  });
  $('#hp-restore',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-restore',panel),async()=>{
    const result=await hpNativeCall('restore');
    $('#hp-native-error',panel).textContent=result.active?hpText('Your Pro access was restored.','استُعيد وصولك إلى Pro.'):hpText('No active Pro subscription was found for this Apple account.','لم يُعثر على اشتراك Pro فعّال لحساب Apple هذا.');
  });
  $('#hp-store-refresh',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-store-refresh',panel),async()=>{
    await hpNativeCall('store:refresh');closeSheet();hpOpenProInfo(opener);
  });
  $('#hp-manage-subscription',panel).onclick=()=>openUrl('https://apps.apple.com/account/subscriptions');
  $('#hp-ar-subscription-status',panel).onclick=()=>{closeSheet();hpOpenArabicPro();};
  $('#hp-pro-privacy',panel).onclick=()=>{closeSheet();hpShowLegal('privacy');};
  $('#hp-pro-terms',panel).onclick=()=>{closeSheet();hpShowLegal('terms');};
  for(const card of panel.querySelectorAll('[data-pro-plan]')){
    card.onclick=()=>{hpSelectedProPlan=card.dataset.proPlan;$('#hp-native-error',panel).textContent='';hpUpdateProDetails();};
    card.onkeydown=event=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
      event.preventDefault();
      const key=event.key==='Home'?'monthly':event.key==='End'?'yearly':hpSelectedProPlan==='monthly'?'yearly':'monthly';
      const next=$(`[data-pro-plan="${key}"]`,panel);if(next&&!next.disabled){next.click();next.focus();}
    };
  }
  if(billing.reason)$('#hp-native-error',panel).textContent=hpIntegrationError(billing.reason);
  hpUpdateProDetails();
};
paywall=()=>hpOpenProInfo(document.activeElement);
restorePurchases=()=>hpNativeCall('restore');
purchase=sku=>['pro_monthly','pro_yearly'].includes(sku)?hpNativeCall('purchase',{sku}):Promise.reject(Error('product-unavailable'));

// Replace the archive's pressure/microphone copy with gentle, truthful reminders.
pushPlan=()=>{
  const n=nset();if(!n.on)return [];
  const [hour,minute]=n.time.split(':').map(Number),items=[];
  if(n.cats.reminder)items.push({id:'daily',repeat:'daily',hour,minute,title:'Hanzi Path · مسار هانزي',body:hpText('A short Mandarin lesson is ready whenever you are.','درس قصير في المندرينية بانتظارك عندما تكون مستعدًا.')});
  if(S.hpReviewReminders===true&&dueIds().length)items.push({id:'review',at:new Date(Date.now()+86400_000).toISOString(),title:hpText('Word review','مراجعة الكلمات'),body:hpText('Revisit a few words at your own pace.','راجع بضع كلمات بالوتيرة التي تناسبك.')});
  return items.concat(S.hpFestivalReminders===true&&typeof festItems==='function'?festItems():[]).slice(0,30);
};
function hpOpenReminders(){
  hpNativeSheet(hpText('Study reminders','تذكيرات الدراسة'),`<p>${hpText('Optional local notifications. No push token is uploaded. Enable only if you want a reminder; you can turn it off anytime.','إشعارات محلية اختيارية. لا يُرفع رمز إشعارات. فعّلها فقط إذا أردت تذكيرًا، ويمكنك إيقافها في أي وقت.')}</p>
    <p id="hp-reminder-status" role="status">${hpText('Checking permission…','جارٍ فحص الإذن…')}</p>
    <label>${hpText('Daily reminder time','وقت التذكير اليومي')}<input class="search" type="time" id="hp-reminder-time" value="${esc(nset().time)}"></label>
    <label class="hp-reminder-choice"><input type="checkbox" id="hp-review-reminders" ${S.hpReviewReminders===true?'checked':''}>${hpText('Include a word-review reminder','تضمين تذكير بمراجعة الكلمات')}</label>
    <label class="hp-reminder-choice"><input type="checkbox" id="hp-festival-reminders" ${S.hpFestivalReminders===true?'checked':''}>${hpText('Include my calendar’s festival reminders','تضمين تذكيرات مهرجانات تقويمي')}</label>
    <button class="btn block" id="hp-reminder-enable">${hpText('Enable notifications','تفعيل الإشعارات')}</button>
    <button class="btn ghost block" id="hp-reminder-save">${hpText('Save reminder','حفظ التذكير')}</button>
    <button class="btn ghost block" id="hp-reminder-off">${hpText('Turn reminders off','إيقاف التذكيرات')}</button>
    <button class="link" id="hp-notification-settings">${hpText('Open iPhone Settings','فتح إعدادات الآيفون')}</button>`,panel=>{
      const status=$('#hp-reminder-status',panel);
      const show=result=>{if(status.isConnected)status.textContent=result.enabled?hpText('Reminders are on.','التذكيرات مفعّلة.'):hpText('Reminders are off.','التذكيرات متوقفة.');};
      void hpNativeCall('notify:status').then(show,error=>{if(status.isConnected)status.textContent=hpIntegrationError(error.message);});
      const configure=async enabled=>{
        const time=$('#hp-reminder-time',panel).value;
        if(!/^\d{2}:\d{2}$/.test(time))throw Error('invalid-reminders');
        const before=JSON.parse(JSON.stringify(nset()));
        const oldReview=S.hpReviewReminders,oldFestivals=S.hpFestivalReminders;
        const review=$('#hp-review-reminders',panel).checked,festivals=$('#hp-festival-reminders',panel).checked;
        S.notif.time=time;S.notif.on=enabled;S.notif.cats.reminder=true;
        S.hpReviewReminders=review;S.hpFestivalReminders=festivals;
        const items=pushPlan(),next=JSON.parse(JSON.stringify(S.notif));
        S.notif=before;S.hpReviewReminders=oldReview;S.hpFestivalReminders=oldFestivals;
        const result=await hpNativeCall('notify:configure',{enabled,items});
        if(!hpReplacingProgress){S.notif=next;S.hpReviewReminders=review;S.hpFestivalReminders=festivals;save();}
        show(result);
      };
      $('#hp-reminder-enable',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-reminder-enable',panel),async()=>{
        const result=await hpNativeCall('notify:permission');
        if(!result.granted)throw Error(result.canAskAgain?'notification-permission':'notification-settings');
        await configure(true);
      });
      $('#hp-reminder-save',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-reminder-save',panel),()=>configure(true));
      $('#hp-reminder-off',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-reminder-off',panel),()=>configure(false));
      $('#hp-notification-settings',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-notification-settings',panel),()=>hpNativeCall('device:settings'));
    });
}
enablePush=hpOpenReminders;
scheduleNative=()=>{if(RN)RN.postMessage(JSON.stringify({type:'notify:schedule',enabled:nset().on===true,items:pushPlan()}));};
function hpOpenCloud(){
  hpNativeSheet(hpText('Cloud backup','النسخة السحابية'),`<p>${hpText('Sign-in does not upload automatically. Inspect your backup, then explicitly choose whether to replace the cloud copy or restore it. Restoring replaces local progress; export a progress code first. Purchases never come from a cloud backup.','لا يرفع تسجيل الدخول تقدمك تلقائيًا. افحص نسختك ثم اختر صراحةً استبدال النسخة السحابية أو استعادتها. الاستعادة تستبدل التقدم المحلي؛ صدّر رمز تقدم أولًا. لا تمنح النسخة السحابية مشتريات.')}</p>
    <p id="hp-cloud-status" role="status">${hpText('No backup inspected.','لم تُفحص نسخة احتياطية.')}</p>
    <button class="btn block" id="hp-cloud-inspect">${hpText('Inspect my cloud backup','فحص نسختي السحابية')}</button>
    <button class="btn ghost block" id="hp-cloud-backup" disabled>${hpText('Replace cloud with this device','استبدال السحابة ببيانات هذا الجهاز')}</button>
    <button class="btn ghost block" id="hp-cloud-restore" disabled>${hpText('Replace local progress from cloud','استبدال التقدم المحلي من السحابة')}</button>`,panel=>{
      let inspectedEpoch=null;
      $('#hp-cloud-inspect',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-cloud-inspect',panel),async()=>{
        const result=await hpNativeCall('cloud:inspect');if(!panel.isConnected)return;
        inspectedEpoch=result.epoch;
        $('#hp-cloud-status',panel).textContent=result.exists?hpText(`Cloud backup: ${result.xp} XP. Choose a replacement direction below.`,`النسخة السحابية: ${result.xp} نقطة خبرة. اختر اتجاه الاستبدال أدناه.`):hpText('No backup yet. You can upload this device’s progress.','لا توجد نسخة بعد. يمكنك رفع تقدم هذا الجهاز.');
        $('#hp-cloud-backup',panel).disabled=false;$('#hp-cloud-restore',panel).disabled=!result.exists;
      });
      $('#hp-cloud-backup',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-cloud-backup',panel),async()=>{
        if(inspectedEpoch!==hpNativeStatus.epoch)throw Error('account-changed');
        await hpNativeCall('cloud:backup',{state:S});
        if(panel.isConnected){$('#hp-cloud-status',panel).textContent=hpText('Cloud backup saved.','حُفظت النسخة السحابية.');$('#hp-cloud-restore',panel).disabled=true;}
      });
      $('#hp-cloud-restore',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-cloud-restore',panel),async()=>{
        const result=await hpNativeCall('cloud:restore');
        if(result.epoch!==hpNativeStatus.epoch)throw Error('account-changed');
        const imported=hpMigrateCourseState(result.state,'release-2026-11'),keep={};
        FX_KEEP.forEach(key=>{delete imported[key];if(S[key]!==undefined)keep[key]=S[key];});
        const next=Object.assign(hpFreshState(),imported,keep);
        if(!['en','ar','zh'].includes(next.lang))next.lang=S.lang;
        if(!await hpReplaceProgress(next,{element:$('#hp-cloud-restore',panel)}))throw Error('save-failed');
        closeSheet();applyTheme();applyPy();render();toast(hpText('Cloud progress restored.','استُعيد التقدم من السحابة.'));
      });
    });
}
function hpOpenTeam(){
  hpNativeSheet(hpText('Team and class','الفريق والفصل'),`<p>${hpText('Join only with a code from your organisation. Its administrator can see your progress summary: XP, streak, level, words and certificates—not individual answers. Joining authorizes sharing that summary.','انضم فقط برمز من جهتك. يستطيع مسؤولها رؤية ملخص تقدمك: الخبرة والسلسلة والمستوى والكلمات والشهادات، وليس إجاباتك الفردية. الانضمام يوافق على مشاركة هذا الملخص.')}</p>
    <p id="hp-team-status" role="status">${hpNativeStatus.team?esc(hpNativeStatus.team.name):hpText('No verified membership.','لا توجد عضوية مؤكدة.')}</p>
    <label>${hpText('Organisation join code','رمز الانضمام للجهة')}<input id="hp-team-code" class="search" maxlength="10" dir="ltr" autocomplete="off" autocapitalize="characters"></label>
    <button class="btn block" id="hp-team-join">${hpText('Join with code','الانضمام بالرمز')}</button>
    <button class="btn ghost block" id="hp-team-share">${hpText('Update my progress summary','تحديث ملخص تقدمي')}</button>
    <button class="btn ghost block" id="hp-team-leave">${hpText('Leave this team','مغادرة هذا الفريق')}</button>`,panel=>{
      const show=text=>{if(panel.isConnected)$('#hp-team-status',panel).textContent=text;};
      $('#hp-team-join',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-team-join',panel),async()=>{
        const result=await hpNativeCall('org:call',{action:'join',payload:{code:$('#hp-team-code',panel).value}});
        show(result.team?.active?hpText('Your organisation membership is active.','عضويتك في الجهة فعّالة.'):hpText('Membership response received, but no active seat was verified.','وصل رد العضوية، لكن لم يُؤكّد مقعد فعّال.'));
      });
      $('#hp-team-share',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-team-share',panel),async()=>{await hpNativeCall('org:push',{summary:teamSummary()});show(hpText('Progress summary updated.','حُدّث ملخص التقدم.'));});
      $('#hp-team-leave',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-team-leave',panel),async()=>{await hpNativeCall('org:call',{action:'leave'});show(hpText('You left the team.','غادرت الفريق.'));});
    });
}
teamSheet=hpOpenTeam;
teamCall=(action,payload)=>hpNativeCall('org:call',{action,payload});
accountSheet=signIn=signOut=deleteAccount=()=>hpOpenAccount(document.activeElement);
syncNow=()=>hpOpenCloud();
function hpOpenWidget(){
  hpNativeSheet(hpText('Daily word widget','أداة الكلمة اليومية'),`<p>${hpText('On iPhone, touch and hold the Home Screen, choose Edit → Add Widget, then Hanzi Path. The widget shows a word, your study streak and an upcoming festival. It updates when you open or leave the app; iOS controls refresh timing.','على الآيفون، اضغط مطولًا على الشاشة الرئيسية، ثم تعديل ← إضافة أداة، واختر مسار هانزي. تعرض الأداة كلمة وسلسلة تعلّمك ومهرجانًا قادمًا. تتحدث عند فتح التطبيق أو مغادرته؛ يتحكم iOS في توقيت التحديث.')}</p>
    <button class="btn block" id="hp-widget-update">${hpText('Update widget now','تحديث الأداة الآن')}</button><p id="hp-widget-status" role="status"></p>`,panel=>{
      $('#hp-widget-update',panel).onclick=()=>hpIntegrationRun(panel,$('#hp-widget-update',panel),async()=>{await hpNativeCall('widget',{data:widgetData()});if(panel.isConnected)$('#hp-widget-status',panel).textContent=hpText('Widget data updated. Add it from the iPhone Home Screen.','حُدّثت بيانات الأداة. أضفها من شاشة الآيفون الرئيسية.');});
    });
}
const hpNativePreviousProfile=SCREENS.me;
SCREENS.me=(m,a)=>{
  hpNativePreviousProfile(m,a);
  const tools=document.createElement('section');tools.className='hp-native-tools';
  tools.innerHTML=`<h2>${hpText('Connected learning','تعلّم متصل')}</h2><div class="hp-native-grid">
    ${[['reminders','review',hpText('Reminders','التذكيرات')],['cloud','progress',hpText('Cloud backup','النسخة السحابية')],['team','support',hpText('Team and class','الفريق والفصل')],['widget','home',hpText('Daily widget','الأداة اليومية')],['inbox','review',hpText('Learning inbox','صندوق التعلّم')]].map(([id,icon,label])=>`<button class="btn ghost" id="hp-native-${id}">${hpIcon(icon)}<span>${label}</span></button>`).join('')}</div>`;
  $('#rz',m).closest('.hp-profile-tools')?.before(tools);
  if(!tools.isConnected)$('#rz',m).before(tools);
  for(const [id,open] of Object.entries({reminders:hpOpenReminders,cloud:hpOpenCloud,team:hpOpenTeam,widget:hpOpenWidget,inbox:()=>{
    inboxSheet();const button=$('#ns');if(button)button.onclick=()=>{closeSheet();hpOpenReminders();};
  }}))$('#hp-native-'+id,tools).onclick=open;
};
const hpNativePreviousHome=SCREENS.home;
SCREENS.home=(m,a)=>{hpNativePreviousHome(m,a);widgetPush();};
const hpNativePreviousHelp=SCREENS.help;
SCREENS.help=(m,a)=>{
  hpNativePreviousHelp(m,a);
  const button=$('#hp-help-pro',m);
  if(button){
    button.textContent=hpText('View Pro and restore purchases','عرض Pro واستعادة المشتريات');
    button.previousElementSibling.textContent=hpText('Monthly Pro uses Apple’s localized price and verified access. Open Connected learning in your profile for optional reminders, cloud backup, teams and the iOS widget.','تستخدم خطة Pro الشهرية سعر Apple المحلي ووصولًا مؤكّدًا. افتح التعلّم المتصل في ملفك للتذكيرات والنسخ السحابي والفرق وأداة iOS الاختيارية.');
  }
};
FAQ[1]=['ما المتاح مجانًا؟','What stays free?','يبقى HSK 1 والألعاب الأساسية مجانية. لا يتغيّر الوصول الحالي دون اتصال إذا تعذّر كتالوج المتجر.','HSK 1 and core games stay free. Existing offline access is unchanged if the store catalogue is unavailable.'];
FAQ[2]=['ما مزايا Pro؟','What does Pro include?','دروس HSK 2–6 والقواعد المتقدمة باشتراك شهري أو سنوي بالمزايا نفسها. تعرض Apple السعر المحلي الكامل قبل التأكيد، ويمكنك استعادة مشترياتك. لا تُباع تجربة مجانية أو عملات مدفوعة هنا.','HSK 2–6 lessons and advanced grammar with the same benefits on monthly or yearly billing. Apple shows the full localized price before confirmation, and you can restore purchases. No free trial or paid coins are sold here.'];
FAQ.push(['كيف أستخدم الميزات المتصلة؟','How do I use connected features?','من الملف الشخصي افتح التعلّم المتصل. التذكيرات بإذن صريح، والنسخ والاستعادة السحابيان يدويان، والفرق تتطلب حسابًا ورمز جهة صالحًا. تتطلب الأداة نسخة iOS الموقّعة المتضمنة امتدادها.','Open Connected learning in your profile. Reminders require permission; cloud backup and restore are manual; teams require sign-in and a valid organisation code. The widget needs a signed iOS build containing its extension.']);
