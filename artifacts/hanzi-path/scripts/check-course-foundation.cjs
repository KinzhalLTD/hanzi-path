const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {hpNewArabicProgress,hpNormalizeCourseState}=require('./course-state');
const {hpMigrateCourseState,hpDecodeProgressCode}=require('./course-compatibility');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
async function main(){
  const legacy={lang:'zh',xp:320,coins:99,srs:{4994:{due:100}},units:{'1-1':true},
    plays:{match:4},owned:{tiles_classic:1},pro:false};
  const migrated=hpMigrateCourseState(legacy);
  assert.equal(migrated.course,'zh','Chinese interface must not reclassify a saved Chinese learner');
  for(const key of Object.keys(legacy))assert.deepEqual(migrated[key],legacy[key]);
  assert.deepEqual(migrated.courseProgress.ar,hpNewArabicProgress());
  assert.notEqual(hpNewArabicProgress().srs,hpNewArabicProgress().srs);
  const arabic=hpNormalizeCourseState({...migrated,course:'ar'});
  arabic.courseProgress.ar.xp=75;
  arabic.courseProgress.ar.srs['fixture-ar-word']={b:1,d:123};
  const switched=hpNormalizeCourseState({...arabic,course:'zh'});
  assert.equal(switched.xp,320);assert.equal(switched.srs[4994].due,100);
  assert.equal(switched.courseProgress.ar.xp,75);
  const portable='HP1:'+Buffer.from(JSON.stringify(switched)).toString('base64');
  const restored=hpDecodeProgressCode(portable);
  assert.equal(restored.courseProgress.ar.xp,75);assert.equal(restored.xp,320);
  assert.deepEqual(restored.courseProgress.ar.srs['fixture-ar-word'],{b:1,d:123});
  for(const invalid of [{course:'other'},{courseProgress:[]},
    {courseProgress:{ar:{xp:-1}}},{courseProgress:{ar:{pro:true}}},
    {courseProgress:{ar:{user:{uid:'fixture-not-an-owner'}}}}]){
    assert.throws(()=>hpNormalizeCourseState({...legacy,...invalid}));
  }
  console.log('PASS course state: legacy Chinese IDs and progress preserved; independent Arabic progress; portable round-trip; unsafe state rejected.');

  let acknowledge, toastCount=0;
  const ctx=vm.createContext({console,window:{},document:{documentElement:{}},NAV:{stack:[]},
    S:hpNormalizeCourseState(legacy),SCREENS:{onboard(){},me(){}},render(){},applyLang(){},applyTheme(){},
    isAr:()=>ctx.S.lang==='ar',toast(){toastCount++;},hpNormalizeCourseState,
    hpLegacyCultureText:(o,k)=>ctx.S.lang==='ar'?o[k+'Ar']??o.ar:o[k+'En']??o.en});
  ctx.hpReplaceProgress=async next=>{const ok=await new Promise(resolve=>acknowledge=resolve);if(ok)ctx.S=next;return ok;};
  vm.runInContext(read('course-choice.js'),ctx);
  let write=vm.runInContext("hpChooseCourse({course:'ar'})",ctx);
  assert.equal(ctx.S.course,'zh','Must not switch before storage acknowledges');
  acknowledge(false);assert.equal(await write,false);assert.equal(ctx.S.course,'zh');assert.equal(toastCount,1);
  write=vm.runInContext("hpChooseCourse({course:'ar'})",ctx);acknowledge(true);
  assert.equal(await write,true);assert.equal(ctx.S.course,'ar');assert.equal(ctx.S.xp,320);
  assert.equal(vm.runInContext("tx({ar:'عربي',en:'English'},'name')",ctx),'English');
  console.log('PASS course persistence: pending and failed writes do not change active course; acknowledged writes preserve Chinese progress.');
  ctx.route={name:'courseChoice'};
  const destinations=[];ctx.go=name=>destinations.push(name);
  ctx.hpReplaceProgress=async next=>{ctx.S=next;return true;};
  for(const course of ['zh','ar']){
    const button={dataset:{hpCourse:course}};
    ctx.$$=selector=>selector==='[data-hp-course]'?[button]:[];
    ctx.hpBindCourseView({});
    await button.onclick();
    assert.equal(ctx.S.course,course);assert.equal(ctx.S.lang,'zh');
    assert.equal(ctx.S.xp,320,'Onboarding choice cannot replace existing Chinese progress');
    assert.equal(destinations.at(-1),'courseAccount','Both choices must reach the same optional account stage');
  }
  console.log('PASS Chinese course choice: both paths reach shared account entry without changing interface language or Chinese progress.');

  // Real browser globals: let/const bindings are NOT window properties.
  const views=vm.createContext({window:{}});
  vm.runInContext(`let S=${JSON.stringify(arabic)};const esc=s=>String(s).replaceAll('<','&lt;');function tx(a,e,z){return S.lang==='ar'?a:S.lang==='zh'?z:e;}function hpActiveCourseProgress(){return S.course==='ar'?S.courseProgress.ar:S;}`,views);
  vm.runInContext(read('course-views.js'),views);
  for(const lang of ['ar','en','zh']){
    vm.runInContext(`S.lang='${lang}'`,views);
    for(const kind of ['home','me','review','settings','help','certificates','notifications','account','choose']){
      const html=views.window.hpArabicCourseMarkup(kind);
      assert(html.length>100);assert(!html.includes('undefined'));
      if(kind==='account')assert(html.includes('Apple')&&html.includes('Google'),'Both configured providers must be discoverable');
      if(kind==='choose')assert(html.includes('data-hp-course="ar"')&&html.includes('data-hp-course="zh"'));
      assert(html.includes(`dir="${lang==='ar'?'rtl':'ltr'}"`));
    }
  }
  vm.runInContext("S.course='zh'",views);
  assert(views.window.hpArabicCourseMarkup('settings').includes('data-hp-course="ar"'));
  console.log('PASS course views: all 9 views render in AR/EN/zh-Hans; RTL and lexical globals work; Chinese settings work with legacy progress.');
  assert.match(read('course-choice.css'),/\.tabbar\.hp-course-tabs,\s*\.hp-course-tabs \[data-course-route\]\s*\{\s*pointer-events:\s*auto/);
  assert.match(read('course-choice.js'),/action==='account'\|\|action==='profile'/);
  assert.match(read('course-choice.css'),/\.hp-course-font-license\s*\{\s*min-height:\s*44px/);
  console.log('PASS navigation regression: course tabbar overrides inherited pointer blocking; profile opens the real account entry; font-license target is 44px.');

  // The optional account stage must retain the chosen Chinese destination and
  // must not mutate study data, authenticate a demo user or grant Pro.
  const runtime=read('release-runtime.js');
  vm.runInContext(runtime.slice(runtime.indexOf('onbAccount='),runtime.indexOf('const hpExternal')),ctx);
  const calls=[];
  ctx.route={name:'home'};
  ctx.hpArabicCourseMarkup=views.window.hpArabicCourseMarkup;
  ctx.hpOpenAccount=button=>calls.push(['account',button]);
  ctx.hpShowLegal=key=>calls.push(['legal',key]);
  ctx.go=(to,arg)=>calls.push(['go',to,arg]);
  for(const lang of ['en','ar','zh'])for(const destination of ['lesson','placement','home']){
    ctx.S=hpNormalizeCourseState({...migrated,lang,course:'zh'});
    const before=JSON.stringify(ctx.S),arg=destination==='lesson'?{l:1,i:0}:undefined;
    const controls=['account','home','privacy','terms'].map(action=>({dataset:{hpAction:action}}));
    ctx.$=selector=>controls.find(b=>selector.includes(`"${b.dataset.hpAction}"`));
    ctx.$$=selector=>selector==='[data-hp-action]'?controls:[];
    const panel={innerHTML:''};
    ctx.onbAccount(panel,destination,arg);
    assert(panel.innerHTML.includes('data-hp-course-view="account"'));
    controls[0].onclick();assert.equal(calls.at(-1)[0],'account');
    controls[2].onclick();assert.deepEqual(calls.at(-1),['legal','privacy']);
    controls[3].onclick();assert.deepEqual(calls.at(-1),['legal','terms']);
    controls[1].onclick();assert.deepEqual(calls.at(-1),['go',destination,arg]);
    assert.equal(JSON.stringify(ctx.S),before);
  }
  const installer=read('install-study-flow.cjs');
  assert(installer.includes("onbAccount(m,'lesson',{l:1,i:0})"));
  assert(installer.includes("onbAccount(m,'home')"));
  console.log('PASS Chinese account stage: real account entry and legal actions; optional continuation to lesson, placement and Home in EN/AR/ZH; no progress or entitlement mutation.');

  const ts=require('typescript');
  const networkSource=ts.transpileModule(read('../native/network.ts'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  let expire, delay, clears=0;
  const module={exports:{}};
  vm.runInNewContext(networkSource,{module,exports:module.exports,AbortController,
    setTimeout(fn,ms){expire=fn;delay=ms;return 1;},clearTimeout(){clears++;}});
  const network=module.exports;
  assert.equal(await network.networkRequest(async signal=>{assert(!signal.aborted);return 42;}),42);
  assert.equal(delay,8000);
  let releaseToken,lateRequests=0,signal;
  const waiting=network.networkRequest(async s=>{
    signal=s;await new Promise(resolve=>releaseToken=resolve);
    network.checkNetworkSignal(s);lateRequests++;return 1;
  });
  expire();await assert.rejects(waiting,/network-timeout/);
  assert(signal.aborted);releaseToken();await Promise.resolve();await Promise.resolve();
  assert.equal(lateRequests,0);assert.equal(clears,2);
  console.log('PASS network deadline: 8000ms budget; abort on timeout; no late request after a stalled token; timers cleaned up.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
