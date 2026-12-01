const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path'),ts=require('typescript');
const text=fs.readFileSync(path.join(__dirname,'../components/LessonView.tsx'),'utf8');
const ast=ts.createSourceFile('LessonView.tsx',text,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const fn=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='playSpeech').getText(ast);
const compiled=ts.transpileModule(fn,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
async function fixture(voices,language='ar-SA',current=()=>true){
  const calls=[],results=[],boundaries=[];
  const context={Speech:{getAvailableVoicesAsync:async()=>{if(voices instanceof Error)throw voices;return voices;},
    speak:(text,options)=>{calls.push({text,...options});options.onBoundary?.({charIndex:0});options.onBoundary?.({charIndex:-1});options.onBoundary?.({charIndex:text.length});options.onDone();}}};
  vm.createContext(context);vm.runInContext(compiled,context);
  await context.playSpeech('مَرْحَبًا',language,.55,false,current,result=>results.push(result),index=>boundaries.push(index));
  return {calls,results,boundaries};
}
(async()=>{
  const stop=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='stopSpeech').getText(ast);
  const stopContext={Speech:{stop:async()=>{}}};
  vm.createContext(stopContext);vm.runInContext(ts.transpileModule(stop,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,stopContext);
  assert.equal(await stopContext.stopSpeech(),true);
  stopContext.Speech.stop=async()=>{throw Error('device stopping');};
  assert.equal(await stopContext.stopSpeech(),false,'contain rejected native stop, including unmount');
  assert.match(text,/stopSpeech\(\)\.then\(ok => reply\(id, \{ ok \}\)\)/,'acknowledge speech-stop bridge requests');
  const voicesScript=fs.readFileSync(path.join(__dirname,'example-audio.js'),'utf8').split('let hpExampleEpoch')[0];
  const listeners=new Set();let installed=[];
  const engine={getVoices:()=>installed,addEventListener:(_,f)=>listeners.add(f),removeEventListener:(_,f)=>listeners.delete(f)};
  const voiceContext={window:{speechSynthesis:engine},setTimeout,clearTimeout};
  vm.createContext(voiceContext);vm.runInContext(voicesScript,voiceContext);
  const loading=voiceContext.hpWaitForDeviceVoices();
  assert.equal(listeners.size,1);
  installed=[{lang:'ar-SA',localService:true}];listeners.forEach(f=>f());
  assert.equal((await loading)[0].lang,'ar-SA');
  assert.equal(listeners.size,0,'voice-loading listeners are removed');
  assert.equal((await voiceContext.hpWaitForDeviceVoices()).length,1);
  const sa={identifier:'sa-local',language:'ar-SA',quality:'Default'},eg={identifier:'eg-local',language:'ar-EG',quality:'Enhanced'};
  const selected=await fixture([eg,sa]);
  assert.equal(selected.calls[0].voice,'sa-local');assert.equal(selected.calls[0].rate,.55);assert.equal(selected.results[0].ok,true);
  assert.deepEqual(selected.boundaries,[0],'forward real in-range word offsets only');
  assert.equal((await fixture([{identifier:'standard',language:'ar-001',quality:'Default'}])).calls[0].language,'ar-001');
  assert.equal((await fixture([])).results[0].unavailable,true);
  assert.equal((await fixture(new Error('voice lookup failed'))).results[0].unavailable,true);
  assert.equal((await fixture([sa],'ar-SA',()=>false)).calls.length,0);
  const mandarin={identifier:'mandarin-local',language:'zh-CN',quality:'Enhanced'};
  assert.equal((await fixture([eg,mandarin],'zh-CN')).calls[0].voice,'mandarin-local');
  assert.equal((await fixture([eg],'zh-CN')).results[0].unavailable,true);
  console.log('PASS: native Arabic installed-voice selection, Saudi preference, MSA fallback, slow rate, unavailable/error/cancel handling (SDK fixtures).');
  console.log('PASS: existing Mandarin voice selection and missing-Mandarin handling preserved (SDK fixtures).');
  console.log('PASS: native stop failure containment/acknowledgement and asynchronous browser voice loading/cleanup.');
})().catch(error=>{console.error(error);process.exitCode=1;});
