// Working reference doors, using supplied content and existing device speech.
// Speaking is unscored listen-and-repeat: never fabricate recognition results.
function hpArXLessonPage(m,title,html,bind) {
  m.innerHTML=`<div class="hp-ar-page hp-arx-page"><button class="hp-ar-back" data-arx-route="arhome">${tx('رجوع','Back','返回')}</button><h1 class="hp-ar-title">${esc(title)}</h1>${html}</div>`;
  hpArXBind(m);if(bind)bind();
}
SCREENS.arphonics=(m,arg)=>{
  const data=hpArExtraData().harakat,index=Math.min(data.length-1,Math.max(0,Number(arg?.id)||0)),h=data[index];
  hpArXLessonPage(m,tx('علامات التشكيل','Vowel marks','元音符号'),
    `<div class="hp-arx-harakat">${data.map((v,i)=>`<button class="hp-ar-btn ${i===index?'hp-ar-primary':''}" data-arx-route="arphonics" data-arx-id="${i}" aria-pressed="${i===index}"><span lang="ar" class="hp-ar-learning">${esc(v[0])}</span><small>${esc(v[3])}</small></button>`).join('')}</div><section class="hp-arx-card"><h2 dir="rtl" lang="ar">${esc(h[1])}</h2><p>${esc(h[2])}</p><p lang="zh-Hans">${esc(h[4])} · ${esc(h[5])}</p><button class="hp-ar-btn" data-ar-audio="${esc(h[6])}"><span class="hp-ar-learning" lang="ar">${esc(h[6])}</span> · ${esc(h[7])} ${window.hpArIcon('speaker')}</button></section>${h[8].map(w=>`<section class="hp-arx-card"><button class="hp-ar-btn" data-ar-audio="${esc(w[0])}"><span class="hp-ar-learning" lang="ar">${esc(w[0])}</span>${window.hpArIcon('speaker')}</button><p>${esc(w[1])} · ${esc(w[2])}</p></section>`).join('')}<h2>${tx('تدريبات صوتية','Sound exercises','发音练习')}</h2>${hpArData().phonics.map(p=>`<button class="hp-arx-card hp-ar-btn" data-arx-route="arsound" data-arx-id="${esc(p.id)}">${esc(p.titleZh)}</button>`).join('')}`);
};
SCREENS.ardialogues=(m,arg)=>{
  const dialogs=hpArExtraData().dialogues,d=dialogs[arg?.id];
  if(!d)return hpArXLessonPage(m,tx('حوارات','Dialogues','对话'),Object.entries(dialogs).map(([id,v])=>
    `<button class="hp-arx-card hp-ar-btn" data-arx-route="ardialogues" data-arx-id="${id}"><span>${esc(v.lv+' · '+v.t)}</span>${!hpArContentAccess()?'<b>PRO</b>':''}</button>`).join(''));
  if(!hpArContentAccess()){SCREENS.ardialogues(m,{});return hpCoursePro(m);}
  hpArXLessonPage(m,d.t,`<p class="hp-ar-sub" lang="zh-Hans">${esc(d.set)}</p>${d.lines.map((line,i)=>`<section class="hp-arx-card"><small>${esc(line[0]==='A'?d.a:d.b)} · ${i+1}</small><p dir="rtl" class="hp-ar-learning" lang="ar">${esc(line[1])}</p><p>${esc(line[2])}</p><p lang="zh-Hans">${esc(line[3])}</p><button class="hp-ar-btn" data-ar-audio="${esc(line[1])}" data-ar-rate=".8">${tx('استمع','Listen','播放')}${window.hpArIcon('speaker')}</button><button class="hp-ar-btn" data-ar-audio="${esc(line[1])}" data-ar-rate=".55">${tx('ببطء','Slow','慢速')}</button></section>`).join('')}`);
};
SCREENS.arspeaking=(m,arg)=>{
  const words=hpArAvailableWords(),i=Math.min(words.length-1,Math.max(0,Number(arg?.id)||0)),w=words[i];
  if(!w)return hpArMissing(m);
  hpArXLessonPage(m,tx('تدرّب على التحدث','Speaking practice','口语练习'),
    `<p class="hp-ar-sub">${tx('استمع وردّد بصوتك. لا نسجّل صوتك ولا نعطي درجة آلية.','Listen and repeat aloud. Your voice is not recorded or automatically scored.','听后跟读。不录音，也不提供自动评分。')}</p><section class="hp-ar-big-card"><h2 class="hp-ar-learning" lang="ar" dir="rtl">${esc(w.ar)}</h2><p>${esc(w.translit)}</p><p lang="zh-Hans">${esc(w.zh)}</p></section><button class="hp-ar-btn hp-ar-primary" data-ar-audio="${esc(w.ar)}">${tx('استمع','Listen','播放')}${window.hpArIcon('speaker')}</button><button class="hp-ar-btn" data-ar-audio="${esc(w.ar)}" data-ar-rate=".55">${tx('ببطء','Slow','慢速')}</button><button class="hp-ar-btn" data-arx-route="arspeaking" data-arx-id="${(i+1)%words.length}">${tx('الكلمة التالية','Next word','下一个词')}</button>`);
};
SCREENS.arplacement=m=>{
  const questions=hpArExtraData().placement.map(q=>({
    prompt:q.q.replace(/<[^>]*>/g,''),hint:q.lv,answer:q.o.find(o=>o[1])[0],options:q.o.map(o=>o[0])
  }));
  hpArXPlayQuiz(m,{key:'placement',title:{ar:'تقييم تدريبي',en:'Placement practice',zh:'分级测试'}},questions);
};
