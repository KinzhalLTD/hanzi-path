// No device, external account, purchase, or production data is touched.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {createHash}=require('node:crypto');
const {prepare}=require('./prepare-hanzi.cjs');
const {hpMigrateCourseState,hpCourseUnits,hpDecodeProgressCode}=require('./course-compatibility.js');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'source/hanzi-path.html'),'utf8');
const manifest=require('../source/release-manifest.json');
const hash=text=>createHash('sha256').update(text).digest('hex');
const datasets=html=>Object.fromEntries([...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
  .filter(([,attrs])=>attrs.includes('application/json'))
  .map(([,attrs,data])=>[/id="([^"]+)"/.exec(attrs)[1],data]));
const original=datasets(source), bundled=datasets(fs.readFileSync(prepare(),'utf8'));
assert.equal(hash(source),manifest.importedSourceSha256);
assert.deepEqual(Object.keys(bundled).filter(key=>!['d-ar','d-ar-reference','d-ar-plus','d-ar-expansion'].includes(key)),Object.keys(original));
assert.deepEqual(Object.keys(bundled).filter(key=>!(key in original)).sort(),['d-ar','d-ar-expansion','d-ar-plus','d-ar-reference']);
assert.deepEqual(JSON.parse(bundled['d-ar']),require('../content/ar.generated.json'));
assert.deepEqual(JSON.parse(bundled['d-ar-reference']),require('../content/ar-reference.json'));
assert.deepEqual(JSON.parse(bundled['d-ar-plus']),require('../content/ar.plus.generated.json'));
assert.deepEqual(JSON.parse(bundled['d-ar-expansion']),require('./load-arabic-expansion.cjs')());
for(const key of Object.keys(original)) assert.equal(hash(bundled[key]),hash(original[key]),`Course dataset changed: ${key}`);
const words=JSON.parse(original['d-w']),byId=Object.fromEntries(words.map(word=>[word.id,word]));
assert.equal(words.length,5196);
for(let id=1;id<=4995;id++) assert(byId[id],`Missing saved word ${id}`);
const legacy=hpMigrateCourseState({lang:'ar',xp:430,coins:85,units:{'1-15':1,'2-14':1},srs:{154:{b:3}},owned:['ink']});
assert.equal(legacy.hpCurriculum,'legacy-v1');
assert.equal(legacy.xp,430);
assert.deepEqual(legacy.owned,['ink']);
for(let level=1;level<=6;level++){
  const [start,end]=manifest.legacyWordIdRanges[level-1];
  const latest=words.filter(word=>word.l===level);
  const units=hpCourseUnits(level,latest,byId,legacy);
  const oldUnits=Math.ceil((end-start+1)/10);
  const savedWords=units.slice(0,oldUnits).flat().map(word=>word.id);
  assert.deepEqual(savedWords,Array.from({length:end-start+1},(_,i)=>start+i));
  const fresh=hpCourseUnits(level,latest,byId,{hpCurriculum:'release-2026-11'});
  assert.deepEqual(fresh.flat().map(word=>word.id),latest.map(word=>word.id));
  assert(fresh.length<2 || fresh.at(-1).length>=5);
}
assert.deepEqual(hpCourseUnits(1,words.filter(w=>w.l===1),byId,legacy)[15].map(w=>w.id),[151,152,153,154]);
const encode=value=>'HP1:'+Buffer.from(JSON.stringify(value)).toString('base64');
assert.equal(hpDecodeProgressCode(encode(legacy)).hpCurriculum,'legacy-v1');
assert.equal(hpDecodeProgressCode(encode({xp:1,coins:10,srs:{},units:{}})).hpCurriculum,'release-2026-11');
for(const value of [
  {xp:-1,coins:10,srs:{},units:{}},{xp:1,coins:10,srs:null,units:{}},
  {xp:1,coins:10,srs:{},units:[]},{xp:1,coins:10,srs:{},units:{},hpCurriculum:'unknown'},
  JSON.parse('{"xp":1,"coins":10,"srs":{"__proto__":{}},"units":{}}'),
]) assert.throws(()=>hpDecodeProgressCode(encode(value)));
assert.throws(()=>hpDecodeProgressCode('not a progress code'));
assert.throws(()=>hpMigrateCourseState(JSON.parse('{"__proto__":{}}')));
assert.equal(require('../app.json').expo.ios.bundleIdentifier,'app.replit.hanzipath');
assert.equal(require('../store/listing.json').bundleId,'app.replit.hanzipath');

function transactionFixture({native=false,fail=false}={}){
  const old={xp:20}, saved=new Map([['save',JSON.stringify(old)],['save:before-release-merge','backup']]);
  const app={inert:false};
  let resolve,request;
  const context=vm.createContext({
    S:old,RN:native,KEY:'save',hpBrowserLoadFailed:false,window:{__hanziHydrated:true},
    $:()=>app,hpLocalOnly(){},document:{addEventListener(){},removeEventListener(){}},
    localStorage:{setItem:(key,value)=>{if(fail) throw Error('full');saved.set(key,value);},removeItem:key=>saved.delete(key)},
    native:(type,data)=>{request={type,...data};return new Promise(done=>{resolve=done;});},
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname,'progress-transfer.js'),'utf8'),context);
  return {context,old,saved,app,reply:value=>resolve(value),request:()=>request};
}
(async()=>{
  const pending=transactionFixture({native:true}), next={xp:80};
  const operation=pending.context.hpReplaceProgress(next,{clearBackup:true});
  assert.equal(pending.context.S,pending.old,'Do not present unacknowledged imported data');
  assert.equal(pending.app.inert,true);
  assert.equal(pending.request().clearBackup,true);
  pending.reply({ok:true});
  assert.equal(await operation,true);
  assert.equal(pending.context.S,next);
  assert.equal(pending.app.inert,false);
  const failed=transactionFixture({native:true});
  const rejected=failed.context.hpReplaceProgress(next);
  failed.reply({ok:false});
  assert.equal(await rejected,false);
  assert.equal(failed.context.S,failed.old);
  assert.equal(failed.context.hpReplacingProgress,false);
  const full=transactionFixture({fail:true});
  assert.equal(await full.context.hpReplaceProgress(next),false);
  assert.equal(full.context.S,full.old);
  assert.equal(full.saved.get('save'),JSON.stringify(full.old));
  const reset=transactionFixture();
  assert.equal(await reset.context.hpReplaceProgress({xp:0},{clearBackup:true}),true);
  assert.equal(reset.saved.has('save:before-release-merge'),false);
  assert.equal(reset.saved.get('save'),'{"xp":0}');
  console.log('PASS: imported source hash, 9 intact datasets, all 4,995 saved word IDs, old/new lesson paths, transfer validation, atomic persistence/rejection, backup erasure, bundle identity.');
})().catch(error=>{console.error(error);process.exitCode=1;});
