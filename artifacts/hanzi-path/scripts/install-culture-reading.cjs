// Patch the preserved reader at build time, not its original curriculum data.
module.exports = function installCultureReading(html) {
  const start = html.indexOf('SCREENS.reader=');
  const end = html.indexOf('SCREENS.recipe=', start);
  if (start < 0 || end < 0) throw new Error('Culture reader source boundary changed');
  let reader = html.slice(start, end);
  function replace(from, to) {
    if (!reader.includes(from)) throw new Error(`Culture reader anchor changed: ${from.slice(0, 80)}`);
    reader = reader.replace(from, () => to);
  }
  replace('const c=CULTURE[i]; let j=start;',
    "const c=CULTURE[i]; let j=start; m.classList.add('hp-culture-reader'); cleanup=hpStopCultureReading;");
  replace('function show(){ const d=c.cards[j];',
    'function show(){ hpStopCultureReading(); const d=c.cards[j];');
  replace("${tx(d,'b')}</p>", "${tx(d,'b')}</p>${hpCultureReadingHtml(d)}");
  replace("$('#sp',m).onclick=()=>speak(d.zh.replace(/[·\\s]/g,''));",
    "$('#sp',m).onclick=()=>{hpStopCultureReading();speak(d.zh.replace(/[·\\s]/g,''));};");
  replace("if(cn) cn.onclick=()=>narrate(L2(d)+'. '+tx(d,'b')+(d.wEn?' '+tx(d,'w'):''));",
    "if(cn){hpCultureVoiceLabel(cn,false);cn.disabled=!hpCultureReadings[d.zh];cn.onclick=()=>hpReadCulture(d,cn);}");
  replace("if(cm) cm.onclick=()=>pronCheck(d.zh.replace(/[·\\s]/g,''));",
    "if(cm) cm.onclick=()=>{hpStopCultureReading();pronCheck(d.zh.replace(/[·\\s]/g,''));};");
  replace('function quiz(){ const qs=', 'function quiz(){ hpStopCultureReading(); const qs=');
  return html.slice(0, start) + reader + html.slice(end);
};
