const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const model=require('./arabic-extras-model'),rules=require('./arabic-model'),state=require('./course-state');
const data=require('../content/ar-reference.json'),core=require('../content/ar.generated.json');
assert.equal(Object.keys(data.cards).length,7);assert.equal(data.chapters.length,8);
assert.equal(data.provenance.reviewed,false,'Never claim human review from an imported design');
for(const c of Object.values(data.cards)){
  assert(c.read&&c.readzh&&c.words.length&&c.q.length===4);
  assert.equal(new URL(c.src).protocol,'https:');
}
assert.equal(model.hpArXPlain('مَرْحَبًا'),'مرحبا');
assert.equal(model.hpArXSearch(core.words,'marhaban').length,1);
assert(model.hpArXSearch(core.words,'你好').length);
for(const key of ['riddles','proverb','root','camel'])for(const q of model.hpArXQuiz(key,data,core.words.slice(0,50))){
  assert(q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.options.length);
}
let s=model.hpArXMancalaNew();
assert.equal(model.hpArXMancalaMove(s,7),s,'Reject the other player’s pit');
s=model.hpArXMancalaMove(s,2);assert.equal(s.turn,0,'Own store grants another turn');
for(let run=0;run<40;run++){
  s=model.hpArXMancalaNew();
  for(let i=0;!s.over&&i<600;i++){
    const pits=s.board.map((n,p)=>({n,p})).filter(x=>x.n&&(s.turn===0?x.p<6:x.p>6&&x.p<13));
    s=model.hpArXMancalaMove(s,pits[(i+run)%pits.length].p);
    assert.equal(s.board.reduce((a,b)=>a+b,0),48,'Conserve every seed');
  }
  assert(s.over,'A full game must terminate');
}
let siga=model.hpArXSigaNew();
assert.equal(model.hpArXSigaMove(siga,-1,12),siga,'Centre reserved during placement');
for(let i=0;i<24;i++){
  const legal=model.hpArXSigaLegal(siga,siga.turn);
  siga=model.hpArXSigaMove(siga,...legal[0]);
}
assert.equal(siga.phase,'move');assert.equal(siga.board.filter(Boolean).length,24);
const capture={...model.hpArXSigaNew(),phase:'move',turn:1,board:Array(25).fill(0)};
capture.board[0]=1;capture.board[3]=1;capture.board[2]=2;capture.board[24]=2;capture.board[20]=1;
const taken=model.hpArXSigaMove(capture,0,1);assert.equal(taken.board[2],0,'Sandwich captures opponent');
assert.equal(capture.board[2],2,'Do not mutate prior state');
console.log('PASS Arabic reference data, normalized search, six-game rules and unique question choices.');
async function rewardChecks(){
  const buttons={};let approve;
  const ctx=vm.createContext({console,window:{hpArIcon:()=>'<svg></svg>'},SCREENS:{},
    S:state.hpNormalizeCourseState({course:'ar',xp:777,coins:19,lang:'en'}),
    hpArEpoch:1,hpArXGames:()=>[{key:'mancala',locked:false}],hpArOutcome:rules.hpArOutcome,
    hpArAddRewards:rules.hpArAddRewards,today:()=>'2026-12-01',
    tx:(a,e)=>e,esc:s=>String(s),SFX:{win(){}},haptic(){},go(){},
    $:id=>buttons[id]||(buttons[id]={}),hpArDraft:()=>JSON.parse(JSON.stringify(ctx.S))});
  ctx.hpReplaceProgress=next=>new Promise(resolve=>{approve=ok=>{if(ok)ctx.S=next;resolve(ok);};});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'arabic-games-runtime.js'),'utf8'),ctx);
  const m={isConnected:true,innerHTML:''};
  let write=ctx.hpArXFinish(m,'mancala',1,'win');
  assert.equal(ctx.S.courseProgress.ar.xp,0);approve(false);await write;
  assert.equal(ctx.S.courseProgress.ar.xp,0,'Failed save cannot grant rewards');
  write=buttons['#arx-result-retry'].onclick();approve(true);await write;
  assert.equal(ctx.S.courseProgress.ar.xp,30);assert.equal(ctx.S.courseProgress.ar.coins,12);
  write=ctx.hpArXFinish(m,'mancala',1,'replay');approve(true);await write;
  assert.equal(ctx.S.courseProgress.ar.xp,30,'Repeats cannot farm rewards');
  assert.equal(ctx.S.xp,777);assert.equal(ctx.S.coins,19,'Chinese economics untouched');
  assert(ctx.S.courseProgress.ar.quests['extra:mancala'].done);
  const ack=ctx.hpReplaceProgress;
  ctx.hpReplaceProgress=async()=>{throw new Error('Storage bridge rejection fixture');};
  await ctx.hpArXFinish(m,'mancala',1,'replay');
  assert(m.innerHTML.includes('Could not save. Retry.'),'Rejected writes must show retry, not strand the result');
  assert.equal(ctx.S.courseProgress.ar.xp,30);
  ctx.hpReplaceProgress=ack;
  write=buttons['#arx-result-retry'].onclick();approve(true);await write;
  assert.equal(ctx.S.courseProgress.ar.xp,30,'Retrying a rejected write cannot farm a reward');
  ctx.SFX.win=()=>{throw new Error('Unavailable audio fixture');};
  write=ctx.hpArXFinish(m,'mancala',1,'replay');approve(true);await write;
  assert(m.innerHTML.includes('Play again'),'Acknowledged results must remain usable if an effect fails');
  assert.equal(buttons['[role="status"]'].textContent,'Progress saved. Effects unavailable.');
  console.log('PASS real game result/save bindings: failed save, retry, replay protection and Chinese progress isolation.');
}
rewardChecks().catch(e=>{console.error(e);process.exitCode=1;});
