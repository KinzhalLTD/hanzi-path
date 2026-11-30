/* UI-only regression: retiring a promotion must never unlock paid lessons. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { prepare } = require('./prepare-hanzi.cjs');
const html = fs.readFileSync(prepare(), 'utf8');
assert.doesNotMatch(html, /Kinzhal Pass|باقة كينجال|function (?:passOn|passCard|buyPass)\s*\(/);
assert.doesNotMatch(html, /\b(?:passOn|passCard|buyPass)\s*\(/, 'No dangling legacy purchase handlers');
assert.match(html, /function hpOpenProInfo\(/, 'Existing Pro sheet must remain');
const model = require('./arabic-model.js');
assert.equal(model.hpArUnitAllowed({ index: 5 }, false), true);
assert.equal(model.hpArUnitAllowed({ index: 6 }, false), false);
assert.equal(model.hpArUnitAllowed({ index: 30 }, true), true);
let language = 'zh';
const context = {
  window: {},
  esc: value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;'),
  tx: (ar, en, zh) => language === 'ar' ? ar : language === 'zh' ? zh : en,
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'arabic-views.js'), 'utf8'), context);
assert.equal(typeof context.window.hpArIcon, 'function');
for (const name of ['home','alphabet','phonics','units','grammar','review','me','settings','speaker','slow','back','forward','check','lock','star','seal']) {
  const svg=context.window.hpArIcon(name);
  assert.match(svg, /^<svg /);
  assert.match(svg, /aria-hidden="true"/);
  assert.match(svg, /focusable="false"/);
}
assert.equal(context.window.hpArIcon('constructor'), '');
assert.equal(context.window.hpArIcon('__proto__'), '');
assert.equal(context.window.hpArIcon('unknown'), '');
assert.doesNotMatch(context.window.hpArIcon('home','" onload="alert(1)'), /onload=/);
for (language of ['ar', 'en', 'zh']) {
  const view = context.window.hpArView('letters', { letters: [], topics: [] });
  assert.doesNotMatch(view, /undefined|NaN/);
  for (const svg of view.matchAll(/<svg\b[\s\S]*?<\/svg>/g)) {
    assert.match(svg[0], /aria-hidden="true"/);
    assert.match(svg[0], /focusable="false"/);
    assert.match(svg[0], /viewBox="0 0 24 24"/);
    assert.doesNotMatch(svg[0], /<(?:script|image|use)\b|\bon\w+=|https?:/);
  }
}
console.log('PASS: obsolete cross-app Pass offer and purchase handlers removed; monthly/yearly Pro entry preserved.');
console.log('PASS: Arabic first-five/free and verified-Pro access unchanged; multilingual decorative vector markup is safe.');
const arabicCss=fs.readFileSync(path.join(__dirname,'arabic.css'),'utf8');
const sharedCss=fs.readFileSync(path.join(__dirname,'study-design.css'),'utf8');
const compactCss=fs.readFileSync(path.join(__dirname,'compact-ui.css'),'utf8');
assert.doesNotMatch(arabicCss, /#[0-9a-f]{3,8}\b|rgba?\(/i,
  'Arabic colours must follow shared semantic/theme values, not a separate palette');
for(const token of ['--hp-space-md','--hp-radius-control','--hp-radius-card','--hp-radius-hero','--hp-control-height','--hp-icon-size','--hp-icon-stroke']){
  assert(sharedCss.includes(token+':'),`${token} must be owned by the shared theme`);
  assert(arabicCss.includes(`var(${token})`),`Arabic must consume ${token}`);
}
for(const token of ['--hp-space-md','--hp-radius-control','--hp-radius-card','--hp-radius-hero','--hp-control-height']){
  assert(compactCss.includes(`var(${token})`),`Existing app must consume ${token} too`);
}
const definitions=new Set([...html.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]));
for(const ref of arabicCss.matchAll(/var\((--[\w-]+)/g))assert(definitions.has(ref[1]),`Undefined Arabic theme value: ${ref[1]}`);
assert.match(arabicCss,/font-family:"Noto Naskh Arabic",serif;[^}]*line-height:1\.9/);
assert.match(arabicCss,/\[dir="rtl"\] \.hp-ar-ic-dir/);
assert.match(arabicCss,/@media \(prefers-reduced-motion:reduce\)/);
assert.match(arabicCss,/\.hp-ar-list \.hp-ar-row:focus-visible \{ outline-offset:-3px;/);
console.log('PASS: shared Arabic/app colour, spacing, corner, control and icon values; readable Arabic, RTL and reduced motion preserved.');
const redCss=fs.readFileSync(path.join(__dirname,'arabic-red.css'),'utf8');
const redRules=redCss.replace(/\/\*[\s\S]*?\*\//g,'');
for(const match of redRules.matchAll(/([^{}]+)\{/g)){
  // Commas within :is/:not belong to a selector, not to a new rule.
  for(const selector of match[1].split(/,(?![^()]*\))/)){
    assert(selector.trim().startsWith(':root[data-course="ar"]'),
      `Red theme must not leak into Chinese: ${selector}`);
  }
}
assert(html.includes(redCss),'The Arabic-only theme must be packaged offline');
assert.match(redCss,/--hp-ar-brand:\s*var\(--red\)/);
assert.match(redCss,/:not\(\.is-correct,\.good,\.ok,\.is-wrong,\.bad\)/);
assert.doesNotMatch(redCss,/--hp-jade(?:-fill|-bg)?\s*:|\.is-done\b/,
  'Brand red must not replace green success/mastery states');
assert.doesNotMatch(redCss,/#[0-9a-f]{3,8}\b|rgba?\(/i);
// Resolve the actual existing palette, rather than inventing fixture colours.
const original=fs.readFileSync(path.join(__dirname,'../source/hanzi-path.html'),'utf8');
function colour(name){
  const m=original.match(new RegExp('--'+name+':\\s*#([0-9a-f]{6})\\b','i'));
  assert(m,`Missing shared colour ${name}`);return m[1];
}
function luminance(hex){
  const c=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)/255)
    .map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return c.reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
}
const ink=luminance(colour('gold-fill2')),red=luminance(colour('red'));
assert((Math.max(ink,red)+.05)/(Math.min(ink,red)+.05)>=4.5,'Gold button/nav labels need AA contrast on brand red');
console.log('PASS: red/gold theme confined to Arabic; semantic success states and shared palette preserved; primary text contrast >=4.5:1.');
