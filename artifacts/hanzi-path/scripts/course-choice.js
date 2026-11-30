// Shared course selection and isolated progress. Never infer paid access from
// progress, fabricate completion or introduce a separate Arabic product.
function isZh(){return S.lang==='zh';}
function tx(ar,en,zh){
  if(arguments.length<3&&ar&&typeof ar==='object')return hpLegacyCultureText(ar,en);
  return isAr()?ar:isZh()?zh:en;
}
function hpActiveCourseProgress(){return S.course==='ar'?S.courseProgress.ar:S;}
function hpCourseTitle(){return tx('تعلّم العربية','Learn Arabic','学阿拉伯语');}
function hpCourseHome(){return S.course==='ar'?'arhome':'home';}
var hpCourseWriting=false;
async function hpChooseCourse(patch,element){
  if(hpCourseWriting)return false;
  if(patch.course!==undefined&&!['zh','ar'].includes(patch.course))return false;
  if(patch.lang!==undefined&&!['ar','en','zh'].includes(patch.lang))return false;
  if(patch.theme!==undefined&&!['light','dark'].includes(patch.theme))return false;
  if(patch.sound!==undefined&&typeof patch.sound!=='boolean')return false;
  hpCourseWriting=true;
  try{
    const next=hpNormalizeCourseState({...S,...patch});
    // Reuse the existing acknowledged replacement path: no UI success or
    // in-memory language/course change until native/disk storage confirms it.
    const ok=await hpReplaceProgress(next,{element});
    if(!ok){toast(tx('تعذّر حفظ الاختيار. حاول مجددًا.','Could not save your choice. Try again.','无法保存选择，请重试。'));return false;}
    if(patch.course!==undefined)NAV.stack=[];
    applyLang();applyTheme();
    return true;
  }finally{hpCourseWriting=false;}
}
function hpBindCourseView(m){
  if(['courseSettings','arhelp'].includes(route.name)){
    const license=document.createElement('button');license.className='btn ghost hp-course-font-license';
    license.textContent=tx('ترخيص الخط العربي','Arabic font license','阿拉伯语字体许可');
    license.onclick=()=>sheet(`<h2>Noto Naskh Arabic</h2><pre lang="en" dir="ltr" style="white-space:pre-wrap;overflow-wrap:anywhere">${esc(hpArabicFontLicense)}</pre><button class="btn block" id="hp-font-close">${t('close')}</button>`,
      panel=>{$('#hp-font-close',panel).onclick=closeSheet;});
    m.appendChild(license);
  }
  $$('[data-hp-course]',m).forEach(b=>b.onclick=async()=>{
    if(await hpChooseCourse({course:b.dataset.hpCourse},b))go(hpCourseHome());
  });
  $$('[data-hp-lang]',m).forEach(b=>b.onclick=async()=>{
    if(await hpChooseCourse({lang:b.dataset.hpLang},b))go('courseSettings');
  });
  $$('[data-hp-action]',m).forEach(b=>b.onclick=async()=>{
    const action=b.dataset.hpAction;
    if(action==='privacy'||action==='terms')return hpShowLegal(action);
    if(action==='account'||action==='profile')return hpOpenAccount(b);
    if(action==='support')return openUrl(LEGAL.support);
    if(action==='pro')return hpCoursePro(b);
    if(action==='theme'){
      if(await hpChooseCourse({theme:S.theme==='light'?'dark':'light'},b))render();
      return;
    }
    if(action==='sound'){
      if(await hpChooseCourse({sound:!S.sound},b))render();
      return;
    }
    const routes={home:hpCourseHome(),profile:'arme',review:'arreview',
      'course-settings':'courseSettings',help:'arhelp',certificates:'arcertificates',notifications:'arnotifications'};
    if(routes[action])go(routes[action]);
  });
}
function hpCoursePro(opener){
  // Never market unreviewed Arabic content as a completed public release.
  // Existing verified Pro is reused; no Arabic-only subscription is created.
  if(S.course!=='ar')return hpOpenProInfo(opener);
  sheet(`<h2>${tx('حول Pro','About Pro','关于 Pro')}</h2><p>${tx(
    'الحروف وأول خمس وحدات مجانية. يفتح Pro الحالي الموثّق بقية الوحدات والقواعد. محتوى العربية قيد المراجعة اللغوية قبل النشر؛ لا تشترك من أجل محتوى غير معتمد. خطتك ومزايا الصينية لم تتغير.',
    'The alphabet and first five units are free. Existing verified Pro unlocks the remaining units and grammar. Arabic content awaits language review before release; do not subscribe solely for unreviewed content. Your plan and Chinese benefits are unchanged.',
    '字母和前五个单元免费。现有且经过验证的 Pro 可解锁其余单元和语法。阿拉伯语内容仍待母语审校后发布，请勿仅为未审校内容订阅。现有订阅和中文权益不变。')}</p>
    <button class="btn block" id="hp-course-pro-current">${tx('عرض اشتراك Pro الحالي','View existing Pro subscription','查看现有 Pro 订阅')}</button>
    <button class="btn ghost block" id="hp-course-pro-close">${t('close')}</button>`,s=>{
      $('#hp-course-pro-current',s).onclick=()=>{closeSheet();hpOpenProInfo(opener);};
      $('#hp-course-pro-close',s).onclick=closeSheet;
    });
}
const hpCourseOriginalOnboard=SCREENS.onboard;
SCREENS.onboard=app=>{
  hpCourseOriginalOnboard(app);
  const zh=$('[data-l="zh"]',app);
  if(zh){
    zh.querySelector('.sub').textContent='为中文使用者学习现代标准阿拉伯语';
    zh.onclick=async()=>{
      if(await hpChooseCourse({lang:'zh',course:'ar'},zh))go('araccount');
    };
  }
};
const hpCourseOriginalMe=SCREENS.me;
SCREENS.me=(m,arg)=>{
  hpCourseOriginalMe(m,arg);
  const b=document.createElement('button');b.className='card row';b.id='hp-course-settings';
  b.textContent=tx('الدورة ولغة الواجهة','Course and interface language','课程与界面语言');
  b.onclick=()=>go('courseSettings');m.appendChild(b);
};
SCREENS.courseSettings=m=>{
  m.innerHTML=hpArabicCourseMarkup('settings');hpBindCourseView(m);
};
for(const [route,kind] of Object.entries({arhome:'home',arme:'me',arreview:'review',
  arhelp:'help',arcertificates:'certificates',arnotifications:'notifications',araccount:'account'})){
  SCREENS[route]=m=>{m.innerHTML=hpArabicCourseMarkup(kind);hpBindCourseView(m);};
}
const hpCourseBaseRender=render;
render=function(){
  S=hpNormalizeCourseState(S);
  document.documentElement.dataset.course=S.course;
  if(S.course!=='ar'||!S.lang){
    if(route.name.startsWith('ar'))route={name:'home'};
    return hpCourseBaseRender();
  }
  const mapping={home:'arhome',me:'arme',review:'arreview',help:'arhelp'};
  if(mapping[route.name])route={...route,name:mapping[route.name]};
  if(!['arhome','arme','arreview','arhelp','arcertificates','arnotifications','araccount','courseSettings',
    'arletters','arletter','arunit','arword','arlesson','argrammar','arpoint','arphonics','arsound'].includes(route.name))
    route={name:'arhome'};
  applyLang();applyTheme();
  const app=$('#app');app.replaceChildren();
  const m=document.createElement('main');m.className='screen hp-course-shell'+(route.name==='arlesson'?' hp-course-quiz':'');
  m.lang=isZh()?'zh-Hans':S.lang;m.dir=isAr()?'rtl':'ltr';
  app.appendChild(m);
  const header=document.createElement('header');header.className='hp-course-top';
  header.innerHTML=`<span class="hp-course-brand">HANZI PATH</span><span>${hpCourseTitle()}</span>`;
  if(route.name!=='arlesson')m.appendChild(header);
  const body=document.createElement('div');m.appendChild(body);
  (SCREENS[route.name]||SCREENS.arhome)(body,route.arg);
  if(route.name==='arlesson')return;
  const nav=document.createElement('nav');nav.className='tabbar hp-course-tabs';
  nav.setAttribute('aria-label',tx('التنقل','Navigation','导航'));
  const hpIc=typeof window.hpArIcon==='function'?window.hpArIcon:()=>'';
  nav.innerHTML=[['arhome',tx('الرئيسية','Home','首页'),'home'],['arreview',tx('المراجعة','Review','复习'),'review'],
    ['arme',tx('أنا','Me','我的'),'me'],['courseSettings',tx('الإعدادات','Settings','设置'),'settings']]
    .map(([name,label,ic])=>`<button class="tab" data-course-route="${name}" ${route.name===name?'aria-current="page"':''}>${hpIc(ic,'hp-course-tab-ic')}<span>${label}</span></button>`).join('');
  app.appendChild(nav);
  $$('[data-course-route]',nav).forEach(b=>b.onclick=()=>go(b.dataset.courseRoute));
};
const hpCourseBaseApplyLang=applyLang;
applyLang=function(){
  hpCourseBaseApplyLang();
  if(S.lang==='zh')document.documentElement.lang='zh-Hans';
};
