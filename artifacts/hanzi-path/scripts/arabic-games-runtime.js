// Six reference games use isolated Arabic quests and the existing save boundary.
function hpArXGameName(g){return g.title[isAr()?'ar':isZh()?'zh':'en'];}
function hpArXGameFrame(m,g,rules,body) {
  m.innerHTML=`<div class="hp-ar-page hp-arx-page hp-ar-game"><header class="hp-ar-game-head"><button class="hp-ar-back" id="arx-game-back">${tx('رجوع','Back','返回')}</button><h1 class="hp-ar-title">${esc(hpArXGameName(g))}</h1></header>${rules?`<details class="hp-ar-game-rules"><summary>${tx('طريقة اللعب','How to play','玩法说明')}</summary><p>${esc(rules)}</p></details>`:''}${body}</div>`;
  $('#arx-game-back',m).onclick=()=>go(g.key.startsWith('uploaded:')?'arreference':g.key==='placement'?'arhome':'argames');
}
function hpArXStartGame(m,g) {
  if(g.key==='mancala')return hpArXPlayMancala(m,g);
  if(g.key==='siga')return hpArXPlaySiga(m,g);
  return hpArXPlayQuiz(m,g,hpArXQuiz(g.key,hpArExtraData(),hpArAvailableWords()));
}
function hpArXPlayMancala(m,g) {
  let state=hpArXMancalaNew();
  const rules=tx('كالا مبسطة: اختر حفرة من الصف السفلي وانثر بذورها بالتتابع مع تخطي مخزن الخصم. إذا انتهت في مخزنك تلعب مجددًا. إذا انتهت في حفرة فارغة بصفك، تأخذ البذرة وبذور الحفرة المقابلة إن وُجدت. عند فراغ أحد الصفين تُجمع البذور المتبقية في مخزن صاحبها؛ يفوز صاحب العدد الأكبر.',
    'Simplified Kalah: sow seeds from a bottom-row pit, skipping the other store. Finish in your store for another turn. Finish in your empty pit to capture it and the occupied opposite pit. When either row empties, sweep each remaining seed into its owner’s store. Most stored seeds wins.',
    '简化卡拉规则：选择下排有种子的坑依次播种，跳过对方的仓。最后一颗落入自己的仓可再走一次；落入己方空坑且对面有种子时，可吃掉两坑的种子。一排清空即结束，剩余种子各归己仓，仓内种子多者获胜。');
  const draw=()=>{
    hpArXGameFrame(m,g,rules,`<p class="hp-ar-game-status" role="status">${tx('دورك: اختر حفرة غير فارغة في الصف السفلي.','Your turn: choose a non-empty pit in the bottom row.','轮到你：选择下排有种子的坑。')}</p><section class="hp-arx-card hp-ar-mancala-card"><p>${tx('الحاسوب','Computer','电脑')} · ${state.board[13]}</p><div class="hp-arx-mancala" dir="ltr">${[12,11,10,9,8,7,0,1,2,3,4,5].map(i=>`<button class="hp-arx-pit" data-pit="${i}" ${i>5||state.over||!state.board[i]?'disabled':''} aria-label="${esc(tx('حفرة','Pit','棋坑')+' '+(i+1)+': '+state.board[i])}">${state.board[i]}</button>`).join('')}</div><p>${tx('أنت','You','你')} · ${state.board[6]}</p></section>`);
    $$('[data-pit]',m).forEach(b=>b.onclick=()=>{
      if(state.turn!==0||state.over)return;
      const next=hpArXMancalaMove(state,Number(b.dataset.pit));if(next===state)return;
      state=next;
      let guard=0;
      while(state.turn===1&&!state.over&&guard++<100){
        const pit=hpArXMancalaCpu(state);if(pit===undefined)break;
        state=hpArXMancalaMove(state,pit);
      }
      SFX.tap();
      if(state.over)return hpArXFinish(m,g.key,state.board[6]>state.board[13]?1:state.board[6]===state.board[13]?.75:.4,
        state.board[6]+' : '+state.board[13]);
      draw();
    });
  };draw();
}
function hpArXPlaySiga(m,g) {
  let state=hpArXSigaNew(),selected=-1;
  const rules=tx('قواعد مبسطة: ضع حجرين كل دور واترك الوسط فارغًا، ثم حرّك حجرًا إلى خانة مجاورة أفقيًا أو عموديًا. حاصر حجر الخصم بين حجرين لأخذه؛ الوسط آمن. عند تعذّر الحركة مرّر دورك. تنتهي الجولة عند بقاء حجر واحد أو أقل لأحد اللاعبين، أو انسداد الطرفين، أو بعد 80 نقلة؛ يفوز صاحب الأحجار الأكثر.',
    'Simplified Siga: place two stones per turn, leaving the centre empty. Move one orthogonal step; sandwich an opponent to capture. The centre is safe. Pass if blocked. End when either player has one stone or fewer, both are blocked, or after 80 moves; most stones wins.',
    '简化西加：每次放两颗，中心先留空；之后横竖走一步，夹住对手即可吃子，中心安全。无路可走时跳过。任一方剩不超过一颗、双方均无法走动或达到80步时结束，剩余棋子多者获胜。');
  const cpu=()=>{
    let guard=0;
    while(state.turn===2&&!state.over&&guard++<2){
      const move=hpArXSigaCpu(state);
      if(!move){state={...state,turn:1};break;}
      state=hpArXSigaMove(state,move.from,move.to);
    }
  };
  const draw=()=>{
    const a=state.board.filter(v=>v===1).length,b=state.board.filter(v=>v===2).length;
    if(state.over)return hpArXFinish(m,g.key,a>b?1:a===b?.75:.4,a+' : '+b);
    const legal=hpArXSigaLegal(state,1);
    const targets=new Set(legal.filter(([from])=>state.phase==='place'||from===selected).map(([,to])=>to));
    const movable=new Set(legal.map(([from])=>from));
    const instruction=state.phase==='place'
      ?tx(`ضع ${2-state.inTurn} من أحجارك`,`Place ${2-state.inTurn} of your stones`,`再放 ${2-state.inTurn} 颗棋子`)
      :selected<0?tx('اختر حجرًا يحمل الرقم 1','Select a stone marked 1','选择标有 1 的棋子')
        :tx('اختر خانة مميزة لنقل الحجر','Choose a highlighted destination','选择高亮的目标格');
    hpArXGameFrame(m,g,rules,`<div class="hp-ar-game-legend"><span>1 · ${tx('أنت','You','你')} (${a})</span><span>2 · ${tx('الحاسوب','Computer','电脑')} (${b})</span></div><p class="hp-ar-game-status" role="status">${instruction}</p><div class="hp-arx-siga" dir="ltr">${state.board.map((v,i)=>{
      const enabled=state.turn===1&&(targets.has(i)||(state.phase==='move'&&v===1&&movable.has(i)));
      return `<button data-cell="${i}" ${enabled?'':'disabled'} ${v===1?`aria-pressed="${i===selected}"`:''} class="hp-arx-cell ${i===selected?'is-selected':''} ${state.phase==='move'&&targets.has(i)?'is-target':''} ${i===12?'is-centre':''}" aria-label="${esc(tx('خانة','Square','棋格')+' '+(i+1)+': '+(v===1?tx('أنت','You','你'):v===2?tx('الحاسوب','Computer','电脑'):tx('فارغة','Empty','空')))}">${v?`<i class="hp-arx-stone ${v===1?'is-player':'is-cpu'}">${v}</i>`:''}</button>`;
    }).join('')}</div>${!legal.length?`<button class="hp-ar-btn" id="arx-pass">${tx('تمرير الدور','Pass turn','跳过本轮')}</button>`:''}`);
    $$('[data-cell]',m).forEach(button=>button.onclick=()=>{
      if(state.turn!==1)return;
      const i=Number(button.dataset.cell);
      if(state.phase==='move'&&state.board[i]===1){selected=i;return draw();}
      const next=hpArXSigaMove(state,state.phase==='place'?-1:selected,i);
      if(next===state)return;
      state=next;selected=-1;cpu();SFX.tap();draw();
    });
    const pass=$('#arx-pass',m);
    if(pass)pass.onclick=()=>{
      if(!hpArXSigaLegal(state,2).length)state={...state,over:true};
      else{state={...state,turn:2};cpu();}
      draw();
    };
  };draw();
}
function hpArXUpdateRace(m,player,cpu,total) {
  $$('[data-race-racer]',m).forEach((lane,i)=>{
    const position=i?cpu:player,ratio=total?Math.min(1,Math.max(0,position/total)):0;
    $('[data-race-count]',lane).textContent=position+' / '+total;
    const road=$('[role="progressbar"]',lane);road.setAttribute('aria-valuenow',String(position));
    $('img',lane).style.insetInlineStart=`calc(${ratio*100}% - ${ratio*36}px)`;
  });
}
function hpArXPlayQuiz(m,g,questions) {
  let i=0,correct=0,answered=false,player=0,cpu=0;
  const bank=questions.map(q=>({...q,options:hpArXShuffle([...new Set(q.options)])}));
  if(!bank.length)return hpArMissing(m);
  const draw=()=>{
    const q=bank[i];answered=false;
    const track=g.key==='camel'?`<div class="hp-arx-track">${[player,cpu].map((p,j)=>{
      const name=j?tx('الحاسوب','Computer','电脑'):tx('أنت','You','你');
      return `<div class="hp-arx-lane" data-race-racer="${j}"><span>${name} <b data-race-count>${p} / ${bank.length}</b></span><div role="progressbar" aria-label="${esc(name)}" aria-valuemin="0" aria-valuemax="${bank.length}" aria-valuenow="${p}"><img src="${window.hpArAssets.camel}" alt=""></div></div>`;
    }).join('')}</div>`:'';
    const promptArabic=/[\u0600-\u06ff]/.test(q.prompt);
    hpArXGameFrame(m,g,g.key==='camel'?tx('يتقدّم الحاسوب بعد كل سؤال، وليس بمؤقّت.','The computer advances per question, not on a timer.','电脑按答题轮次前进，没有实时倒计时。'):'',
      `${track}<p class="hp-ar-game-status">${i+1} / ${bank.length}</p><progress max="${bank.length}" value="${i}" aria-label="${esc(tx('التقدم','Progress','进度'))}"></progress><section class="hp-arx-card"><p ${promptArabic?'lang="ar"':'lang="zh-Hans"'} dir="auto">${esc(q.prompt)}</p>${q.hint?`<p lang="zh-Hans">${esc(q.hint)}</p>`:''}</section><div class="hp-ar-options">${q.options.map((o,n)=>`<button class="hp-ar-option" data-game-answer="${n}" ${/[\u0600-\u06ff]/.test(o)?'lang="ar"':''} dir="auto">${esc(o)}</button>`).join('')}</div><p id="arx-game-feedback" role="status"></p><button class="hp-ar-btn hp-ar-primary" id="arx-game-next" hidden>${tx('التالي','Next','下一题')}</button>`);
    if(g.key==='camel')hpArXUpdateRace(m,player,cpu,bank.length);
    $$('[data-game-answer]',m).forEach(b=>b.onclick=()=>{
      if(answered)return;answered=true;
      const ok=q.options[Number(b.dataset.gameAnswer)]===q.answer;
      if(ok){correct++;player++;SFX.ok();}else SFX.bad();
      if(g.key==='camel'&&i%3!==2)cpu++;
      if(g.key==='camel')hpArXUpdateRace(m,player,cpu,bank.length);
      b.classList.add(ok?'is-correct':'is-wrong');
      $$('[data-game-answer]',m).forEach(x=>x.disabled=true);
      $('#arx-game-feedback',m).textContent=(ok?tx('صحيح','Correct','正确'):tx('الإجابة','Answer','答案')+': '+q.answer);
      const next=$('#arx-game-next',m);next.hidden=false;
      next.onclick=()=>{
        if(!answered)return;answered=false;next.disabled=true;
        if(++i<bank.length)draw();
        else hpArXFinish(m,g.key,correct/bank.length,
          (g.key==='camel'?(player>cpu?tx('فاز جملك','Your camel won','你的骆驼获胜'):player===cpu?tx('تعادل','Draw','平局'):tx('فاز الحاسوب','The computer won','电脑获胜'))+' · ':'')+correct+' / '+bank.length);
      };
    });
  };draw();
}
async function hpArXFinish(m,key,accuracy,message) {
  const epoch=hpArEpoch,course=S.course;
  if(course!=='ar')return;
  const game=hpArXGames().find(g=>g.key===key);
  if(game?.locked)return hpCoursePro(m);
  if(typeof hpArReferenceLocked==='function'&&hpArReferenceLocked(key))return hpCoursePro(m);
  const draft=hpArDraft(),p=draft.courseProgress.ar,questKey='extra:'+key;
  const score={accuracy,stars:accuracy>=.9?3:accuracy>=.7?2:1};
  const previous=p.quests[questKey]||{},outcome=hpArOutcome(previous,score);
  p.quests[questKey]={done:true,stars:Math.max(previous.stars||0,score.stars),
    accuracy:Math.max(previous.accuracy||0,accuracy),attempts:(previous.attempts||0)+1};
  const coins=hpArAddRewards(p,outcome.xp,outcome.coins,today());
  let saving=false,saved=false;
  const draw=failed=>{
    m.innerHTML=`<div class="hp-ar-page hp-ar-result"><h1>${tx('اكتملت الجولة','Round complete','本轮完成')}</h1><p>${esc(message)}</p><div class="hp-ar-stars" aria-label="${score.stars}/3">${[1,2,3].map(n=>`<span class="hp-ar-star ${n<=score.stars?'is-on':''}">${window.hpArIcon('star')}</span>`).join('')}</div><p>+${outcome.xp} XP · +${coins} ${tx('عملات','coins','金币')}</p><p role="status">${saving?tx('جارٍ الحفظ…','Saving…','正在保存…'):saved?tx('حُفظ التقدم','Progress saved','进度已保存'):failed?tx('تعذّر الحفظ. أعد المحاولة.','Could not save. Retry.','保存失败，请重试。'):''}</p><button class="hp-ar-btn hp-ar-primary" id="arx-result-next" ${saved?'':'disabled'}>${tx('متابعة','Continue','继续')}</button>${saved&&game?`<button class="hp-ar-btn" id="arx-result-play-again">${tx('العب مجددًا','Play again','再玩一次')}</button>`:''}${failed?`<button class="hp-ar-btn" id="arx-result-retry">${tx('أعد محاولة الحفظ','Retry save','重试保存')}</button>`:''}</div>`;
    $('#arx-result-next',m).onclick=()=>go(key.startsWith('uploaded:')?'arreference':key.startsWith('culture:')?'arculture':key==='placement'?'arhome':'argames');
    const retry=$('#arx-result-retry',m);if(retry)retry.onclick=save;
    const again=$('#arx-result-play-again',m);if(again)again.onclick=()=>go('argame',{id:key,immersive:true});
  };
  const save=async()=>{
    if(saving||saved||epoch!==hpArEpoch||S.course!=='ar')return;
    saving=true;draw(false);
    try{saved=await hpReplaceProgress(draft,{element:m});}
    catch(error){saved=false;} // A rejected bridge/storage promise must expose the same retry UI.
    finally{saving=false;}
    if(epoch!==hpArEpoch||!m.isConnected)return;
    draw(!saved);
    // Optional device feedback must never strand an acknowledged result.
    if(saved)try{SFX.win();haptic('success');}catch(error){
      $('[role="status"]',m).textContent=tx('حُفظ التقدم. المؤثرات غير متاحة.','Progress saved. Effects unavailable.','进度已保存，效果暂不可用。');
    }
  };
  await save();
}
