// Offline content/view regression tests. No purchase, account or native speech is faked as verified.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const load=require('./load-arabic-expansion.cjs'),{hpArExpandedCatalogue}=require('./arabic-expansion-model');
const original=require('../content/ar-reference.json'),pack=load(),before=JSON.stringify(original);
const data=hpArExpandedCatalogue(original,pack);
assert.equal(JSON.stringify(original),before,'imported source must not be mutated');
for(const [id,card] of Object.entries(original.cards))assert.deepEqual(data.cards[id],card);
for(const [id,unit] of Object.entries(original.referenceUnits))assert.deepEqual(data.referenceUnits[id],unit);
for(const key of ['referenceLetters','referenceGrammar','dialogues','checkpoint','proverbs','timeline','recipe'])
  assert.deepEqual(data[key],original[key]);
assert.equal(Object.values(pack.cards).filter(c=>c.kind==='wisdom').length,8);
assert.equal(Object.values(pack.cards).filter(c=>c.kind==='culture').length,4);
assert.equal(Object.keys(data.cards).length,19);
assert.equal(Object.keys(data.referenceUnits).length,6);
assert.equal(Object.values(pack.units).reduce((n,u)=>n+u.words.length,0),30);
assert.equal(data.chapters.find(c=>c.k==='wisdom').cards.length,8);
assert.equal(data.enrichment.languageReview,'pending');
let photoBytes=0;
for(const [id,p] of Object.entries(pack.photos)){
  const bytes=fs.readFileSync(path.join(__dirname,'../assets/arabic-photos',id+'.webp'));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length<120000);photoBytes+=bytes.length;
  assert.ok(p.source.startsWith('https://commons.wikimedia.org/wiki/File:'));
}
assert.ok(photoBytes<320000,'keep all four bundled photos below 320 KB');
assert.equal(pack.photos.palms.license,'CC BY-SA 4.0');
assert.match(pack.photos.weaving.caption.en,/United Arab Emirates/);
assert.match(pack.photos.diriyah.caption.en,/Reconstructed/);
const bad=edit=>{const p=structuredClone(pack);edit(p);return ()=>hpArExpandedCatalogue(original,p);};
assert.throws(bad(p=>{p.cards.hatim=p.cards['wisdom-seed'];}),/collision/);
assert.throws(bad(p=>{delete p.cards['wisdom-seed'].readEn;}),/readEn/);
assert.throws(bad(p=>{p.cards['wisdom-seed'].src='https://example.com';}),/fiction/);
assert.throws(bad(p=>{p.wisdomChapter.cards.pop();}),/exactly one/);

let lang='en',paid=false,blocked=0,questions=null,routed=null,finished=null,opened=null,buttons={};
const node=()=>({dataset:{},classList:{add(){}},setAttribute(){}});
const ctx=vm.createContext({
  window:{hpArTabView:()=>'<div>legacy</div>',hpArIcon:()=>'',hpArPhotoAssets:Object.fromEntries(
    Object.keys(pack.photos).map(id=>[id,'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'../assets/arabic-photos',id+'.webp')).toString('base64')]))},
  tx:(a,e,z)=>({ar:a,en:e,zh:z})[lang],esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
  hpArExtraData:()=>data,hpArContentAccess:()=>paid,hpArMissing:m=>{m.innerHTML='MISSING';},hpCoursePro:()=>blocked++,
  hpArData:()=>({words:[]}),hpArUnit:()=>({}),hpArAllowed:()=>false,hpArProgress:()=>({quests:{}}),hpArIsDone:()=>false,
  hpArAudioBind(){},hpArXBind(){},hpArXView(){},hpArXGames:()=>[],
  SCREENS:{arhome(){},async arletter(){}},hpArEpoch:0,hpArXWords:()=>[],hpArXPlain:s=>String(s||''),
  hpArXShuffle:a=>a,hpArXLessonPage(m,title,html,bind){m.innerHTML='<h1>'+ctx.esc(title)+'</h1>'+html;bind?.();},
  hpArXPlayQuiz(m,g,q){questions={game:g,rows:q};},
  $:selector=>buttons[selector]||(buttons[selector]=node()),go:(name,arg)=>{routed={name,arg};},
  $$:(selector,m)=>m.buttons?.filter(b=>selector==='[data-arx-route]'?b.dataset.arxRoute:selector==='[data-arx-action]'?b.dataset.arxAction:false)||[],
  openUrl:url=>{opened=url;},toast(){},SFX:{bad(){}}
});
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
vm.runInContext(read('arabic-extras-model.js'),ctx);
vm.runInContext(read('arabic-expanded-views.js'),ctx);
vm.runInContext(read('arabic-uploaded-lessons.js'),ctx);
assert.equal(ctx.window.hpArTabView('card',{card:original.cards.hatim}),'<div>legacy</div>');
const correctPositions=new Set();
for(lang of ['ar','en','zh'])for(const [id,card] of Object.entries(data.cards).filter(([,c])=>c.expansion)){
  const html=ctx.window.hpArTabView('card',{id,card,done:true,backChapter:'wisdom'});
  assert.match(html,/data:image\/webp;base64,/);assert.match(html,/data-ar-rate="0.55"/);
  assert.ok(html.includes(ctx.esc(card.read)));
  assert.equal((html.match(/data-arx-correct="1"/g)||[]).length,1);
  assert.equal((html.match(/data-arx-correct="0"/g)||[]).length,2);
  [...card.qAr,...card.q].forEach(text=>assert.ok(html.includes(ctx.esc(text))));
  assert.match(html,/data-hp-example=/);
  assert.ok(html.includes(ctx.esc(card.readzh)));
  assert.ok(html.includes(pack.photos[card.photo].author.replaceAll('&','&amp;')));
  assert.match(html,/photo-source/);assert.match(html,/photo-license/);
  const choices=[...html.matchAll(/data-arx-correct="([01])"/g)].map(m=>m[1]);
  correctPositions.add(choices.indexOf('1'));
}
assert.equal(correctPositions.size,3,'correct answers should occupy all three positions');
const m={innerHTML:'',querySelector:()=>null};
for(lang of ['ar','en','zh'])for(const [id,u] of Object.entries(pack.units)){
  paid=false;blocked=0;buttons={};ctx.SCREENS.arrefunit(m,{id});
  assert.equal(blocked,u.lv==='A1'?0:1,'A2 practice must require verified Arabic access');
  paid=true;blocked=0;ctx.SCREENS.arrefunit(m,{id});
  assert.ok(m.innerHTML.includes(ctx.esc(u.titles[lang])));assert.match(m.innerHTML,/data:image\/webp/);
  buttons['#hp-ar-upload-practice'].onclick();
  assert.equal(questions.game.key,'uploaded:unit:'+id);assert.equal(questions.rows.length,10);
  questions.rows.forEach(q=>{assert.equal(q.options.length,4);assert.ok(q.options.includes(q.answer));});
  for(let i=0;i<u.words.length;i++){
    ctx.SCREENS.arrefword(m,{id:id+':'+i});
    assert.ok(m.innerHTML.includes(ctx.esc(u.words[i][5])));assert.ok(m.innerHTML.includes('Hear the example')||lang!=='en');
  }
}
const dictionary=ctx.hpArXWords();
assert.ok(ctx.hpArXSearch(dictionary,'perseverance','A2').some(w=>w.ar==='مُثَابَرَةٌ'));
// Exercise the actual click binder, but keep reward acknowledgements/provider services isolated.
vm.runInContext(read('arabic-tabs-runtime.js'),ctx);
ctx.hpArExtraData=()=>data;
ctx.hpArXFinish=(m,key,score)=>{finished={key,score};};
for(const id of Object.keys(pack.cards)){
  const b=node();b.dataset={arxAction:'culture-quiz',arxId:id,arxCorrect:'1'};
  ctx.hpArXBind({buttons:[b]});b.onclick();
  assert.equal(finished.key,'culture:'+id);assert.equal(finished.score,1);
}
for(const [id,photo] of Object.entries(pack.photos))for(const action of ['photo-source','photo-license']){
  const b=node();b.dataset={arxAction:action,arxId:id};
  ctx.hpArXBind({buttons:[b]});b.onclick();
  assert.equal(opened,action==='photo-source'?photo.source:photo.licenseUrl);
}
for(const [id,want] of [['culture-wisdom-seed-0','wisdom-seed'],['uploaded-extra-values-9','extra-values:9']]){
  const b=node();b.dataset={arxRoute:'arword',arxId:id};
  ctx.hpArXBind({buttons:[b]});b.onclick();assert.equal(routed.arg.id,want);
}
console.log('Arabic enrichment: 12 complete trilingual readings, 3 lessons/30 word exercises, 4 credited offline photos ('+photoBytes+' bytes), access/audio/quiz/routes passed.');
