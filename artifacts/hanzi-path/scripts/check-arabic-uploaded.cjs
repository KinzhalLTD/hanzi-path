// Exercise the actual supplementary renderers and acknowledged reward ledger.
// No provider, user account, recording, purchase or native device is simulated as real.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const data=require('../content/ar-reference.json'),core=require('./arabic-model'),extra=require('./arabic-extras-model');
const {hpNormalizeCourseState}=require('./course-state');
assert.equal(data.referenceLetters.length,28);
assert.equal(Object.keys(data.referenceUnits).length,3);
assert.equal(Object.values(data.referenceUnits).reduce((n,u)=>n+u.words.length,0),30);
assert.equal(data.referenceGrammar.length,3);assert.equal(data.checkpoint.length,5);
let paid=false,blocked=0,round,buttons={};
const node=()=>({dataset:{},textContent:'',disabled:false});
const m={innerHTML:'',isConnected:true,querySelector:()=>node(),insertAdjacentHTML(_,html){this.innerHTML+=html;}};
const ctx=vm.createContext({
  ...core,...extra,SCREENS:{arhome(){},ardialogues(){},async arletter(){}},window:{hpArIcon:()=>''},
  S:hpNormalizeCourseState({course:'ar',lang:'en',xp:777,coins:19}),hpArEpoch:0,
  tx:(a,e)=>e,esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
  hpArExtraData:()=>structuredClone(data),hpArData:()=>require('../content/ar.generated.json'),
  hpArContentAccess:()=>paid,hpCoursePro:()=>blocked++,hpArMissing(el){el.innerHTML='MISSING';},
  hpArXWords:()=>[],hpArAudioBind(){},hpArXBind(){},hpArXGames:()=>[],go:name=>{ctx.lastRoute=name;},
  hpArProgress:()=>ctx.S.courseProgress.ar,hpArDraft:()=>JSON.parse(JSON.stringify(ctx.S)),
  hpArXLessonPage(el,title,html,bind){el.innerHTML='<h1>'+ctx.esc(title)+'</h1>'+html;if(bind)bind();},
  hpArXPlayQuiz(el,game,questions){round={game,questions};},
  $:selector=>buttons[selector]||(buttons[selector]=node()),
  today:()=>'2026-12-01',SFX:{win(){}},haptic(){},
  hpReplaceProgress:async draft=>{ctx.S=draft;return true;}
});
vm.runInContext(fs.readFileSync(path.join(__dirname,'arabic-uploaded-lessons.js'),'utf8'),ctx);
for(const key of ['uploaded:unit:constructor','uploaded:grammar:__proto__','uploaded:unit:u1:extra','uploaded:checkpoint:extra'])
  assert.equal(ctx.hpArReferenceLocked(key),true);
ctx.SCREENS.arrefword(m,{id:'u2:0'});assert.equal(blocked,1);
assert(!m.innerHTML.includes(data.referenceUnits.u2.words[0][0]),'Paid source words must not render through direct routes');
ctx.SCREENS.arrefunit(m,{id:'constructor'});assert.equal(m.innerHTML,'MISSING');
paid=true;
for(const [id,u] of Object.entries(data.referenceUnits)){
  for(let i=0;i<u.words.length;i++){
    ctx.SCREENS.arrefword(m,{id:id+':'+i});
    for(const value of u.words[i].filter(Boolean))assert(m.innerHTML.includes(ctx.esc(value)),'Every supplied word field must render');
    if(u.words[i][5])assert(m.innerHTML.includes('data-ar-audio="'+ctx.esc(u.words[i][5])+'"'),'Examples must be hearable');
  }
  ctx.SCREENS.arrefunit(m,{id});buttons['#hp-ar-upload-practice'].onclick();
  assert.equal(round.questions.length,u.words.length);
  for(const q of round.questions){
    assert(q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.options.length);
  }
}
for(let i=0;i<data.referenceGrammar.length;i++){
  const g=data.referenceGrammar[i];ctx.SCREENS.arrefgrammar(m,{id:String(i)});
  assert(m.innerHTML.includes(ctx.esc(ctx.hpArReferenceText(g.ex))));
  for(const row of [...g.eg,...(g.table||[])])for(const value of row)
    assert(m.innerHTML.includes(ctx.esc(ctx.hpArReferenceText(value))),'Grammar examples and all verb-table cells must render');
  buttons['#hp-ar-upload-grammar-practice'].onclick();assert.equal(round.questions[0].answer,g.bad[1]);
}
ctx.SCREENS.arrefcheckpoint(m);assert.equal(round.questions.length,5);
for(const q of round.questions)assert(q.options.includes(q.answer));
for(const [id,d] of Object.entries(data.dialogues)){
  ctx.SCREENS.ardialogues(m,{id});buttons['#hp-ar-upload-dialogue-practice'].onclick();
  assert.equal(round.questions.length,d.lines.filter(l=>l[0]==='B'&&l[4]?.length).length);
  for(const q of round.questions){assert(q.options.includes(q.answer));assert(q.options.length>=2);}
}
assert.equal(ctx.hpArXWords().length,30);
console.log('PASS all supplied words, examples/audio, grammar tables, checkpoint questions and direct-route access guards.');
async function rewards(){
  const letters=require('../content/ar.generated.json').letters;
  for(const r of data.referenceLetters){
    const letter=letters.find(l=>l.letter===r[0]);assert(letter,'Every supplied letter must map to a real letter');
    m.innerHTML='';await ctx.SCREENS.arletter(m,{id:letter.id});
    for(const i of [1,2,4,5,6,7])assert(m.innerHTML.includes(ctx.esc(r[i])),'Every supplied letter note and example must render');
  }
  vm.runInContext(fs.readFileSync(path.join(__dirname,'arabic-games-runtime.js'),'utf8'),ctx);
  for(const key of ['uploaded:unit:u1','uploaded:unit:u2','uploaded:unit:u3','uploaded:grammar:0','uploaded:grammar:1','uploaded:grammar:2','uploaded:dialogue:d1','uploaded:dialogue:d2','uploaded:checkpoint']){
    await ctx.hpArXFinish(m,key,1,'fixture');
    assert(ctx.S.courseProgress.ar.quests['extra:'+key].done);
    const xp=ctx.S.courseProgress.ar.xp;
    buttons['#arx-result-next'].onclick();assert.equal(ctx.lastRoute,'arreference');
    await ctx.hpArXFinish(m,key,1,'replay');assert.equal(ctx.S.courseProgress.ar.xp,xp,'Replays cannot farm XP');
  }
  const before=JSON.stringify(ctx.S);paid=false;
  await ctx.hpArXFinish(m,'uploaded:unit:u2',1,'locked');
  assert.equal(JSON.stringify(ctx.S),before,'Access must be rechecked before rewards');
  const restored=hpNormalizeCourseState(JSON.parse(JSON.stringify(ctx.S)));
  assert(restored.courseProgress.ar.quests['extra:uploaded:checkpoint'].done);
  assert.equal(ctx.S.xp,777);assert.equal(ctx.S.coins,19);
  console.log('PASS source exercises → acknowledged rewards → next goal, replay protection, normalized persistence and Chinese progress isolation.');
}
rewards().catch(e=>{console.error(e);process.exitCode=1;});
