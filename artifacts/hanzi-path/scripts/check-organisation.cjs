// Staged function control-flow fixtures; not a deployed-rules/emulator test.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const records=new Map(),reads=[];
let claims={uid:'signed-owner',email:'fixture-admin@example.test',email_verified:false},rejectAuth=false;
function ref(key){
  return {path:key,id:key.split('/').at(-1),collection:name=>collection(key+'/'+name),
    get:async()=>snapshot(key),set:async data=>records.set(key,data),
    update:async data=>records.set(key,{...records.get(key),...data})};
}
function snapshot(key){return {exists:records.has(key),data:()=>records.get(key),ref:ref(key),id:key.split('/').at(-1)};}
function collection(prefix){
  let filter=()=>true,limit=Infinity;
  const query={doc:id=>ref(prefix+'/'+(id||'generated-org')),
    where:(field,_op,value)=>{filter=data=>data[field]===value;return query;},
    limit:n=>{limit=n;return query;},
    get:async()=>{const docs=[...records].filter(([key,data])=>key.startsWith(prefix+'/')&&key.slice(prefix.length+1).split('/').length===1&&filter(data)).slice(0,limit).map(([key])=>snapshot(key));return{empty:!docs.length,docs};}};
  return query;
}
const firestore=()=>({doc:ref,collection,runTransaction:async fn=>fn({
  get:async r=>{reads.push(r.path);return snapshot(r.path);},
  set:(r,data)=>records.set(r.path,data),delete:r=>records.delete(r.path),
  update:(r,data)=>records.set(r.path,{...records.get(r.path),...data}),
})});
firestore.FieldValue={serverTimestamp:()=>({fixtureTimestamp:true})};
firestore.Timestamp={fromMillis:value=>({toMillis:()=>value})};
const exportsObject={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../server/functions/index.js'),'utf8'),{
  exports:exportsObject,process:{env:{SUPER_ADMINS:'fixture-admin@example.test'}},require:id=>{
    if(id==='node:crypto')return require(id);
    if(id==='firebase-functions/v2/https')return{onRequest:(options,fn)=>{assert.equal(options.region,'us-central1');return fn;}};
    if(id==='firebase-admin')return{apps:[{}],firestore,auth:()=>({verifyIdToken:async(_token,revoked)=>{
      assert.equal(revoked,true);if(rejectAuth)throw Error('fixture invalid token');return claims;
    }})};
    throw Error('Unexpected import');
  },
});
async function call(body){
  let status=200,data;
  const res={status:value=>{status=value;return res;},json:value=>{data=value;return res;},send:()=>res};
  await exportsObject.org({method:'POST',body,get:()=> 'Bearer fixture-token'},res);
  return {status,data};
}
(async()=>{
  rejectAuth=true;assert.equal((await call({action:'join'})).status,401);rejectAuth=false;
  assert.equal((await call({action:'create',app:'hp',name:'Fixture'})).status,403,'Unverified email cannot acquire seller privileges');
  records.set('orgs/org-one',{app:'hp',name:'Fixture class',code:'ABC2345',seats:2,used:0,admins:['another-admin'],until:{toMillis:()=>Date.now()+86400000}});
  const joined=await call({action:'join',app:'hp',code:'ABC2345',uid:'forged-owner'});
  assert.equal(joined.data.ok,true);
  assert(records.has('org_members/signed-owner'));assert(!records.has('org_members/forged-owner'));
  assert.equal(records.get('orgs/org-one').used,1);
  assert.equal((await call({action:'join',app:'hp',code:'ABC2345'})).data.already,true);
  assert.equal(records.get('orgs/org-one').used,1,'Repeated joins must not consume seats twice');
  assert.equal((await call({action:'newcode',orgId:'org-one'})).status,403);
  await call({action:'leave',uid:'forged-owner'});
  assert(!records.has('org_members/signed-owner'));assert.equal(records.get('orgs/org-one').used,0);
  records.set('hanzi_account_deletions/signed-owner',{closed:true});
  reads.length=0;
  assert.equal((await call({action:'join',app:'hp',code:'ABC2345'})).data.error,'deleted');
  assert.equal(reads[0],'hanzi_account_deletions/signed-owner');
  assert(!records.has('org_members/signed-owner'),'Closed accounts cannot regain a seat through delayed joins');
  claims={...claims,email_verified:true};
  assert.equal((await call({action:'create',app:'hp',name:'Fixture class',seats:3})).data.ok,true);
  assert.match(records.get('orgs/generated-org').code,/^[A-Z2-9]{10}$/);
  console.log('PASS: staged organisation API rejects invalid tokens/unverified admins, derives the real UID, counts seats idempotently and checks deletion before joining.');
})().catch(error=>{console.error(error);process.exitCode=1;});
