// Offline service fixtures. Never uses real accounts, Apple transactions or Firebase data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
function load(name,mocks={},extras={}){
  const code=ts.transpileModule(fs.readFileSync(path.join(__dirname,'../native',name+'.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText;
  const module={exports:{}};
  vm.runInNewContext(code,{module,exports:module.exports,require:name=>{if(name in mocks)return mocks[name];throw Error('Unexpected import '+name);},console,setTimeout,clearTimeout,AbortController,Date,URL,process:{env:{}},...extras});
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

  let active=false,bought=0,productPrice=37.45,period='P1M',listener;
  let yearlyPrice=337.05,yearlyPeriod='P1Y',yearlyAvailable=true,yearlyIntro=null,purchaseMode='ok',lastBought;
  const customer=()=>({entitlements:{active:active?{pro:{isActive:true}}:{}}});
  const rc={
    setLogLevel:()=>{},configure:()=>{},addCustomerInfoUpdateListener:fn=>{listener=fn;},
    getCustomerInfo:async()=>customer(),isAnonymous:async()=>true,logIn:async()=>{},logOut:async()=>{},
    getOfferings:async()=>({current:{availablePackages:[
      ...(yearlyAvailable?[{product:{identifier:policy.YEARLY_PRODUCT,subscriptionPeriod:yearlyPeriod,currencyCode:'SAR',price:yearlyPrice,priceString:`SAR ${yearlyPrice}`,introPrice:yearlyIntro}}]:[]),
      {identifier:'monthly',product:{identifier:policy.MONTHLY_PRODUCT,subscriptionPeriod:period,currencyCode:'SAR',price:productPrice,priceString:'SAR 37.45'}},
    ]}}),
    purchasePackage:async pkg=>{
      assert([policy.MONTHLY_PRODUCT,policy.YEARLY_PRODUCT].includes(pkg.product.identifier));
      if(purchaseMode==='cancel')throw{userCancelled:true};
      if(purchaseMode==='error')throw Error('fixture purchase error');
      lastBought=pkg.product.identifier;bought++;
      active=purchaseMode!=='no-entitlement';return{customerInfo:customer()};
    },
    restorePurchases:async()=>customer(),
  };
  const billing=load('purchases',{'./policy':policy,'react-native':{Platform:{OS:'ios'}},'expo-constants':{__esModule:true,default:{executionEnvironment:'standalone'},ExecutionEnvironment:{StoreClient:'go'}},'react-native-purchases':{__esModule:true,default:rc,LOG_LEVEL:{ERROR:0}}},{
    process:{env:{EXPO_PUBLIC_REVENUECAT_IOS_API_KEY:'appl_fixturepublicsdkkey'}},
  });
  await billing.startPurchases();assert.equal(billing.billingSnapshot().status,'loading');
  await billing.linkPurchases(null);assert.equal(billing.billingSnapshot().status,'ready');
  assert.equal((await billing.restorePurchases()).active,false);assert.equal(bought,0);
  assert.equal((await billing.monthlyPurchase()).active,true);assert.equal(bought,1);
  assert.equal((await billing.monthlyPurchase()).alreadyActive,true);assert.equal(bought,1);
  active=false;listener(customer());
  productPrice=37.46;await assert.rejects(()=>billing.monthlyPurchase(),e=>e.code==='price-configuration');assert.equal(bought,1);
  assert.equal(billing.billingSnapshot().plans.monthly.amount,37.46,'A blocked purchase must retain the real store amount for display');
  productPrice=37.45;period='P1Y';await assert.rejects(()=>billing.monthlyPurchase(),e=>e.code==='product-unavailable');
  period='P1M';
  assert.equal((await billing.purchasePlan('yearly')).active,true);
  assert.equal(lastBought,policy.YEARLY_PRODUCT);
  active=false;listener(customer());
  yearlyPrice=337.06;await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='price-configuration');
  assert.equal(billing.billingSnapshot().plans.yearly.price,'SAR 337.06','Show the returned Apple price without enabling checkout');
  assert.equal(billing.billingSnapshot().plans.monthly.status,'ready','A yearly configuration failure must not hide monthly');
  yearlyPrice=337.05;yearlyPeriod='P1M';await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='product-unavailable');
  yearlyPeriod='P1Y';yearlyIntro={price:0};await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='trial-configuration');
  yearlyIntro=null;yearlyAvailable=false;await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='product-unavailable');
  yearlyAvailable=true;purchaseMode='cancel';
  assert.equal((await billing.purchasePlan('yearly')).cancelled,true);assert.equal(billing.billingSnapshot().active,false);
  purchaseMode='error';await assert.rejects(()=>billing.purchasePlan('yearly'),e=>e.code==='purchase-failed');
  purchaseMode='no-entitlement';assert.equal((await billing.purchasePlan('yearly')).active,false);
  await assert.rejects(()=>billing.purchasePlan('yearly_sale'),e=>e.code==='product-unavailable');
  purchaseMode='ok';
  active=false;listener(customer());assert.equal(billing.billingSnapshot().active,false);
  period='P1M';let attempts=0;
  rc.logIn=async()=>{if(++attempts===1)throw Error('fixture identity failure');};
  await billing.linkPurchases('next-owner');
  active=true;listener(customer());
  assert.equal(billing.billingSnapshot().active,false,'Failed identity changes must ignore old SDK events');
  await assert.rejects(()=>billing.restorePurchases(),e=>e.code==='purchase-identity');
  active=false;await billing.linkPurchases('next-owner');
  assert.equal(attempts,2,'A failed identity change must be retried, not treated as linked');
  assert.equal(billing.billingSnapshot().owner,'next-owner');
  console.log('PASS: monthly/yearly product routing, independent availability, exact Saudi totals/periods, no trials, cancellation/failure, verified entitlements, restore and account isolation.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
