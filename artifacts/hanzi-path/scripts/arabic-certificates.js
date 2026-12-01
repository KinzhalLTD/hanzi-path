// Reuses the app's acknowledged progress storage and native PNG share boundary.
// Learner-entered certificate names stay in this preview only, not cloud quests.
function hpArCertificates(){return hpArCertificateModels(hpArProgress(),hpArData(),hpArExtraData().cards);}
function hpArCertificateDisclaimer(){
  return tx('شهادة إنجاز داخل التطبيق، وليست شهادة كفاءة لغوية معتمدة.',
    'An in-app learning achievement, not an accredited proficiency certificate.',
    '应用内学习成就证书，并非经认证的语言能力证明。');
}
SCREENS.arcertificates=m=>{
  const items=hpArCertificates(),earned=items.filter(c=>c.eligible),claimed=items.filter(c=>c.issued);
  const text=(ar,en,zh)=>esc(tx(ar,en,zh));
  m.innerHTML=`<section class="hp-ar-cert-page"><header class="hp-ar-cert-head"><span class="hp-ar-cert-symbol" aria-hidden="true">ع</span><div><p>${text('مساحة إنجازك','Your achievements','学习成就')}</p><h1>${text('شهادات العربية','Arabic certificates','阿拉伯语证书')}</h1></div><b dir="ltr">${claimed.length} / ${items.length}</b></header>
    <p class="hp-ar-cert-intro">${text('تُنشأ شهادتك هنا من تقدّمك المحفوظ. أضف اسمك ثم احفظ الصورة أو شاركها.','Generate a certificate here from saved progress. Add your name, then save or share the image.','根据已保存的学习进度，在应用内生成证书。填写姓名后即可保存或分享图片。')}</p>
    <div class="hp-ar-cert-summary"><span>${text('إنجازات مؤهلة','Eligible milestones','已达成里程碑')} <b>${earned.length}</b></span><span>${text('شهادات صادرة','Issued certificates','已生成证书')} <b>${claimed.length}</b></span><button type="button" class="hp-ar-cert-text" data-ar-cert-sample>${text('معاينة التصميم','Preview design','预览设计')}</button></div>
    <p class="hp-ar-cert-disclaimer" role="note">${esc(hpArCertificateDisclaimer())}</p><div class="hp-ar-cert-list">${items.map(c=>{
      const pct=c.total?Math.min(100,Math.round(c.current/c.total*100)):0;
      return `<article class="hp-ar-cert-card ${c.eligible?'is-earned':''}"><div class="hp-ar-cert-card-top"><div><h2 lang="ar" dir="rtl">${esc(c.ar)}</h2><p lang="zh-Hans" dir="ltr">${esc(c.zh)}</p></div><span class="hp-ar-cert-status">${c.issued?text('صادرة','Issued','已生成'):c.eligible?text('جاهزة','Ready','可生成'):text('قيد التعلّم','In progress','学习中')}</span></div>
        <div class="hp-ar-cert-progress"><progress max="${Math.max(1,c.total)}" value="${c.current}" aria-label="${esc(tx(c.ar,c.en,c.zh))}"></progress><b dir="ltr">${c.current} / ${c.total}</b></div>
        <button type="button" class="hp-ar-cert-action ${c.eligible?'is-primary':''}" data-ar-cert-id="${c.id}">${c.issued?text('عرض ومشاركة','View and share','查看并分享'):c.eligible?text('إنشاء شهادتي','Generate my certificate','生成我的证书'):text('متابعة التعلّم','Continue learning','继续学习')}</button><p class="hp-ar-cert-save-status" role="status"></p></article>`;
    }).join('')}</div></section>`;
  $('[data-ar-cert-sample]',m).onclick=()=>hpArCertificateSheet(items[0],true);
  $$('[data-ar-cert-id]',m).forEach(button=>button.onclick=()=>{
    const item=hpArCertificates().find(c=>c.id===button.dataset.arCertId);
    if(!item)return;
    if(!item.eligible)return go(item.route);
    if(item.issued)return hpArCertificateSheet(item);
    hpArCertificateIssue(m,item,button);
  });
};
function hpArCertificateIssue(m,item,button){
  if(S.course!=='ar'||hpReplacingProgress||!hpArCertificates().find(c=>c.id===item.id)?.eligible)return;
  const draft=hpArDraft(),progress=draft.courseProgress.ar,epoch=hpArEpoch;
  if(!progress.certificates.includes(item.id))progress.certificates.push(item.id);
  progress.quests['certificate:'+item.id]={done:true,issuedAt:new Date().toISOString()};
  const status=button.parentElement.querySelector('[role="status"]');
  let busy=false;
  const commit=async()=>{
    if(busy||epoch!==hpArEpoch||S.course!=='ar')return;
    busy=true;button.disabled=true;button.setAttribute('aria-busy','true');
    status.textContent=tx('جارٍ حفظ الشهادة…','Saving certificate…','正在保存证书…');
    let saved=false;
    try{saved=await hpReplaceProgress(draft,{element:button});}catch{saved=false;}
    if(epoch!==hpArEpoch||!m.isConnected)return;
    busy=false;button.disabled=false;button.removeAttribute('aria-busy');
    if(!saved){
      status.textContent=tx('تعذّر الحفظ. لم يتغيّر تقدّمك؛ أعد المحاولة.','Could not save. Progress is unchanged; retry.','保存失败，原有进度未改变，请重试。');
      button.textContent=tx('إعادة محاولة الحفظ','Retry save','重试保存');button.onclick=commit;return;
    }
    SCREENS.arcertificates(m);
    hpArCertificateSheet(hpArCertificates().find(c=>c.id===item.id));
  };
  void commit();
}
function hpArCertificateSheet(item,sample=false){
  if(!sample&&(!item?.eligible||!item.issued))return;
  const T=(a,e,z)=>esc(tx(a,e,z));
  const heading=sample?tx('معاينة الشهادة','Certificate preview','证书预览'):tx('شهادتك جاهزة','Your certificate','你的证书');
  sheet(`<section class="hp-ar-cert-sheet"><div class="hp-ar-cert-sheet-head"><h2>${esc(heading)}</h2><button type="button" class="hp-ar-cert-text" id="hp-ar-cert-close">${T('إغلاق','Close','关闭')}</button></div>
    <div class="hp-ar-cert-preview"><img id="hp-ar-cert-image" alt="${T('شهادة إنجاز تعلّم العربية','Arabic learning achievement certificate','阿拉伯语学习成就证书')}"></div>
    <label class="hp-ar-cert-name">${T('الاسم على الشهادة','Name on certificate','证书姓名')}<input id="hp-ar-cert-name" type="text" maxlength="100" autocomplete="name" dir="auto" value="${esc(hpArCertificateName(S.user?.name||''))}" placeholder="${T('اكتب اسمك','Enter your name','请输入姓名')}"></label>
    <p role="status" id="hp-ar-cert-status"></p><p class="hp-ar-cert-disclaimer">${esc(hpArCertificateDisclaimer())}</p>
    ${sample?`<p>${T('نموذج فقط. أكمل إنجازًا لإنشاء شهادة قابلة للمشاركة.','Preview only. Complete a milestone to generate a shareable certificate.','仅供预览。完成里程碑后可生成并分享证书。')}</p>`:`<div class="hp-ar-cert-export"><button type="button" class="hp-ar-cert-action is-primary" id="hp-ar-cert-share" disabled>${T('مشاركة الشهادة','Share certificate','分享证书')}</button><button type="button" class="hp-ar-cert-action" id="hp-ar-cert-download" disabled>${T('حفظ صورة PNG','Save PNG image','保存 PNG 图片')}</button></div>`}
    <button type="button" class="hp-ar-cert-text" id="hp-ar-cert-render" hidden>${T('إعادة إنشاء المعاينة','Retry preview','重试预览')}</button></section>`,panel=>{
    const image=$('#hp-ar-cert-image',panel),input=$('#hp-ar-cert-name',panel),status=$('#hp-ar-cert-status',panel);
    const share=$('#hp-ar-cert-share',panel),download=$('#hp-ar-cert-download',panel),retry=$('#hp-ar-cert-render',panel);
    let version=0,canvas=null,blob=null,busy=false,debounce;
    const disable=value=>{if(share)share.disabled=value;if(download)download.disabled=value;};
    const renderPreview=async()=>{
      const current=++version;disable(true);retry.hidden=true;
      status.textContent=tx('جارٍ إنشاء الشهادة على جهازك…','Preparing certificate on your device…','正在设备上生成证书…');
      try{
        const cv=await hpArCertificateCanvas(item,hpArCertificateName(input.value),{sample,learner:S.cid});
        const file=await new Promise((resolve,reject)=>cv.toBlob(value=>value?resolve(value):reject(Error('png-unavailable')),'image/png'));
        if(current!==version||!panel.isConnected)return;
        canvas=cv;blob=file;image.src=cv.toDataURL('image/png');
        status.textContent=!sample&&!hpArCertificateName(input.value)
          ?tx('أضف اسمك لتفعيل الحفظ والمشاركة.','Add your name to enable saving and sharing.','填写姓名后即可保存或分享。'):'';
        disable(busy||!hpArCertificateName(input.value));
      }catch{
        if(current!==version||!panel.isConnected)return;
        canvas=null;blob=null;status.textContent=tx('تعذّر إنشاء المعاينة. حاول مجددًا.','Could not create the preview. Try again.','无法生成预览，请重试。');retry.hidden=false;
      }
    };
    input.oninput=()=>{version++;disable(true);clearTimeout(debounce);debounce=setTimeout(renderPreview,180);};
    retry.onclick=renderPreview;
    $('#hp-ar-cert-close',panel).onclick=()=>{clearTimeout(debounce);version++;closeSheet();};
    const exportImage=async(mode)=>{
      if(busy||!canvas||!blob||!hpArCertificateName(input.value))return;
      busy=true;input.disabled=true;disable(true);
      const text=tx('أنجزت «'+item.ar+'» في تعلّم العربية عبر Hanzi Path.','I earned “'+item.en+'” while learning Arabic in Hanzi Path.','我在 Hanzi Path 阿拉伯语学习中取得了“'+item.zh+'”成就。');
      try{
        if(RN){
          const result=await native('share',{text,image:canvas.toDataURL('image/png')});
          if(!result?.ok)throw Error('share-unavailable');
          status.textContent=tx('فُتحت خيارات المشاركة والحفظ.','Sharing and saving options opened.','已打开分享与保存选项。');
        }else{
          const file=new File([blob],item.id+'.png',{type:'image/png'});
          if(mode==='share'&&navigator.canShare?.({files:[file]})){
            await navigator.share({files:[file],text});status.textContent='';
          }else{
            const url=URL.createObjectURL(blob),a=document.createElement('a');
            a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
            status.textContent=tx('طُلِب حفظ الصورة. يمكنك مشاركتها من التنزيلات.','Image download requested. You can share it from Downloads.','已请求下载图片，可从下载列表分享。');
          }
        }
      }catch(error){
        status.textContent=error?.name==='AbortError'?tx('أُلغيت المشاركة؛ شهادتك محفوظة.','Sharing cancelled; your certificate is still saved.','已取消分享，证书仍已保存。'):
          tx('تعذّرت المشاركة أو الحفظ. حاول مجددًا.','Could not share or save. Try again.','分享或保存失败，请重试。');
      }finally{busy=false;if(panel.isConnected){input.disabled=false;disable(!canvas||!blob||!hpArCertificateName(input.value));}}
    };
    if(share)share.onclick=()=>exportImage('share');
    if(download)download.onclick=()=>exportImage('download');
    void renderPreview();
  });
}
