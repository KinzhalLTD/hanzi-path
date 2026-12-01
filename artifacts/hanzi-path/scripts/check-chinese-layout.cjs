const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const css=read('chinese-polish.css').replace(/\/\*[\s\S]*?\*\//g,'');
// Split selector lists without splitting commas inside :is(), :not(), etc.
for(const [,raw]of css.matchAll(/([^{}]+)\{/g)){
  const list=raw.trim();if(list.startsWith('@'))continue;
  let depth=0,part='';
  for(const char of list+','){
    if(char==='('||char==='[')depth++;
    if(char===')'||char===']')depth--;
    if(char===','&&depth===0){
      assert(part.trim().startsWith(':root[data-course="zh"]'),'Unscoped Chinese styling: '+part);
      part='';
    }else part+=char;
  }
}
assert.match(css,/prefers-reduced-motion/);
assert.match(css,/@media/);
assert(!/display\s*:\s*none|visibility\s*:\s*hidden/.test(css),'Never hide existing course controls');
const names=['home','me','level','dict','culture','games','writehub','review','word'];
for(const course of ['zh','ar']){
  let calls=0;
  const S={course,xp:123,pro:false},before=JSON.stringify(S);
  const SCREENS=Object.fromEntries(names.map(name=>[name,function(main,arg){
    assert.equal(arg,'original argument');calls++;main.onclick=originalHandler;return name;
  }]));
  function originalHandler(){}
  vm.runInNewContext(read('chinese-polish.js'),{SCREENS,S});
  for(const name of names){
    const classes=[],seasonal={onclick:originalHandler};let moves=0;
    const practice={after(node){assert.equal(node,seasonal);moves++;}};
    const main={querySelector(selector){return selector==='#fban'?seasonal:practice;},classList:{add(...args){classes.push(...args);}}};
    assert.equal(SCREENS[name](main,'original argument'),name);
    assert.equal(main.onclick,originalHandler);
    assert.deepEqual(classes,course==='zh'?['hp-zh-screen','hp-zh-'+name]:[]);
    assert.equal(moves,course==='zh'&&name==='home'?1:0);
    assert.equal(seasonal.onclick,originalHandler);
  }
  assert.equal(calls,names.length);assert.equal(JSON.stringify(S),before);
}
assert(read('prepare-hanzi.cjs').includes("'chinese-polish.css'"));
assert(read('prepare-hanzi.cjs').includes("'chinese-polish.js'"));
console.log('PASS: Chinese-only card styling; existing renderers, arguments, handlers and returns preserved; no progress or paid-access mutation; Arabic untouched.');
