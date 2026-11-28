// A progress import/reset is a replacement, not an ordinary best-effort save.
// Keep the current in-memory state until durable storage acknowledges the new one.
var hpReplacingProgress=false;
async function hpReplaceProgress(next,{clearBackup=false,resetNative=false,element=null}={}) {
  if(hpReplacingProgress || hpBrowserLoadFailed) return false;
  hpReplacingProgress=true;
  const app=$('#app'), wasInert=app.inert;
  const block=event=>{
    if(event.type==='click' || event.key==='Escape') {event.preventDefault();event.stopImmediatePropagation();}
  };
  app.inert=true;
  element?.setAttribute('aria-busy','true');
  document.addEventListener('click',block,true);
  document.addEventListener('keydown',block,true);
  try{
    if(RN){
      if(!window.__hanziHydrated) return false;
      const result=await native('save',{state:next,clearBackup,resetNative});
      if(result?.ok!==true) return false;
    }else{
      localStorage.setItem(KEY,JSON.stringify(next));
      if(clearBackup) localStorage.removeItem(KEY+':before-release-merge');
    }
    S=next;
    hpLocalOnly();
    if(typeof hpReceiveIntegrations==='function')hpReceiveIntegrations(hpNativeStatus);
    return true;
  }catch(e){return false;}
  finally{
    app.inert=wasInert;
    element?.removeAttribute('aria-busy');
    document.removeEventListener('click',block,true);
    document.removeEventListener('keydown',block,true);
    hpReplacingProgress=false;
  }
}
async function hpRestoreProgressCode(element) {
  const button=$('#dgo',element), label=button.textContent;
  let next;
  try{
    const imported=hpDecodeProgressCode($('#dtx',element).value);
    const keep={};
    FX_KEEP.forEach(key=>{delete imported[key];if(S[key]!==undefined) keep[key]=S[key];});
    next=Object.assign(hpFreshState(),imported,keep);
    if(!['en','ar','zh'].includes(next.lang)) next.lang=S.lang;
  }catch(e){toast(hpText('That code is not valid','الرمز غير صالح'));return;}
  button.disabled=true;
  button.textContent=hpText('Restoring progress…','جارٍ استعادة التقدّم…');
  if(await hpReplaceProgress(next,{element})){
    applyTheme();applyPy();closeSheet();go('home');
    toast(hpText('Progress restored','استُعيد التقدّم'));
  }else{
    button.disabled=false;button.textContent=label;
    toast(hpText('Could not save the imported progress. Free storage and try again.','تعذّر حفظ التقدّم المستورد. وفّر مساحة تخزين ثم حاول مجددًا.'));
  }
}
async function hpResetProgressPart(update,button,done=()=>{}) {
  if(hpReplacingProgress) return;
  const previous=S,label=button.textContent;
  let next;
  hpHoldWrites++;
  try{S=JSON.parse(JSON.stringify(previous));update();next=S;}
  catch(e){toast(hpText('This reset could not be prepared. Your progress was not changed.','تعذّر تجهيز إعادة الضبط. لم يتغيّر تقدّمك.'));return;}
  finally{S=previous;hpHoldWrites--;}
  button.disabled=true;button.textContent=hpText('Saving…','جارٍ الحفظ…');
  if(await hpReplaceProgress(next,{clearBackup:true,element:button})){
    button.textContent='✔';done();toast(hpText('Reset saved','حُفظت إعادة الضبط'));
  }else{
    button.disabled=false;button.textContent=label;
    toast(hpText('Could not save the reset. Please try again.','تعذّر حفظ إعادة الضبط. حاول مجددًا.'));
  }
}
// WKWebView/file contexts and browser permissions may deny Clipboard API access.
// Never claim success or put a whole save code in a disappearing toast.
copyText=async text=>{
  const value=String(text);
  try{
    await navigator.clipboard.writeText(value);
    toast(hpText('Copied','نُسخ'));
    return;
  }catch(e){}
  const isProgress=value.startsWith('HP1:');
  const heading=isProgress?hpText('Your progress code','رمز تقدّمك'):hpText('Copy this text','انسخ هذا النص');
  sheet(`<h2>${heading}</h2>
    <p>${hpText('Automatic copy is unavailable here. Select the text, then use your device’s Copy action.','النسخ التلقائي غير متاح هنا. حدّد النص ثم استخدم أمر النسخ على جهازك.')}</p>
    <textarea id="hp-export-code" class="search" rows="6" readonly dir="ltr" aria-label="${heading}" style="width:100%;min-width:0;overflow-wrap:anywhere"></textarea>
    <button class="btn ghost block" id="hp-select-code">${hpText('Select all text','حدّد النص كاملًا')}</button>
    ${RN && value.length<1499000?`<button class="btn ghost block" id="hp-share-code">${hpText('Share or copy with iOS','مشاركة أو نسخ عبر iOS')}</button>`:''}
    <button class="btn block" id="hp-export-close">${t('done')}</button>`,element=>{
    const input=$('#hp-export-code',element);
    input.value=value;
    $('#hp-select-code',element).onclick=()=>{input.focus();input.select();input.setSelectionRange(0,value.length);};
    $('#hp-share-code',element)?.addEventListener('click',()=>hpBridge('share',{text:value}));
    $('#hp-export-close',element).onclick=closeSheet;
  });
};
