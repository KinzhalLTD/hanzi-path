const fs = require('node:fs');
const path = require('node:path');
const { copy, urls, meta, legalPage, sitePage } = require('./legal.cjs');
const installStudyFlow = require('./install-study-flow.cjs');
const installCultureReading = require('./install-culture-reading.cjs');
const installChinese = require('./install-chinese.cjs');
const installArabic = require('./install-arabic.cjs');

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
  // The imported publisher release is an HTML fragment; package a full offline
  // document rather than relying on WebView/browser implied head/body parsing.
  replace('<title>Hanzi Path</title>', `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta http-equiv="Content-Security-Policy" content="${csp}"><title>Hanzi Path</title>`);
  replace('<meta name="claude:viewport-fit-sides" content="cover">','');
  replace('<div id="app">','</head><body><div id="app">');
  html += '\n</body></html>';
  // Retire the obsolete cross-app offer, including its browser demo purchase
  // path. The verified Hanzi Path monthly/yearly Pro flow is independent.
  // Keep the imported source immutable and fail closed if its anchors change.
  replaceSection('/* ---------- Kinzhal Pass: both apps, one subscription',
    '/* ---------- cross-promotion:', '');
  replace('growth: sale banner, Kinzhal Pass, cross-promo',
    'growth: sale banner, cross-promo');
  replace('Kinzhal Pass (one subscription for both apps) and cross-promotion',
    'cross-promotion');
  replace('<title>Hanzi Path</title>', `<title>Hanzi Path</title>
<style>
.banner,#teamb,#notifset,[data-act="pro"],[data-act="bell"],#acct,
.screen:has(#pv):has(#rz) :is(#rs,#pp,.card:has(> .row #cp)),.card:has(> #fn),
#mic,#cmic,#rmi,#exm,#tim,#tsay,[data-say],[data-mz],[data-x="say"],.screen:has(#rz)>.statgrid>div:nth-child(3){display:none!important}
.hanzi-legal h1{font-size:24px}.hanzi-legal h2{font-size:16px;margin-top:16px}.hanzi-legal a{color:var(--gold2)}
${fs.readFileSync(path.join(__dirname, 'study-design.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'study-flow.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'native-integrations.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'culture-reading.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'example-audio.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'compact-ui.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'pro-plans.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'course-choice.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-red.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-reference.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-tabs.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-games.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-pro.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-uploaded.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-expanded.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-certificates.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'chinese-polish.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-compact.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'arabic-course-plus.css'), 'utf8')}
${fs.readFileSync(path.join(__dirname, 'legal-center.css'), 'utf8')}
@font-face{font-family:"Noto Naskh Arabic";font-style:normal;font-weight:400 700;font-display:swap;src:url(data:font/ttf;base64,${fs.readFileSync(path.join(root,'assets/fonts/NotoNaskhArabic.ttf')).toString('base64')}) format("truetype")}
.hp-course-shell .hp-ar-learning{font-family:"Noto Naskh Arabic",serif;font-size:1.3em;line-height:1.9;direction:rtl;overflow:visible}
html[data-course="ar"][lang="zh-Hans"] .hp-course-shell{font-family:"PingFang SC","Noto Sans SC",sans-serif}
.hp-course-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;color:var(--gold2);padding:6px 0 16px;font-size:.8rem}
.hp-course-brand{letter-spacing:.1em;font-weight:800}.hp-course-tabs{display:flex;justify-content:space-around;gap:4px}
.hp-course-tabs .tab{flex:1;min-height:48px;white-space:normal}
</style>`);
  // Access to offline material is independent of any paid entitlement.
  for (const [from, to] of [
    ["const KEY='hanzipath.v2';", "const KEY='hanzipath.offline.v1';"],
    ["Say a word to the mic and I\\'ll score you 🎤", "Tap a word to hear its pronunciation"],
    ["انطق كلمة أمام الميكروفون وسأعطيك درجة 🎤", "اضغط على كلمة للاستماع إلى نطقها"],
    ["let S=Object.assign({},DEFAULT);", "const hpFreshState=()=>JSON.parse(hpDefaults); const hpDefaults=JSON.stringify(DEFAULT); let S=hpFreshState();"],
    ["const DEFAULT={lang:null,", "const DEFAULT={hpCurriculum:'release-2026-11',course:'zh',courseProgress:{ar:hpNewArabicProgress()},lang:null,"],
    ["try{const j=JSON.parse(localStorage.getItem(KEY)||'null'); if(j) S=Object.assign(S,j);}catch(e){}", `let hpBrowserLoadFailed=false;
if(!window.ReactNativeWebView) try{
  const raw=localStorage.getItem(KEY), j=raw?JSON.parse(raw):null;
  if(j){
    if(!j.hpCurriculum && !localStorage.getItem(KEY+':before-release-merge')) localStorage.setItem(KEY+':before-release-merge',raw);
    S=Object.assign(S,hpMigrateCourseState(j));
  }
}catch(e){hpBrowserLoadFailed=true;}`],
    ['const unitFree=(l,i)=>S.pro||l===1||i<FREE_SAMPLE_UNITS;', 'const unitFree=l=>l===1||hpContentAccess();'],
    ['const tkFree=(d,i)=>S.pro||i===0;', 'const tkFree=()=>true;'],
    ['const grFree=p=>S.pro||p.l===1||grLv(p.l).indexOf(p)<3;', 'const grFree=p=>p.l===1||hpContentAccess();'],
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
  replaceSection('const unitsOf=l=>','const HSK_N=',"const unitsOf=l=>hpCourseUnits(l,byLevel[l]||[],byId,S);\n");
  replaceSection("    $('#dgo',el).onclick=","    $$('[data-rz]',el)","    $('#dgo',el).onclick=()=>hpRestoreProgressCode(el);\n");
  replace("function fxResetLevel(L){ (byLevel[L]||[]).forEach", "function fxResetLevel(L){ unitsOf(L).flat().forEach");
  replace("R.find(r=>r[0]===b.dataset.rz)[2](); save(); b.disabled=true; b.textContent='✔'; toast(ar?'تم المسح':'Reset done');",
    "void hpResetProgressPart(R.find(r=>r[0]===b.dataset.rz)[2],b);");
  replace("$('#ry',el).onclick=()=>{ fxResetLevel(L); save(); closeSheet(); render(); toast(ar?'أُعيد المستوى':'Level reset'); };",
    "$('#ry',el).onclick=()=>hpResetProgressPart(()=>fxResetLevel(L),$('#ry',el),()=>{closeSheet();render();});");
  replace('Copy the code and keep it, then paste it on another phone to restore your progress. PRO does not travel with the code; use Restore purchases.',
    'Keep a copy of your current code first. Restoring a code replaces study progress on this device. Account access and paid purchases are not transferred by a code.');
  replace('انسخ الرمز واحفظه، ثم ألصقه في هاتف آخر لاستعادة تقدّمك. الاشتراك لا ينتقل بالرمز؛ استخدم «استعادة المشتريات».',
    'احفظ نسخة من رمزك الحالي أولًا. استعادة رمز تستبدل تقدّم الدراسة على هذا الجهاز. لا ينقل الرمز الحساب أو المشتريات المدفوعة.');
  installStudyFlow(replace,replaceSection);
  html = installCultureReading(html);
  replace('<button class="btn ghost sm grow" id="exs">🔊 ${t(\'listenAgain\')}</button>', '${exPlay(w.ex.zh)}');
  replace('const m=S.pro?Math.round(n*1.5):n;','const m=n;'); // Approved Pro changes content access, not the economy.
  replace('function spend(n){ if(S.pro) return true;','function spend(n){');
  // Hint prices and review settings are not benefits of the approved Pro plan.
  html=html.replace(/\$\{S\.pro\?'':`(· \$\{coinHTML\} \d+)`\}/g,'$1');
  replace('${S.pro?\'\':` · <span class="num">5</span> ${coinHTML}`}',' · <span class="num">5</span> ${coinHTML}');
  replace('const fxRevN=()=>Math.min(+S.rn||(S.pro?20:10),S.pro?20:10);','const fxRevN=()=>Math.min(+S.rn||10,20);');
  replace("[15,'15'+(S.pro?'':' 🔒')],[20,'20'+(S.pro?'':' 🔒')]","[15,'15'],[20,'20']");
  replace("if(+v>10&&!S.pro){ paywall('review'); return false; } ","");
  replace("function save(){\n  if (hpHoldWrites)", "function save(){\n  if(hpBrowserLoadFailed || hpReplacingProgress) return false;\n  if (hpHoldWrites)");
  html = html.replaceAll("${S.pro?'':`<button class=\"btn red block\" id=\"dbl\">▶ ${t('doubleIt')}</button>`}", '');
  html = html.replace(/function track\(ev,props=\{\}\)\{[^\n]+\}/, 'function track(){}');
  html = html.replace(/function interstitial\(\)\{[^\n]+\}/, 'function interstitial(){return Promise.resolve();}');
  html = html.replace(/const LEGAL=\{[^\n]+\};/, () => `const LEGAL=${JSON.stringify(urls)};`);
  const adapters = ['course-state.js','course-compatibility.js','release-runtime.js', 'study-design.js', 'rewarded-ad.js', 'study-flow.js','progress-transfer.js','help-runtime.js','native-integrations.js','culture-reading-extra.js','culture-reading.js','example-audio.js','audio-recovery.js','chinese-ui.js','course-views.js','course-choice.js','arabic-billing.js','arabic-model.js','arabic-views.js','arabic-tracing.js','arabic-runtime.js','arabic-quiz.js','chinese-polish.js'].map(file => fs.readFileSync(path.join(__dirname, file), 'utf8'));
  // Supplied Arabic reference icons, inlined so native offline output never needs a URL.
  const arIcons = Object.fromEntries(fs.readdirSync(path.join(root,'assets/arabic-reference')).filter(n=>/^[a-z]+\.png$/.test(n)).map(n => [n.slice(0,-4), 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'assets/arabic-reference', n)).toString('base64')]));
  for(const [alias,key] of Object.entries({eye:'legends',tent:'people',fort:'history',dallah:'saudi',book:'classics',pot:'kitchen',moon:'calendar',quote:'proverbs'}))arIcons[alias]=arIcons[key];
  adapters.unshift(`window.hpArAssets=Object.freeze(${JSON.stringify(arIcons)});`);
  const photoMetadata=require('./load-arabic-expansion.cjs')().photos;
  const arPhotos=Object.fromEntries(Object.keys(photoMetadata).map(key=>{
    const bytes=fs.readFileSync(path.join(root,'assets/arabic-photos',key+'.webp'));
    if(bytes.length>120000||bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')throw Error('Invalid or oversized Arabic photo: '+key);
    return [key,'data:image/webp;base64,'+bytes.toString('base64')];
  }));
  adapters.unshift(`window.hpArPhotoAssets=Object.freeze(${JSON.stringify(arPhotos)});`);
  adapters.push(...['arabic-follow-along.js','arabic-extras-model.js','arabic-expansion-model.js','arabic-culture-library-model.js','arabic-tabs-views.js','arabic-tabs-runtime.js','arabic-games-runtime.js','arabic-reference-lessons.js','arabic-uploaded-lessons.js','arabic-expanded-views.js','arabic-culture-library-runtime.js','arabic-culture-library-views.js','arabic-pro-view.js']
    .map(file=>fs.readFileSync(path.join(__dirname,file),'utf8')));
  adapters.push(fs.readFileSync(path.join(__dirname,'arabic-course-plus.js'),'utf8'));
  adapters.push(fs.readFileSync(path.join(__dirname,'arabic-music.js'),'utf8'));
  adapters.push(...['arabic-certificates-model.js','arabic-certificates-canvas.js','arabic-certificates.js'].map(file=>fs.readFileSync(path.join(__dirname,file),'utf8')));
  const appConfig = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8')).expo;
  adapters.push(`const hpLegalMeta=Object.freeze(${JSON.stringify(meta)});const hpAppRelease=Object.freeze(${JSON.stringify({ version: appConfig.version, build: appConfig.ios?.buildNumber || '' })});`);
  adapters.push(fs.readFileSync(path.join(__dirname, 'legal-center.js'), 'utf8'));
  adapters.push(`const hpArabicFontLicense=${JSON.stringify(fs.readFileSync(path.join(root,'assets/fonts/NotoNaskhArabic-OFL.txt'),'utf8')).replaceAll('<','\\u003c')};`);
  replace('render();</script>', `${adapters.join('\n')}\nif(hpBrowserLoadFailed){
    document.getElementById('app').innerHTML='<main class="screen"><h1>Saved progress could not be loaded · تعذّر تحميل التقدم المحفوظ</h1><p>Your save has not been overwritten. Free storage and reload. · لم تُستبدل بياناتك المحفوظة. وفّر مساحة تخزين ثم أعد التحميل.</p><button class="btn" id="hp-retry-load">Retry · إعادة المحاولة</button></main>';
    document.getElementById('hp-retry-load').onclick=()=>location.reload();
  }else render();</script>`);
  html = html.replace('/* HANZI_LEGAL_COPY */ null', () => JSON.stringify(copy).replaceAll('<', '\\u003c'));
  html = installChinese(html);
  html = installArabic(html);
  // The imported culture tab already owns tx(object, field). Keep that exact
  // behavior through a compatibility delegate while adding tx(ar,en,zh).
  replace("const tx=(o,k)=>isAr()?o[k+'Ar']??o.ar:o[k+'En']??o.en;",
    "const hpLegacyCultureText=(o,k)=>isAr()?o[k+'Ar']??o.ar:o[k+'En']??o.en;");
  fs.mkdirSync(path.join(root, 'public/legal'), { recursive: true });
  // Canonical directory URLs: each policy is served by its own index.html.
  const site = path.join(root, 'store/legal-host/hanzi-path');
  fs.mkdirSync(site, { recursive: true });
  for (const which of ['privacy', 'terms']) {
    writeIfChanged(path.join(root, 'public/legal', `${which}.html`), legalPage(which));
    fs.mkdirSync(path.join(site, which), { recursive: true });
    writeIfChanged(path.join(site, which, 'index.html'), legalPage(which));
  }
  writeIfChanged(path.join(site, 'index.html'), sitePage());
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
