const fs = require('node:fs');
const path = require('node:path');
const { copy, urls, legalPage } = require('./legal.cjs');
const installStudyFlow = require('./install-study-flow.cjs');

const root = path.resolve(__dirname, '..');
// Required build input lives with the app. Expo Launch need not include chat uploads.
const upload = path.join(root, 'source/hanzi-path.html');
const output = path.join(root, 'public/hanzi-path.html');
const csp = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src data: blob:; worker-src blob:; frame-src 'none'; form-action 'none'; base-uri 'none'";

function prepare() {
  let html = fs.readFileSync(upload, 'utf8');
  const replace = (from, to) => {
    if (!html.includes(from)) throw new Error(`Hanzi Path source anchor changed: ${from.slice(0, 100)}`);
    html = html.replace(from, () => to);
  };
  const replaceSection = (start, end, contents) => {
    const first = html.indexOf(start);
    const last = html.indexOf(end, first + start.length);
    if (first<0 || last<0) throw new Error(`Hanzi Path section changed: ${start}`);
    replace(html.slice(first,last),contents);
  };
  html = html.replace(/^<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com"[^\n]+\n<script>[^\n]+<\/script>\n/m, '');
  if (html.includes('fonts.googleapis.com')) throw new Error('Remove network-loaded fonts from the offline bundle.');
  replace('<head><meta charset=utf8>', `<head><meta charset=utf8><meta http-equiv="Content-Security-Policy" content="${csp}"><title>Hanzi Path</title>`);
  replace('\n<title>Hanzi Path</title>', `
<style>
.banner,#tutb,#teamb,#notifset,[data-act="pro"],[data-act="bell"],#acct,
.screen:has(#pv):has(#rz) :is(#rs,#pp,.card:has(> .row #cp)),.card:has(> #fn),
#mic,#cmic,#rmi,#exm,#tim,#tsay,[data-say],[data-mz],[data-x="say"],.screen:has(#rz)>.statgrid>div:nth-child(3){display:none!important}
.hanzi-legal h1{font-size:24px}.hanzi-legal h2{font-size:16px;margin-top:16px}.hanzi-legal a{color:var(--gold2)}
${fs.readFileSync(path.join(__dirname, 'study-design.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'study-flow.css'), 'utf8')}
</style>`);
  // Access to offline material is independent of any paid entitlement.
  for (const [from, to] of [
    ["const KEY='hanzipath.v2';", "const KEY='hanzipath.offline.v1';"],
    ["Say a word to the mic and I\\'ll score you 🎤", "Tap a word to hear its pronunciation"],
    ["انطق كلمة أمام الميكروفون وسأعطيك درجة 🎤", "اضغط على كلمة للاستماع إلى نطقها"],
    ["let S=Object.assign({},DEFAULT);", "const hpFreshState=()=>JSON.parse(hpDefaults); const hpDefaults=JSON.stringify(DEFAULT); let S=hpFreshState();"],
    ['const unitFree=(l,i)=>S.pro||l===1||i<FREE_SAMPLE_UNITS;', 'const unitFree=()=>true;'],
    ['const tkFree=(d,i)=>S.pro||i===0;', 'const tkFree=()=>true;'],
    ['const grFree=p=>S.pro||p.l===1||grLv(p.l).indexOf(p)<3;', 'const grFree=()=>true;'],
    ["const writeFree=c=>S.pro||FREE_WRITE.has(c)||(typeof STORIES!=='undefined'&&STORIES.some(s=>s[0]===c));", 'const writeFree=()=>true;'],
    ['const codeFree=i=>S.pro||i<CODE_FREE;', 'const codeFree=()=>true;'],
    ['const secFree=(ti)=>S.pro||ti===0;', 'const secFree=()=>true;'],
    ['const mockFreeLeft=()=>S.pro||S.mockWeek!==weekKey();', 'const mockFreeLeft=()=>true;'],
    ["${!S.pro&&L>1?'<span class=\"lk\">🔒</span>':''}", ''],
    ['${!S.pro&&L>1?`<button class="paper row" id="pw"', '${false?`<button class="paper row" id="pw"'],
    ["setTimeout(()=>{ if(pending[id]){ pending[id]({ok:false,timeout:true}); delete pending[id]; } },120000);", "if(!['prepareRewardedBonus','rewardedBonus','adPrivacy'].includes(type)) setTimeout(()=>{ if(pending[id]){ pending[id]({ok:false,timeout:true}); delete pending[id]; } },120000);"],
    ["${S.pro?t('unlimited'):`<span class=\"num\">${left}/${FREE_PLAYS}</span> ${t('playsLeft')}`}", "${t('unlimited')}"],
    ["if(!S.pro&&(S.plays[k]||0)>=FREE_PLAYS){", "if(false){"],
    ["${S.pro?'':`<button class=\"paper row\" id=\"pro\"", "${true?'':`<button class=\"paper row\" id=\"pro\""],
    ["<h3>${t('coinPacks')}</h3><div class=\"shopgrid\">", "<div class=\"shopgrid\" hidden aria-hidden=\"true\">"],
    ["${S.pro?'':`<div class=\"sub\" style=\"text-align:center\">${t('tkFree')}</div>`}", ''],
    ["${S.pro?'':`<div class=\"sub\" style=\"text-align:center\">${t('grFree')}</div>`}", ''],
    ["$('#lock',m).innerHTML=S.pro?'':", "$('#lock',m).innerHTML=true?'':"],
    ["(S.pro?'—':`🔒 ${t('secUnlock')} · PRO`); $('#learn',m).disabled=!can.length&&S.pro;", "'—'; $('#learn',m).disabled=!can.length;"],
    ["function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}", `function save(){
  if (window.ReactNativeWebView) {
    if (window.__hanziHydrated) window.ReactNativeWebView.postMessage(JSON.stringify({type:'save',state:S}));
  } else { try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){} }
}`],
    ["function runCode(src,tests){ return new Promise(res=>{ let wk=null; try{ wk=new Worker(URL.createObjectURL(new Blob([WORKER],{type:'text/javascript'}))); }catch(e){ wk=null; }", "function runCode(src,tests){ return new Promise(res=>{ let wk=null; const workerUrl=URL.createObjectURL(new Blob([WORKER],{type:'text/javascript'})); try{ wk=new Worker(workerUrl); }catch(e){ wk=null; } finally { URL.revokeObjectURL(workerUrl); }"],
    ["if(!wk){ const out=[]; try{ (new Function('console',src))({log:(...a)=>out.push(a.map(String).join(' '))}); res({out}); }catch(err){ res({out,err:err.name,msg:err.message}); } return; }", "if(!wk){ res({out:[],err:'Unavailable',msg:isAr()?'يتعذر تشغيل محرر الشيفرة على هذا الجهاز.':'The code runner is not available on this device.'}); return; }"],
    ['<nav>${TABS.map(([k,h])=>`<button class="tab" data-k="${k}"><b>${h}</b>${t(k)}</button>`).join(\'\')}</nav>', '<nav aria-label="${hpText(\'Main navigation\',\'التنقل الرئيسي\')}">${TABS.map(([k])=>`<button class="tab" data-k="${k}">${hpIcon(k)}<span>${t(k)}</span></button>`).join(\'\')}</nav>'],
  ]) replace(from, to);
  installStudyFlow(replace,replaceSection);
  html = html.replaceAll("${S.pro?'':`<button class=\"btn red block\" id=\"dbl\">▶ ${t('doubleIt')}</button>`}", '');
  html = html.replace(/function track\(ev,props=\{\}\)\{[^\n]+\}/, 'function track(){}');
  html = html.replace(/function interstitial\(\)\{[^\n]+\}/, 'function interstitial(){return Promise.resolve();}');
  html = html.replace(/const LEGAL=\{[^\n]+\};/, () => `const LEGAL=${JSON.stringify(urls)};`);
  const adapters = ['release-runtime.js', 'study-design.js', 'rewarded-ad.js', 'study-flow.js'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8'));
  replace('render();</script>', `${adapters.join('\n')}\nrender();</script>`);
  html = html.replace('/* HANZI_LEGAL_COPY */ null', () => JSON.stringify(copy).replaceAll('<', '\\u003c'));
  fs.mkdirSync(path.join(root, 'public/legal'), { recursive: true });
  for (const which of ['privacy', 'terms']) writeIfChanged(path.join(root, 'public/legal', `${which}.html`), legalPage(which));
  writeIfChanged(output, html);
  return output;
}

function writeIfChanged(file, contents) {
  // Metro watches this tree. Avoid triggering reloads when the source hasn't changed.
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === contents) return;
  fs.writeFileSync(file, contents);
}

if (require.main === module) console.log(prepare());
module.exports = { prepare, upload, output };
