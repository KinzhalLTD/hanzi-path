// Offline service fixtures. Never uses real accounts, Apple transactions or Firebase data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
function load(name,mocks={},extras={}){
  const code=ts.transpileModule(fs.readFileSync(path.join(__dirname,'../native',name+'.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  const module={exports:{}};
  vm.runInNewContext(code,{module,exports:module.exports,require:name=>{if(name in mocks)return mocks[name];if(name==='../components/diagnostics')return{breadcrumb(){}};if(name==='../scripts/course-state')return require('./course-state');if(name==='./network')return load('network');if(name==='./course-billing')return load('course-billing');throw Error('Unexpected import '+name);},console,setTimeout,clearTimeout,AbortController,Date,URL,process:{env:{}},...extras});
  return module.exports;
}
const policy=load('policy');
const state={xp:120,coins:35,srs:{},units:{},pro:true,user:{uid:'not-the-owner'},org:{active:true}};
function storage(){
  const values=new Map();
  return {values,getItem:async key=>values.get(key)??null,setItem:async(key,value)=>values.set(key,value)};
}
const response=(status,data={})=>({status,ok:status>=200&&status<300,json:async()=>data});
async function main(){
  const clean=policy.progressForCloud(state);
  assert(!('pro'in clean)&&!('user'in clean)&&!('org'in clean));
  assert.equal(clean.hpCurriculum,'release-2026-11');
  assert.throws(()=>policy.progressForCloud('{"xp":1,"coins":1,"srs":{},"units":{},"x":{"__proto__":{}}}'));
  assert.throws(()=>policy.progressForCloud({...state,coins:-1}));
  assert.throws(()=>policy.progressForCloud({...state,note:'汉'.repeat(260000)}));
  assert.equal(policy.reminderItems([{id:'daily',title:'Study',body:'At your pace',repeat:'daily',hour:20,minute:0}]).length,1);
  assert.throws(()=>policy.reminderItems([{id:'daily',title:'Study',body:'',repeat:'daily',hour:25,minute:0}]));
  assert.equal(Object.keys(policy.teamSummary({xp:3,user:'private',token:'private',coins:40})).join(','),'xp');

  const db=storage(),requests=[];
  let mode='legacy';
  const cloud=load('cloud',{'./policy':policy,'@react-native-async-storage/async-storage':db},{
    fetch:async(url,options)=>{
      requests.push({url,options});
      assert.equal(options.headers.Authorization,'Bearer fixture-token');
      if(mode==='conflict')return response(412);
      if(mode==='forbidden')return response(403);
      if(options.method==='PATCH')return response(200);
      if(options.method==='DELETE')return response(204);
      if(url.includes('/org_members/'))return response(404);
      if(mode==='empty')return response(404);
      return response(200,{updateTime:'2026-11-28T12:00:00Z',fields:{progress:{mapValue:{fields:{xp:{integerValue:'120'},coins:{integerValue:'35'},srs:{mapValue:{fields:{}}},units:{mapValue:{fields:{}}},pro:{booleanValue:true}}}}}});
    },
  });
  const owner={user:{uid:'fixture-owner',getIdToken:async()=>'fixture-token'},projectId:'fixture-project'};
  const previous=await cloud.readCloud(owner);
  assert.equal(previous.state.xp,120);assert(!('pro'in previous.state));
  await cloud.writeCloud(owner,state,previous.version);
  const write=requests.at(-1),saved=JSON.parse(JSON.parse(write.options.body).fields.progress.stringValue);
  assert(write.url.includes('/users/fixture-owner?'));assert(write.url.includes('currentDocument.updateTime='));
  assert(!('user'in saved)&&!('pro'in saved));
  mode='conflict';await assert.rejects(()=>cloud.writeCloud(owner,state,null),e=>e.code==='cloud-conflict');
  mode='forbidden';await assert.rejects(()=>cloud.cleanupCloudAccount(owner.user,owner.projectId),e=>e.code==='cloud-cleanup');
  mode='empty';await cloud.cleanupCloudAccount(owner.user,owner.projectId);
  assert(requests.some(r=>r.options.method==='PATCH'&&r.url.includes('/hanzi_account_deletions/fixture-owner?')));
  assert(requests.some(r=>r.options.method==='DELETE'&&r.url.endsWith('/users/fixture-owner')));
  const before=requests.length;await cloud.cleanupCloudAccount(owner.user,owner.projectId);assert.equal(requests.length,before);
  await assert.rejects(()=>cloud.callTeam(owner,'create',{uid:'forged'}),e=>e.code==='team-action');
  console.log('PASS: cloud privacy filters, UTF-8 bounds, legacy reads, owner-only paths, version conflicts and acknowledged account cleanup.');

  let granted=false,permissionRequests=0,schedules=[],cancelled=[];
  const ns=storage();
  const reminders=load('reminders',{'./policy':policy,'@react-native-async-storage/async-storage':ns,'expo-notifications':{
    setNotificationHandler:()=>{},getPermissionsAsync:async()=>({granted,canAskAgain:true}),
    requestPermissionsAsync:async()=>{permissionRequests++;granted=true;return{granted:true,canAskAgain:true};},
    getAllScheduledNotificationsAsync:async()=>[{identifier:'another-feature'},...schedules.map(s=>({identifier:s.identifier}))],
    cancelScheduledNotificationAsync:async id=>{cancelled.push(id);schedules=schedules.filter(s=>s.identifier!==id);},
    scheduleNotificationAsync:async item=>{schedules.push(item);},
    SchedulableTriggerInputTypes:{DAILY:'daily',DATE:'date'},
  }});
  const plan=[{id:'daily',title:'Study',body:'When you are ready',repeat:'daily',hour:20,minute:0}];
  assert.equal((await reminders.configureReminders(true,plan,false)).ok,false);
  assert.equal(permissionRequests,0);assert.equal(schedules.length,0);
  await assert.rejects(()=>reminders.configureReminders(true,plan,true),e=>e.code==='notification-permission');
  await reminders.reminderPermission();await reminders.configureReminders(true,plan,true);
  assert.equal(schedules[0].identifier,'hanzi:daily');assert.equal(permissionRequests,1);
  await reminders.clearReminders();assert.equal(schedules.length,0);assert(!cancelled.includes('another-feature'));
  console.log('PASS: reminders default off, explicit permission, validated scheduling and owned-only cancellation.');

  let active=false,bought=0,productPrice=37.99,productPriceString=null,period='P1M',listener,customerFails=false,offeringFails=false,sdkUid='guest-fixture';
  let yearlyPrice=379.99,yearlyPeriod='P1Y',yearlyAvailable=true,yearlyIntro=null,purchaseMode='ok',lastBought;
  let entitlementStore='APP_STORE';
  const customer=()=>({entitlements:{active:active?{pro:{isActive:true,store:entitlementStore}}:{}}});
  const rc={
    setLogLevel:async()=>{},configure:()=>{},isConfigured:async()=>true,addCustomerInfoUpdateListener:fn=>{listener=fn;},
    getCustomerInfo:async()=>{if(customerFails)throw Error('fixture offline');return customer();},getAppUserID:async()=>sdkUid,isAnonymous:async()=>true,logIn:async uid=>{sdkUid=uid;},logOut:async()=>{},
    getOfferings:async()=>{if(offeringFails)throw Error('fixture catalogue offline');return{current:{availablePackages:[
      ...(yearlyAvailable?[{product:{identifier:policy.YEARLY_PRODUCT,subscriptionPeriod:yearlyPeriod,currencyCode:'SAR',price:yearlyPrice,priceString:`SAR ${yearlyPrice}`,introPrice:yearlyIntro}}]:[]),
      {identifier:'monthly',product:{identifier:policy.MONTHLY_PRODUCT,subscriptionPeriod:period,currencyCode:'SAR',price:productPrice,priceString:productPriceString??`SAR ${productPrice.toFixed(2)}`}},
    ]}};},
    purchasePackage:async pkg=>{
      assert([policy.MONTHLY_PRODUCT,policy.YEARLY_PRODUCT].includes(pkg.product.identifier));
      if(purchaseMode==='cancel')throw{userCancelled:true};
      if(purchaseMode==='pending')throw{code:'20'};
      if(purchaseMode==='error')throw Error('fixture purchase error');
      lastBought=pkg.product.identifier;bought++;
      active=purchaseMode!=='no-entitlement';return{customerInfo:customer()};
    },
    restorePurchases:async()=>customer(),
  };
  const billing=load('purchases',{'./policy':policy,'react-native':{Platform:{OS:'ios'}},'expo-constants':{__esModule:true,default:{executionEnvironment:'standalone'},ExecutionEnvironment:{StoreClient:'go'}},'react-native-purchases':{__esModule:true,default:rc,LOG_LEVEL:{ERROR:0},PURCHASES_ERROR_CODE:{PAYMENT_PENDING_ERROR:'20'}}},{
    process:{env:{EXPO_PUBLIC_REVENUECAT_IOS_API_KEY:'appl_fixturepublicsdkkey'}},
  });
  await billing.startPurchases();assert.equal(billing.billingSnapshot().status,'loading');
  await billing.linkPurchases(null);assert.equal(billing.billingSnapshot().status,'ready');
  assert.equal((await billing.restorePurchases()).active,false);assert.equal(bought,0);
  assert.equal((await billing.monthlyPurchase()).active,true);assert.equal(bought,1);
  assert.equal((await billing.monthlyPurchase()).alreadyActive,true);assert.equal(bought,1);
  active=false;listener(customer());
  productPrice=37.46;assert.equal((await billing.monthlyPurchase()).active,true,'Any non-empty Apple priceString allows checkout');assert.equal(bought,2);
  assert.equal(billing.billingSnapshot().plans.monthly.price,'SAR 37.46','Show the returned Apple priceString as-is');
  active=false;listener(customer());
  productPriceString='   ';await assert.rejects(()=>billing.monthlyPurchase(),e=>e.code==='product-unavailable');
  productPriceString=null;
  productPrice=37.99;period='P1Y';await assert.rejects(()=>billing.monthlyPurchase(),e=>e.code==='product-unavailable');
  period='P1M';
  assert.equal((await billing.purchasePlan('yearly')).active,true);
  assert.equal(lastBought,policy.YEARLY_PRODUCT);
  active=false;listener(customer());
  yearlyPrice=337.06;assert.equal((await billing.purchasePlan('yearly')).active,true,'Any non-empty Apple yearly priceString allows checkout');
  assert.equal(billing.billingSnapshot().plans.yearly.price,'SAR 337.06','Show the returned Apple yearly priceString as-is');
  active=false;listener(customer());
  yearlyPrice=379.99;yearlyPeriod='P1M';await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='product-unavailable');
  yearlyPeriod='P1Y';yearlyIntro={price:0};await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='trial-configuration');
  yearlyIntro=null;yearlyAvailable=false;await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='product-unavailable');
  yearlyAvailable=true;purchaseMode='cancel';
  assert.equal((await billing.purchasePlan('yearly')).cancelled,true);assert.equal(billing.billingSnapshot().active,false);
  purchaseMode='pending';const pending=await billing.purchasePlan('monthly');assert.equal(pending.pending,true);assert.equal(billing.billingSnapshot().active,false);
  purchaseMode='error';await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='purchase-failed');
  purchaseMode='no-entitlement';assert.equal((await billing.purchasePlan('yearly')).active,false);
  await assert.rejects(()=>billing.purchasePlan('yearly_sale'),e=>e.code==='product-unavailable');
  purchaseMode='ok';
  active=false;listener(customer());assert.equal(billing.billingSnapshot().active,false);
  period='P1M';let attempts=0;
  rc.logIn=async uid=>{if(++attempts===1)throw Error('fixture identity failure');sdkUid=uid;};
  await billing.linkPurchases('next-owner');
  active=true;listener(customer());
  assert.equal(billing.billingSnapshot().active,false,'Failed identity changes must ignore old SDK events');
  await assert.rejects(()=>billing.restorePurchases(),e=>e.code==='purchase-identity');
  active=false;await billing.linkPurchases('next-owner');
  assert.equal(attempts,2,'A failed identity change must be retried, not treated as linked');
  assert.equal(billing.billingSnapshot().owner,'next-owner');
  active=true;await billing.linkPurchases('next-owner');
  customerFails=true;await billing.linkPurchases('next-owner');
  assert.equal(billing.billingSnapshot().active,true,'Transient network failure must not erase verified access');
  customerFails=false;offeringFails=true;await billing.linkPurchases('next-owner');
  assert.equal(billing.billingSnapshot().active,true,'A catalogue failure must not revoke SDK-reported active access');
  assert.equal(billing.billingSnapshot().status,'ready','Transient offering failure must not erase already-loaded prices');
  assert.equal(billing.billingSnapshot().plans.monthly.price,'SAR 37.99','Previously loaded monthly price remains visible');
  active=false;await billing.linkPurchases('next-owner');
  assert.equal(billing.billingSnapshot().active,false,'SDK-confirmed expiry must revoke access even when the catalogue is offline');
  active=true;sdkUid='cached-owner';rc.logIn=async()=>{throw Error('offline login must not run for the already-linked owner');};
  const restarted=load('purchases',{'./policy':policy,'react-native':{Platform:{OS:'ios'}},'expo-constants':{__esModule:true,default:{executionEnvironment:'standalone'},ExecutionEnvironment:{StoreClient:'go'}},'react-native-purchases':{__esModule:true,default:rc,LOG_LEVEL:{ERROR:0},PURCHASES_ERROR_CODE:{PAYMENT_PENDING_ERROR:'20'}}},{
    process:{env:{EXPO_PUBLIC_REVENUECAT_IOS_API_KEY:'appl_fixturepublicsdkkey'}},
  });
  await restarted.linkPurchases('cached-owner');
  assert.equal(restarted.billingSnapshot().active,true,'An offline restart must honor the current owner’s SDK-cached verified entitlement');
  for(const store of ['TEST_STORE','UNKNOWN_STORE']){
    entitlementStore=store;await restarted.linkPurchases('cached-owner');
    assert.equal(restarted.billingSnapshot().active,false,`${store} receipts must not grant App Store access`);
  }
  entitlementStore='APP_STORE';await restarted.linkPurchases('cached-owner');
  assert.equal(restarted.billingSnapshot().active,true);
  offeringFails=false;
  console.log('PASS: monthly/yearly product routing, independent availability, exact Saudi totals/periods, no trials, cancellation/failure, verified entitlements, restore and account isolation.');

  let releaseAuth,onAccount,onAppState,foregroundRemoved=false;
  const readyAuth=new Promise(resolve=>{releaseAuth=resolve;});
  const account={currentUser:{uid:'resolved-owner'},app:{options:{projectId:'fixture-project'}}};
  const linked=[];
  let owned={status:'ready',active:true,owner:null};
  const integration=load('integrations',{
    '@firebase/auth':{onAuthStateChanged:(_account,fn)=>{onAccount=fn;return()=>{};}},
    'react-native':{AppState:{currentState:'active',addEventListener:(_event,fn)=>{onAppState=fn;return{remove:()=>{foregroundRemoved=true;}};}}},
    '../auth/firebase.ios':{getAccountAuth:()=>readyAuth},
    './purchases':{
      billingSnapshot:()=>owned,startPurchases:async()=>{},subscribeBilling:()=>()=>{},
      linkPurchases:async uid=>{linked.push(uid);owned={status:'ready',active:false,owner:uid};},
      purchasePlan:async()=>({ok:true,active:false}),restorePurchases:async()=>({ok:true,active:false}),
    },
    './cloud':{},'./reminders':{},'./policy':policy,'./widget':{},
  },{process:{env:{}}});
  const coordinator=integration.createIntegrations(()=>{});
  assert.equal(coordinator.snapshot().billing.active,false,'Unresolved auth must mask a previous guest entitlement');
  const checkout=coordinator.handle({type:'purchase',sku:'pro_monthly'});
  onAppState('inactive');onAppState('active');await Promise.resolve();
  assert.equal(linked.length,0,'Neither checkout nor foreground may choose an owner before auth resolves');
  releaseAuth(account);await Promise.resolve();await Promise.resolve();onAccount();await checkout;
  assert(linked.length>0&&linked.every(uid=>uid==='resolved-owner'),'Cold-start checkout must use the resolved identity');
  const beforeResume=linked.length;
  onAppState('inactive');onAppState('active');await Promise.resolve();
  assert.equal(linked.length,beforeResume+1,'Returning to the app must refresh SDK access for the current owner');
  coordinator.stop();assert(foregroundRemoved,'The foreground listener must be released');
  console.log('PASS: cold-start billing waits for account resolution, masks stale guest access and refreshes on foreground.');

  // Native external-link policy and the user-started device check.
  const links=load('links');
  for(const url of ['https://wa.me/966547245934','mailto:it@kinbss.org','https://kinzhal.space/apps/','https://kinzhal.space/hanzi-path/','https://kinzhal.space/hanzi-path/privacy/','https://kinzhal.space/hanzi-path/terms/','https://kinzhal.space/hanzi-path/support/',
    'mailto:it@kinbss.org?subject=Hanzi%20Path%20device%20check&body=OK%20-%20Saved%20progress%0AINFO%20-%20Version'])assert(links.isAllowedLink(url),url);
  for(const url of ['https://kinzhal.space/hanzipath/','https://kinzhal.space/hanzi-path/admin','http://kinzhal.space/hanzi-path/','https://kinzhal.space/hanzi-path/support/?redirect=https://example.com','mailto:someone@else.org','mailto:it@kinbss.org?cc=x@y.z',
    'mailto:it@kinbss.org?subject=a&bcc=x@y.z','mailto:it@kinbss.org,other@x.org','mailto:it@kinbss.org?subject=a%0A&body=b&to=x','javascript:alert(1)',
    'mailto:it@kinbss.org?subject=a&body='+'A'.repeat(3600),12,null])assert(!links.isAllowedLink(url),String(url).slice(0,60));
  let voiceList=[{language:'ar-SA',quality:'Enhanced'},{language:'ar_EG'},{language:'zh-CN',quality:'Default'},{language:'zh-TW'},{language:'en-US'},{language:'cmn-Hans-CN'}];
  const asyncStore=new Map(),probes=[];
  const deviceMocks={
    '@react-native-async-storage/async-storage':{setItem:async(k,v)=>asyncStore.set(k,v),getItem:async k=>asyncStore.get(k)??null,removeItem:async k=>asyncStore.delete(k)},
    'expo-constants':{expoConfig:{version:'1.0.0',ios:{buildNumber:'7'}}},
    'expo-file-system':{Paths:{availableDiskSpace:5*1048576*1024}},
    'expo-speech':{getAvailableVoicesAsync:async()=>voiceList},
    'react-native':{Platform:{OS:'ios',Version:'18.2'}},
  };
  const device=load('deviceCheck',deviceMocks,{fetch:async(url,init)=>{probes.push([url,init.method]);return {status:404};},setTimeout,clearTimeout,AbortController});
  let report=await device.runDeviceCheck();
  assert.equal(report.ok,true);assert.equal(report.storage,true);assert.equal(asyncStore.size,0,'probe key is removed');
  assert.deepEqual({count:report.arabic.count,enhanced:report.arabic.enhanced,saudi:report.arabic.saudi},{count:2,enhanced:1,saudi:true});
  assert.equal(report.mandarin.count,3);assert.equal(report.freeMB,5120);assert.equal(report.appVersion,'1.0.0');assert.equal(report.build,'7');
  assert.equal(JSON.stringify(report.network),JSON.stringify({state:'online',status:404}),'a missing website is reported, not hidden');
  assert.equal(JSON.stringify(probes),JSON.stringify([['https://kinzhal.space/hanzi-path/','HEAD']]),'one anonymous HEAD request, no report upload');
  assert(!JSON.stringify(report).match(/uid|email|xp|coins/i),'report carries no personal data');
  deviceMocks['expo-speech'].getAvailableVoicesAsync=async()=>{throw Error('unavailable');};
  deviceMocks['@react-native-async-storage/async-storage'].setItem=async()=>{throw Error('full');};
  deviceMocks['expo-file-system']={Paths:{get availableDiskSpace(){throw Error('denied');}}};
  const failing=load('deviceCheck',deviceMocks,{fetch:async()=>{throw Error('offline');},setTimeout,clearTimeout,AbortController});
  report=await failing.runDeviceCheck();
  assert.equal(report.arabic,null);assert.equal(report.storage,false);assert.equal(report.freeMB,null);assert.equal(JSON.stringify(report.network),JSON.stringify({state:'offline'}));
  console.log('PASS: strict external links (support mail subject/body only) and device check voices, storage, space, version and offline handling (fixtures).');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
