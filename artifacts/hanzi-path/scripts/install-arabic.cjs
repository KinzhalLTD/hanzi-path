const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),ts=require('typescript');
module.exports=function installArabic(html){
  const root=path.resolve(__dirname,'..');
  const hashes=JSON.parse(fs.readFileSync(path.join(root,'content/ar.generated.sources.json'),'utf8'));
  for(const [name,expected] of Object.entries(hashes)){
    const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,name))).digest('hex');
    if(actual!==expected)throw Error(`Arabic source changed: run python3 -I scripts/ar_build.py before packaging (${name})`);
  }
  const data=fs.readFileSync(path.join(root,'content/ar.generated.json'),'utf8').replaceAll('<','\\u003c');
  const reference=fs.readFileSync(path.join(root,'content/ar-reference.json'),'utf8').replaceAll('<','\\u003c');
  const plus=fs.readFileSync(path.join(root,'content/ar.plus.generated.json'),'utf8').replaceAll('<','\\u003c');
  const pack=require('./load-arabic-expansion.cjs')();
  // Fail the build, rather than ship missing translations or changed source IDs.
  const expanded=require('./arabic-expansion-model.js').hpArExpandedCatalogue(JSON.parse(reference),pack);
  require('./arabic-culture-library-model.js').hpArCompleteCultureLibrary(expanded,pack.library);
  const expansion=JSON.stringify(pack).replaceAll('<','\\u003c');
  html=html.replace('</head>',()=>`<script type="application/json" id="d-ar">${data}</script><script type="application/json" id="d-ar-reference">${reference}</script><script type="application/json" id="d-ar-plus">${plus}</script><script type="application/json" id="d-ar-expansion">${expansion}</script></head>`);
  let installed=false;
  html=html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g,(all,attrs,source)=>{
    if(attrs.includes('application/json')||!source.includes('function runQuiz('))return all;
    const ast=ts.createSourceFile('hanzi.js',source,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
    const edits=[];
    for(const node of ast.statements){
      if(!ts.isFunctionDeclaration(node))continue;
      if(node.name?.text==='srsMark'){
        const old=node.getText(ast);
        const next=old.replace('srsMark(id,ok)','srsMark(id,ok,owner=S)').replace(/\bS\./g,'owner.');
        if(next===old)throw Error('SRS owner adapter anchor changed');
        edits.push({start:node.getStart(ast),end:node.end,text:next});
      }
      if(node.name?.text!=='runQuiz')continue;
      let quiz=node.getText(ast);
      const replace=(from,to)=>{
        if(!quiz.includes(from))throw Error(`Arabic quiz adapter anchor changed: ${from.slice(0,70)}`);
        quiz=quiz.replace(from,to);
      };
      replace('intro,questions,onDone,back,gate}', 'intro,questions,onDone,back,gate,hpDomain}');
      replace('const head=()=>hpLessonHeader',
        'const head=()=>hpDomain?hpDomain.head({i,total:questions.length,streak}):hpLessonHeader');
      replace('const bindX=()=>{ step();',
        'const bindX=()=>{ if(hpDomain)return hpDomain.bindExit(m,quit); step();');
      replace('if(!(w.id in m0))',`if(hpDomain){
        hpDomain.attempt(w,q,ok);
        let continued=false;
        hpDomain.feedback({ok,w,q,next:()=>{
          if(continued||finished||!m.isConnected)return;
          continued=true;i++;i<questions.length?ask():finish();
        }});
        return;
      }
      if(!(w.id in m0))`);
      replace('function finish(){',`function finish(){
        if(hpDomain){
          if(finished||!m.isConnected)return;
          finished=true;stopVoice();
          return hpDomain.finish({correct,firstCorrect:firstOK,total:questions.length,
            original:orig,fast,best,seconds:Math.round((Date.now()-t0)/1000)});
        }`);
      edits.push({start:node.getStart(ast),end:node.end,text:quiz});
      installed=true;
    }
    for(const edit of edits.sort((a,b)=>b.start-a.start))source=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
    return `<script${attrs}>${source}</script>`;
  });
  if(!installed)throw Error('Arabic course could not find the existing quiz engine');
  return html;
};
