const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),model=require('./arabic-model.js'),state=require('./course-state.js');
const {hpArTraceHit}=require('./arabic-tracing.js');
const {prepare}=require('./prepare-hanzi.cjs');const html=fs.readFileSync(prepare(),'utf8');
const data=JSON.parse(fs.readFileSync(path.join(root,'content/ar.generated.json'),'utf8'));
assert.equal(data.letters.length,28);
// Second release: the first 300 words, 30 units and 20 grammar points keep their place; A1–C1 follow them.
const LEVELS=['A1','A2','B1','B2','C1'];
assert(data.words.length>=5000);assert.equal(data.units.length,510);assert(data.grammar.length>=340);
assert.deepEqual([...new Set(data.words.map(w=>w.level))],LEVELS);assert.deepEqual([...new Set(data.units.map(u=>u.level))],LEVELS);
assert.deepEqual([...new Set(data.grammar.map(p=>p.level))],LEVELS);
assert.equal(new Set(data.words.map(w=>w.id)).size,data.words.length);assert.equal(new Set(data.grammar.map(p=>p.key)).size,data.grammar.length);
assert.deepEqual(data.units.map(u=>u.index),data.units.map((_,i)=>i+1));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'content/ar_ids.json'),'utf8'));
assert.deepEqual(manifest.words_a1.slice(0,300),Array.from({length:300},(_,i)=>`ar-a1-${String(i+1).padStart(3,'0')}`));
assert.deepEqual(data.words.slice(0,300).map(w=>w.id),manifest.words_a1.slice(0,300));
assert.deepEqual(data.grammar.slice(0,20).map(p=>p.key),manifest.grammar_a1);
assert.deepEqual(data.grammar.slice(20).map(p=>p.key),manifest.grammar);
for(const level of LEVELS)assert.deepEqual(data.words.filter(w=>w.level===level).map(w=>w.id),manifest['words_'+level.toLowerCase()]);
assert.deepEqual(manifest.letters,Array.from({length:28},(_,i)=>`ar-letter-${String(i+1).padStart(2,'0')}`));
assert.deepEqual(manifest.grammar_a1,Array.from({length:20},(_,i)=>`ar-g${String(i+1).padStart(2,'0')}`));
assert.equal((html.match(/id="d-ar"/g)||[]).length,1);
const unitWords=new Map(data.units.map(u=>[u.id,[]]));
for(const word of data.words){assert.equal(word.unit.slice(0,5),'ar-'+word.level.toLowerCase());unitWords.get(word.unit).push(word);}
for(const unit of data.units){
  const size=unitWords.get(unit.id).length;
  if(unit.index<=30)assert.equal(size,10);else assert(size>=5&&size<=14,unit.id);
  assert.equal(model.hpArUnitAllowed(unit,false),unit.index<=5);assert.equal(model.hpArUnitAllowed(unit,true),true);
}
const chinese={xp:700,coins:55,srs:{'42':{b:3,d:100}},course:'ar'};
const normalized=state.hpNormalizeCourseState(chinese);
assert.deepEqual(normalized.srs,chinese.srs);assert.equal(normalized.xp,700);
const ar=normalized.courseProgress.ar;
const before=JSON.stringify(chinese);
assert.equal(model.hpArAddRewards(ar,30,12,'2026-12-01'),12);
assert.equal(ar.xp,30);assert.equal(ar.streak,1);
model.hpArAddRewards(ar,80,12,'2026-12-03');
assert.equal(ar.streak,2);assert.equal(ar.coins,29);assert.equal(JSON.stringify(chinese),before);
assert.deepEqual(model.hpArLevel(110),{level:2,levelProgress:10,levelTarget:100});
assert.deepEqual(model.hpArScore(7,10),{accuracy:.7,stars:2});
assert.equal(model.hpArOutcome({done:true,stars:3,accuracy:1},model.hpArScore(10,10)).xp,0);
assert.equal(model.hpArOutcome({done:true,stars:1,accuracy:.4},model.hpArScore(9,10)).xp,10);
assert.equal(model.hpArOutcome({done:true,stars:1,accuracy:.5},model.hpArScore(9,10)).improvement,80);
assert.equal(model.hpArReviewOutcome({},1,model.hpArScore(1,1)).xp,3);
assert.equal(model.hpArReviewOutcome({},1,model.hpArScore(1,1)).coins,1);
assert.equal(model.hpArReviewOutcome({},10,model.hpArScore(10,10)).xp,8);
assert.equal(model.hpArReviewOutcome({},10,model.hpArScore(10,10)).coins,3);
assert.equal(model.hpArReviewOutcome({done:true,stars:1},10,model.hpArScore(10,10)).xp,0);
assert.equal(model.hpArDueWords(data,{srs:{'ar-a1-001':{b:1,d:20},42:{b:1,d:10}}},21).length,1);
assert.throws(()=>state.hpNormalizeCourseState({courseProgress:{ar:{srs:{x:{b:'bad',d:0}}}}}),/review/);
assert.throws(()=>state.hpNormalizeCourseState({courseProgress:{ar:{wrong:{x:-1}}}}),/mistake/);
const points=Array.from({length:100},(_,i)=>({x:i,y:20})),hits=new Uint8Array(100);
assert.equal(hpArTraceHit(points,hits,{x:0,y:0},{x:99,y:0},2),0);
assert(hpArTraceHit(points,hits,{x:0,y:20},{x:75,y:20},1)>=.7);
const script=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)].find(m=>!m[1].includes('application/json')&&m[2].includes('function runQuiz('))[2];
new vm.Script(script);
const ts=require('typescript'),ast=ts.createSourceFile('runtime.js',script,ts.ScriptTarget.Latest,true);
const srs=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='srsMark').getText(ast);
const sandbox={S:JSON.parse(JSON.stringify(chinese)),INTERVALS:[0,1,2,3,4,7,14,30],Date};vm.createContext(sandbox);
vm.runInContext(srs,sandbox);
const chineseSrs=JSON.stringify(sandbox.S.srs);
sandbox.ar=state.hpNewArabicProgress();
vm.runInContext("srsMark('ar-a1-001',false,ar);srsMark('ar-a1-001',true,ar)",sandbox);
assert.equal(JSON.stringify(sandbox.S.srs),chineseSrs);assert.equal(sandbox.ar.srs['ar-a1-001'].b,2);assert.equal(sandbox.ar.wrong['ar-a1-001'],1);
vm.runInContext("srsMark('42',true)",sandbox);assert.equal(sandbox.S.srs['42'].b,4);
const quizContext={hpArData:()=>data,hpArAvailableWords:()=>data.words,shuffle:x=>[...x].reverse(),tx:(a,e,z)=>z,
  LEARN_Q:{},SCREENS:{},...model};
vm.createContext(quizContext);vm.runInContext(fs.readFileSync(path.join(__dirname,'arabic-quiz.js'),'utf8'),quizContext);
const positions=new Set();
for(const unit of data.units){
  quizContext.words=unitWords.get(unit.id);
  const questions=vm.runInContext('hpArQuestions(words)',quizContext);
  assert.equal(questions.length,quizContext.words.length);
  if(unit.index<=30)assert.equal(new Set(questions.map(q=>q.k)).size,6);
  else{
    assert(new Set(questions.map(q=>q.k)).size>=3,unit.id);
    // Letter-form and vowel-mark drills belong to the beginner levels only.
    if(!['A1','A2'].includes(unit.level))assert(!questions.some(q=>['arForm','arMark'].includes(q.k)),unit.id);
  }
  for(const q of questions)if(q.build)assert(q.tiles.length>=2&&q.tiles.length<=7,unit.id);
  for(const q of questions){
    if(q.formPosition)positions.add(q.formPosition);
    if(q.opts){assert(q.opts.includes(q.answer));assert.equal(new Set(q.opts).size,q.opts.length);}
    if(q.build)assert.equal([...q.tiles].sort((a,b)=>Number(a.id)-Number(b.id)).map(t=>t.text).join(' '),q.answer);
  }
}
assert.deepEqual([...positions].sort(),['final','initial','medial']);
for(const [mode,records] of [['letter',data.letters],['grammar',data.grammar],['sound',data.phonics]]){
  for(const record of records){
    quizContext.mode=mode;quizContext.id=record.id||record.key;
    const questions=vm.runInContext('hpArPracticeQuestions(mode,id)',quizContext);
    if(mode==='grammar'){
      assert(questions.length>=2&&questions.length<=12,record.key);
      // Written gap questions keep their own answer and wrong choices.
      assert.equal(questions.filter(q=>q.k==='arFill').length,(record.quiz||[]).length,record.key);
    }else assert.equal(questions.length,3);
    for(const question of questions){assert(question.opts.includes(question.answer));assert.equal(new Set(question.opts).size,question.opts.length);assert(question.opts.length>=2);}
  }
}
let language='zh';
const viewContext={window:{},esc:value=>String(value),tx:(ar,en,zh)=>language==='ar'?ar:language==='zh'?zh:en,
  isAr:()=>language==='ar',isZh:()=>language==='zh',hpArData:()=>data};
vm.createContext(viewContext);vm.runInContext(fs.readFileSync(path.join(__dirname,'arabic-views.js'),'utf8'),viewContext);
const fixtures={
  home:{progress:{xp:30,coins:12,streak:1,courseLevel:'A1',...model.hpArLevel(30)},units:data.units.slice(0,12),nextUnit:data.units[0].id,
    level:'A1',levels:LEVELS.map(k=>({k,total:data.units.filter(u=>u.level===k).length,done:0})),unitsTotal:70,more:58},
  homeB2:{progress:{xp:30,coins:12,streak:1,courseLevel:'B2',...model.hpArLevel(30)},units:data.units.filter(u=>u.level==='B2').slice(0,12),
    level:'B2',levels:LEVELS.map(k=>({k,total:1,done:1})),unitsTotal:130,more:118},
  letters:{letters:data.letters,topics:data.phonics},letter:{letter:data.letters[0],coverage:.71},
  unit:{unit:data.units[0],words:data.words.slice(0,10)},word:{word:{...data.words[0],index:0,total:10},translitVisible:true},
  grammar:{points:data.grammar.filter(p=>p.level==='A1'),level:'A1',levels:LEVELS.map(k=>({k,total:1,done:0}))},
  point:{point:data.grammar[0]},pointMerged:{point:data.grammar.find(p=>p.key==='ar-g04')},
  pointNew:{point:data.grammar.find(p=>p.table&&p.tips&&p.mistakes&&p.level==='B1')},pointC1:{point:data.grammar[data.grammar.length-1]},
  unitC1:{unit:data.units[data.units.length-1],words:unitWords.get(data.units[data.units.length-1].id)},
  phonics:{topics:data.phonics},sound:{topic:data.phonics[0]},
  review:{words:data.words.slice(0,1),progress:{due:1}},
  result:{stars:3,accuracy:.9,xp:29,coins:12,saved:true,...model.hpArLevel(29)},
  question:{title:'练习',arabic:data.words[0].ar,options:[{text:data.words[0].zh}]},feedback:{ok:true}
};
for(language of ['ar','en','zh'])for(const [kind,fixture] of Object.entries(fixtures)){
  const markup=viewContext.window.hpArView(kind.replace(/(B2|Merged|New|C1)$/,''),fixture);
  assert(markup.length>60,kind);assert(!/undefined|NaN|页面出错了|Something went wrong|حدث خطأ في العرض/.test(markup),kind);
}
console.log(`PASS: 28 letters; ${data.words.length} words in ${data.units.length} units and ${data.grammar.length} grammar points across A1–C1; the first 300 word IDs, 30 ten-word units and 20 grammar keys are unchanged.`);
console.log('PASS: six exercise types, unique choices, RTL sentence reconstruction, 70% outline coverage.');
console.log('PASS: free/verified-Pro rules, replay economy, retained learning days, XP level rewards.');
console.log('PASS: existing SRS reused; default Chinese owner and separate Arabic owner preserved.');
console.log('PASS: generated HTML syntax and lazy JSON; invalid Arabic review/mistake imports rejected.');
console.log('PASS: all letter/grammar/phonics practice questions and the learning views of every level in AR/EN/zh-Hans (render fixtures).');
