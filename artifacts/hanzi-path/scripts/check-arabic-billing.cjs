// Execute production rules/controller with offline SDK fixtures. No credentials,
// provider configuration, accounts or Apple transactions are touched.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..');
function load(name,mocks={},extras={}){
  const module={exports:{}};
  const code=ts.transpileModule(fs.readFileSync(path.join(root,'native',name+'.ts'),'utf8'),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true},
  }).outputText;
  vm.runInNewContext(code,{module,exports:module.exports,Date,console,process:{env:{EXPO_PUBLIC_REVENUECAT_IOS_API_KEY:'appl_fixturepublicsdkkey'}},
    require(key){if(key in mocks)return mocks[key];if(key==='../components/diagnostics')return{breadcrumb(){}};throw Error('Unexpected import '+key);},...extras});
  return module.exports;
}
const rules=load('course-billing');
const policy={enabled:true,contentReviewed:true,legacyPurchaseCutoff:'2026-12-01T00:00:00.000Z'};
const entitlement=(date='2026-11-01T00:00:00.000Z',store='APP_STORE')=>({isActive:true,store,originalPurchaseDate:date});
const customer=(pro,ar)=>({entitlements:{active:{...(pro?{pro}:{}),...(ar?{pro_ar:ar}:{})}}});
assert.equal(rules.arabicSeparationReady(),false,'Live separation must stay disabled before review/provider cutover');
assert.equal(rules.arabicSeparationReady(policy),true);
for(const patch of [{enabled:false},{contentReviewed:false},{legacyPurchaseCutoff:null},{legacyPurchaseCutoff:'invalid'}])
  assert.equal(rules.arabicSeparationReady({...policy,...patch}),false);
assert.equal(rules.ARABIC_TERMS.monthly.halalas,3745);
assert.equal(rules.ARABIC_TERMS.yearly.halalas,33705);
const normalized=require('./course-state').hpNormalizeCourseState({proAr:true,arabicPro:true,arabicBilling:{active:true}});
for(const key of ['proAr','arabicPro','arabicBilling'])assert.equal(key in normalized,false,'Paid flags must not survive progress normalization');
assert.equal(rules.courseEntitlements(customer(entitlement())).arabic,true,'Staging cannot revoke existing shared access');
const legacy=rules.courseEntitlements(customer(entitlement()),policy);
assert.equal(legacy.chinese,true);assert.equal(legacy.arabic,true);assert.equal(legacy.source,'legacy-chinese');
const recent=rules.courseEntitlements(customer(entitlement('2026-12-02T00:00:00Z')),policy);
assert.equal(recent.chinese,true);assert.equal(recent.arabic,false,'New Chinese subscriptions cannot unlock Arabic after cutover');
const arabicOnly=rules.courseEntitlements(customer(null,entitlement()),policy);
assert.equal(arabicOnly.chinese,false);assert.equal(arabicOnly.arabic,true);
assert.equal(rules.courseEntitlements(customer(),policy).arabic,false,'Expired/cancelled entitlements must not persist through saved flags');
assert.equal(rules.courseEntitlements(customer({...entitlement(),isActive:false}),policy).arabic,false);
assert.equal(rules.courseEntitlements(customer({...entitlement(),originalPurchaseDate:null}),policy).arabic,false);
for(const store of ['TEST_STORE','UNKNOWN_STORE','']){
  const access=rules.courseEntitlements(customer(entitlement(undefined,store),entitlement(undefined,store)),policy);
  assert.equal(access.chinese,false);assert.equal(access.arabic,false);
}
function fixture(enabled=true){
  let pro,ar,uid='guest',listener,mode='ok',offerFails=false,price=37.45;
  const calls=[];
  const current=()=>customer(pro,ar);
  const products=(prefix)=>['monthly','yearly'].map(key=>({product:{
    identifier:prefix+'.'+key,subscriptionPeriod:key==='yearly'?'P1Y':'P1M',introPrice:null,
    currencyCode:'SAR',price:key==='yearly'?337.05:price,priceString:key==='yearly'?'SAR 337.05':'SAR '+price,
  }}));
  const sdk={
    setLogLevel:async()=>{},configure(){},isConfigured:async()=>true,
    addCustomerInfoUpdateListener(fn){listener=fn;},
    getAppUserID:async()=>uid,isAnonymous:async()=>uid==='guest',
    logIn:async next=>{uid=next;pro=ar=undefined;},logOut:async()=>{uid='guest';pro=ar=undefined;},
    getCustomerInfo:async()=>current(),
    getOfferings:async()=>{
      if(offerFails)throw Error('fixture catalogue offline');
      return {current:{availablePackages:products('zh')},all:{arabic:{availablePackages:products('space.kinzhal.hanzipath.ar')}}};
    },
    purchasePackage:async pkg=>{
      if(mode==='cancel')throw{userCancelled:true};
      if(mode==='pending')throw{code:'20'};
      if(mode==='fail')throw Error('fixture purchase failed');
      calls.push(pkg.product.identifier);
      if(pkg.product.identifier.startsWith('zh.'))pro=entitlement('2026-12-02T00:00:00Z');else ar=entitlement();
      return {customerInfo:current()};
    },
    restorePurchases:async()=>current(),
  };
  const actualPolicy=enabled?policy:rules.ARABIC_ROLLOUT;
  const controller=load('purchases',{
    './course-billing':{...rules,arabicSeparationReady:()=>rules.arabicSeparationReady(actualPolicy),
      courseEntitlements:info=>rules.courseEntitlements(info,actualPolicy)},
    './policy':{MONTHLY_PRODUCT:'zh.monthly',YEARLY_PRODUCT:'zh.yearly',
      IntegrationIssue:class extends Error{constructor(code){super(code);this.code=code;}}},
    'react-native':{Platform:{OS:'ios'}},
    'expo-constants':{__esModule:true,default:{executionEnvironment:'standalone'},ExecutionEnvironment:{StoreClient:'go'}},
    'react-native-purchases':{__esModule:true,default:sdk,LOG_LEVEL:{ERROR:0},PURCHASES_ERROR_CODE:{PAYMENT_PENDING_ERROR:'20'}},
  });
  return {controller,calls,setMode:v=>mode=v,setPrice:v=>price=v,setOffline:v=>offerFails=v,
    receipt(p,a){pro=p;ar=a;listener(current());}};
}
(async()=>{
  const f=fixture(),b=f.controller;
  await b.linkPurchases(null);
  assert.equal(b.billingSnapshot().arabic.status,'ready');
  f.setPrice(37.46);
  await b.linkPurchases(null);
  assert.equal(b.billingSnapshot().arabic.plans.monthly.status,'ready');
  assert.equal(b.billingSnapshot().arabic.plans.monthly.price,'SAR 37.46');
  f.setPrice(37.45);
  for(const mode of ['cancel','pending']){
    f.setMode(mode);const result=await b.purchasePlan('monthly','ar');
    assert.equal(result[mode==='cancel'?'cancelled':'pending'],true);
    assert.equal(b.billingSnapshot().arabic.active,false);assert.equal(f.calls.length,0);
  }
  f.setMode('fail');await assert.rejects(()=>b.purchasePlan('monthly','ar'),e=>e.code==='purchase-failed');
  f.setMode('ok');
  assert.equal((await b.purchasePlan('yearly','ar')).active,true);
  assert.equal(f.calls[0],'space.kinzhal.hanzipath.ar.yearly');
  assert.equal(b.billingSnapshot().active,false,'Arabic receipt cannot activate Chinese');
  assert.equal((await b.purchasePlan('monthly','ar')).alreadyActive,true);assert.equal(f.calls.length,1);
  const restored=await b.restorePurchases('ar');assert.equal(restored.arabicActive,true);assert.equal(restored.chineseActive,false);
  f.setOffline(true);await b.linkPurchases(null);
  assert.equal(b.billingSnapshot().arabic.active,true,'Catalogue outage must not revoke verified access');
  assert.equal(b.billingSnapshot().arabic.status,'unavailable');
  await b.linkPurchases('another-fixture-user');
  assert.equal(b.billingSnapshot().arabic.active,false,'Account changes must clear prior Arabic access');
  f.setOffline(false);
  f.receipt(entitlement(),undefined);assert.equal(b.billingSnapshot().arabic.active,true);
  f.receipt(undefined,undefined);assert.equal(b.billingSnapshot().arabic.active,false);
  await assert.rejects(()=>b.purchasePlan('monthly','invalid'),e=>e.code==='product-unavailable');
  const staged=fixture(false);await staged.controller.linkPurchases(null);
  await assert.rejects(()=>staged.controller.purchasePlan('monthly','ar'),e=>e.code==='arabic-release-hold');
  assert.equal(staged.calls.length,0);
  // Execute actual HTML access rules; injected save flags cannot become receipts.
  const ctx=vm.createContext({S:{proAr:true},hpNativeStatus:{billing:{active:false,arabic:{active:false}},team:null},
    hpContentAccess:()=>ctx.hpNativeStatus.billing.active===true});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'arabic-billing.js'),'utf8'),ctx);
  assert.equal(ctx.hpArContentAccess(),false);
  ctx.hpNativeStatus.billing.arabic.active=true;assert.equal(ctx.hpArContentAccess(),true);
  ctx.hpNativeStatus.billing.arabic.active=false;ctx.hpNativeStatus.team={active:true};assert.equal(ctx.hpArContentAccess(),true);
  // Minimal DOM adapter executes the real paywall binding/update functions.
  // It does not imitate native receipts: the controller fixtures above own that.
  for(const lang of ['ar','en','zh']){
    const node=()=>({dataset:{},textContent:'',disabled:false,isConnected:true,attributes:{},
      setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},focus(){}});
    const ids=Object.fromEntries(['status','zh-status','access-source','buy','restore','refresh','manage','policy','terms','billing-availability'].map(key=>['#hp-ar-'+key,node()]));
    ids['#hp-native-error']=node();
    const cards=['monthly','yearly'].map(key=>({...node(),dataset:{arPlan:key},amount:node()}));
    const panel={dataset:{},classList:{add(){}},querySelector:()=>Object.values(ids).find(n=>n.attributes['aria-busy']==='true')};
    let captured='',resolvePurchase,requests=0;
    const ui=vm.createContext({
      S:{lang},RN:false,window:{},hpArData:()=>require('../content/ar.generated.json'),
      hpArUnitAllowed:require('./arabic-model').hpArUnitAllowed,
      hpArabicBrowserPreviewPrices:{monthly:'SAR 37.45',yearly:'SAR 337.05'},
      hpNativeStatus:{epoch:1,team:null,billing:{active:false,arabic:{active:false,status:'unavailable',checkoutEnabled:false}}},
      tx:(a,e,z)=>lang==='ar'?a:lang==='zh'?z:e,esc:s=>String(s).replaceAll('<','&lt;'),
      hpContentAccess:()=>false,hpPlanPrice:p=>p.price||'',
      hpNativeSheet(title,html,bind){captured=html;bind(panel);},
      $(selector,parent){
        if(selector==='.hp-ar-billing-sheet')return panel;
        if(selector==='.hp-pro-amount')return parent.amount;
        if(selector.startsWith('[data-ar-plan='))return cards.find(c=>selector.includes('"'+c.dataset.arPlan+'"'));
        return ids[selector];
      },
      $$:selector=>selector==='[data-ar-plan]'?cards:[ids['#hp-ar-restore'],ids['#hp-ar-refresh']],
      hpNativeCall:async(type,payload)=>{
        requests++;assert.equal(payload.course,'ar');
        return new Promise(resolve=>{resolvePurchase=resolve;});
      },
    });
    vm.runInContext(fs.readFileSync(path.join(__dirname,'arabic-pro-view.js'),'utf8'),ui);
    vm.runInContext(fs.readFileSync(path.join(__dirname,'arabic-billing.js'),'utf8'),ui);
    ui.hpOpenArabicPro();
    assert.equal(cards.length,2);assert(captured.includes('role="radiogroup"'));
    assert(captured.includes('hp-ar-restore')&&captured.includes('hp-ar-policy')&&captured.includes('hp-ar-terms'));
    assert.equal(cards[1].amount.textContent,'SAR 337.05');
    assert.equal(ids['#hp-ar-buy'].disabled,true,'Browser references cannot enable checkout');
    ui.RN=true;ui.hpNativeStatus.billing.arabic={active:false,status:'ready',checkoutEnabled:true,
      plans:{monthly:{status:'ready',price:'SAR 37.45'},yearly:{status:'ready',price:'SAR 337.05'}}};
    ui.hpOpenArabicPro();
    assert.equal(vm.runInContext('hpArabicSelectedPlan',ui),'yearly','Yearly defaults only with actual ready inventory');
    assert.equal(ids['#hp-ar-buy'].disabled,false);
    const buying=ids['#hp-ar-buy'].onclick();
    assert.equal(ids['#hp-ar-buy'].disabled,true);await ids['#hp-ar-buy'].onclick();assert.equal(requests,1);
    resolvePurchase({pending:true});await buying;
    assert.equal(ids['#hp-ar-buy'].disabled,true,'Pending approval prevents repeated checkout');
    ui.hpNativeStatus.billing.arabic.active=true;ui.hpUpdateArabicProDetails();
    assert.equal(panel.dataset.pendingPurchase,undefined);
    assert.equal(ids['#hp-native-error'].textContent,ui.tx('الوصول للعربية فعّال.','Arabic access is active.','阿拉伯语访问权限已生效。'));
    ui.hpNativeStatus.billing.arabic.active=false;ui.hpNativeStatus.billing.arabic.checkoutEnabled=false;
    ui.hpUpdateArabicProDetails();assert.equal(ids['#hp-ar-buy'].disabled,true,'Release hold overrides a priced catalogue');
  }
  console.log('PASS: Arabic/Chinese entitlement isolation, verified legacy cohort, expiry, test-receipt rejection, named product routing, exact approved prices, cancellation/pending/failure, restore, offline access, account changes and staged checkout hold.');
  console.log('PASS: real Arabic paywall bindings in AR/EN/ZH, labelled browser prices, ready-only annual default, single-flight checkout, pending approval, confirmed-access feedback and release-hold controls.');
})().catch(error=>{console.error(error);process.exitCode=1;});
