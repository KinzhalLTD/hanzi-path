// Shared course selection and isolated progress. Never infer paid access from
// progress or fabricate completion. Arabic billing has its own native boundary.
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
    const onboarding=route.name==='courseChoice';
    if(await hpChooseCourse({course:b.dataset.hpCourse},b))go(onboarding?'courseAccount':hpCourseHome());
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
    if(action==='music')return hpCourseMusicSheet();
    if(action==='sound'){
      if(await hpChooseCourse({sound:!S.sound},b))render();
      return;
    }
    const routes={home:hpCourseHome(),profile:'arme',review:'arreview',
      'course-settings':'courseSettings',help:'arhelp',certificates:'arcertificates',notifications:'arnotifications',
      legal:'hplegal',device:'hpdevice'};
    if(routes[action])go(routes[action]);
  });
}
function hpCoursePro(opener){
  if(S.course!=='ar')return hpOpenProInfo(opener);
  return hpOpenArabicPro(opener);
}
const hpCourseOriginalOnboard=SCREENS.onboard;
SCREENS.onboard=app=>{
  hpCourseOriginalOnboard(app);
  const zh=$('[data-l="zh"]',app);
  if(zh){
    zh.querySelector('.sub').textContent='选择中文或现代标准阿拉伯语课程';
    zh.onclick=async()=>{
      if(await hpChooseCourse({lang:'zh'},zh))go('courseChoice');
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
SCREENS.courseChoice=m=>{m.innerHTML=hpArabicCourseMarkup('choose');hpBindCourseView(m);};
SCREENS.courseAccount=m=>{m.innerHTML=hpArabicCourseMarkup('account');hpBindCourseView(m);};
for(const [route,kind] of Object.entries({arhome:'home',arme:'me',arreview:'review',
  arhelp:'help',arcertificates:'certificates',arnotifications:'notifications',araccount:'account'})){
  SCREENS[route]=m=>{m.innerHTML=hpArabicCourseMarkup(kind);hpBindCourseView(m);};
}
const hpCourseBaseRender=render;
render=function(){
  S=hpNormalizeCourseState(S);
  document.documentElement.dataset.course=S.course;
  if(['courseChoice','courseAccount'].includes(route.name)){
    applyLang();applyTheme();
    const m=document.createElement('main');m.className='screen hp-course-shell';
    m.lang=isZh()?'zh-Hans':S.lang;m.dir=isAr()?'rtl':'ltr';
    $('#app').replaceChildren(m);SCREENS[route.name](m);return;
  }
  if(S.course!=='ar'||!S.lang){
    if(route.name.startsWith('ar'))route={name:'home'};
    return hpCourseBaseRender();
  }
  const mapping={home:'arhome',me:'arme',review:'arreview',help:'arhelp'};
  if(mapping[route.name])route={...route,name:mapping[route.name]};
  if(!['arhome','arme','arreview','arhelp','arcertificates','arnotifications','araccount','courseSettings','hplegal','hpdevice',
    'arletters','arletter','arunit','arword','arlesson','argrammar','arpoint','arphonics','arsound',
    'ardictionary','arculture','archapter','arcard','arproverbs','arkitchen','arrecipe','arcalendar','argames','argame','ardialogues','arspeaking','arplacement',
    'arreference','arrefunit','arrefword','arrefgrammar','arrefcheckpoint',
    'artalk','artalkplay','arscenes','arscene','arsectors','arsector','arsectopic','arterm'].includes(route.name))
    route={name:'arhome'};
  applyLang();applyTheme();
  const app=$('#app');app.replaceChildren();
  const m=document.createElement('main');m.className='screen hp-course-shell'+(route.name==='arlesson'?' hp-course-quiz':'');
  m.lang=isZh()?'zh-Hans':S.lang;m.dir=isAr()?'rtl':'ltr';
  app.appendChild(m);
  const header=document.createElement('header');header.className='hp-course-top';
  const hpHi=typeof window.hpArIcon==='function'?window.hpArIcon:()=>'';
  let hpP=null;try{hpP=typeof hpArProgress==='function'?hpArProgress():null;}catch(e){hpP=null;}
  let hpPro=false;try{hpPro=typeof hpArContentAccess==='function'&&hpArContentAccess();}catch(e){hpPro=false;}
  header.innerHTML=`<span class="hp-course-seal" aria-hidden="true">ع</span>`+
    (hpP?`<span class="hp-course-chip" title="${tx('أيام التعلّم','Learning days','学习天数')}">${hpHi('review')}<span class="hp-ar-sr">${tx('أيام التعلّم','Learning days','学习天数')}</span><b dir="ltr">${Number(hpP.streak)||0}</b></span><span class="hp-course-chip">${hpHi('star')}<b dir="ltr">${Number(hpP.xp)||0}</b><span class="hp-course-unit"> XP</span></span>`:'<span class="hp-course-brand">HANZI PATH</span>')+
    (typeof hpCourseMusicChip==='function'?hpCourseMusicChip():'')+
    (hpPro?'<span class="hp-course-pro">PRO</span>':'')+`<span class="hp-course-title">${hpCourseTitle()}</span>`;
  $$('[data-hp-music]',header).forEach(b=>b.onclick=()=>{SFX.tap();hpCourseMusicSheet();});
  if(route.name!=='arlesson')m.appendChild(header);
  hpCourseFitTop(header);
  const body=document.createElement('div');m.appendChild(body);
  (SCREENS[route.name]||SCREENS.arhome)(body,route.arg);
  if(route.name==='arlesson'||(route.name==='argame'&&route.arg&&route.arg.immersive))return;
  m.classList.add('hp-arx-has-tabs');
  const nav=document.createElement('nav');nav.className='tabbar hp-course-tabs hp-arx-tabs';
  nav.setAttribute('aria-label',tx('التنقل الرئيسي','Main navigation','主导航'));
  const active=hpArTabFor(route);
  const menu='<svg class="hp-arx-tab-menu" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 7h14M5 12h14M5 17h14"/></svg>';
  nav.innerHTML=[['arhome',tx('تعلّم','Learn','学习'),'ع'],['ardictionary',tx('القاموس','Dictionary','词典'),'ق'],
    ['arculture',tx('الثقافة','Culture','文化'),'ث'],['argames',tx('الألعاب','Games','游戏'),'ل'],['arme',tx('حسابي','Me','我的'),'']]
    .map(([name,label,g])=>`<button type="button" class="tab hp-arx-tab${active===name?' on':''}" data-course-route="${name}"${active===name?' aria-current="page"':''}><b aria-hidden="true"${g?' lang="ar"':''}>${g||menu}</b><span>${label}</span></button>`).join('');
  app.appendChild(nav);
  $$('[data-course-route]',nav).forEach(b=>b.onclick=()=>{NAV.stack=[];go(b.dataset.courseRoute);});
};
// The top bar fits itself (as fitTop does in the Chinese course): when the course name would be cut,
// first drop the "XP" word, then the course name. Numbers, the music chip and PRO always stay whole.
function hpCourseFitTop(header){
  const title=header&&header.querySelector('.hp-course-title');
  if(!title||!header.isConnected)return;
  header.classList.remove('t1','t2');
  const cut=()=>title.scrollWidth>title.clientWidth+1;
  if(cut())header.classList.add('t1');
  if(cut())header.classList.add('t2');
}
function hpArTabFor(r){
  const n=r&&r.name||'arhome';
  if(['ardictionary'].includes(n))return 'ardictionary';
  if(['arword','arcard','arterm'].includes(n)&&r.arg&&r.arg.from==='ardictionary')return 'ardictionary';
  if(['arculture','archapter','arcard','arproverbs','arkitchen','arrecipe','arcalendar'].includes(n))return 'arculture';
  if(['argames','argame'].includes(n))return 'argames';
  if(['arme','courseSettings','araccount','arcertificates','arnotifications','arhelp','hplegal','hpdevice'].includes(n))return 'arme';
  return 'arhome';
}
const hpCourseBaseApplyLang=applyLang;
applyLang=function(){
  hpCourseBaseApplyLang();
  if(S.lang==='zh')document.documentElement.lang='zh-Hans';
};
