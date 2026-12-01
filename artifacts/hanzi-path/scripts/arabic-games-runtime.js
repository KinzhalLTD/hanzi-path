// Six reference games use isolated Arabic quests and the existing save boundary.
function hpArXGameName(g){return g.title[isAr()?'ar':isZh()?'zh':'en'];}
function hpArXGameFrame(m,g,rules,body) {
  m.innerHTML=`<div class="hp-ar-page hp-arx-page"><button class="hp-ar-back" id="arx-game-back">${tx('رجوع','Back','返回')}</button><h1 class="hp-ar-title">${esc(hpArXGameName(g))}</h1><p class="hp-ar-sub">${esc(rules)}</p>${body}</div>`;
  $('#arx-game-back',m).onclick=()=>go('argames');
}
function hpArXStartGame(m,g) {
  if(g.key==='mancala')return hpArXPlayMancala(m,g);
  if(g.key==='siga')return hpArXPlaySiga(m,g);
  return hpArXPlayQuiz(m,g,hpArXQuiz(g.key,hpArExtraData(),hpArAvailableWords()));
}
function hpArXPlayMancala(m,g) {
  let state=hpArXMancalaNew();
  const rules=tx('قواعد كالا مبسطة: اختر حفرة من صفك وانثر البذور. اجمع أكبر عدد في مخزنك.',
    'Simplified Kalah: choose a pit in your row and sow its seeds. Collect the most seeds in your store.',
    '简化规则：点自己一侧的坑播种，跳过对方的仓；最后一颗落入自己的仓可再走一次。');
  const draw=()=>{
    hpArXGameFrame(m,g,rules,`<section class="hp-arx-card"><p>${tx('الحاسوب','Computer','电脑')} · ${state.board[13]}</p><div class="hp-arx-mancala" dir="ltr">${[12,11,10,9,8,7,0,1,2,3,4,5].map(i=>`<button class="hp-arx-pit" data-pit="${i}" ${i>5||state.over?'disabled':''} aria-label="${esc(tx('حفرة','Pit','棋坑')+' '+(i+1)+': '+state.board[i])}">${state.board[i]}</button>`).join('')}</div><p>${tx('أنت','You','你')} · ${state.board[6]}</p></section>`);
    $$('[data-pit]',m).forEach(b=>b.onclick=()=>{
      if(state.turn!==0||state.over)return;
      state=hpArXMancalaMove(state,Number(b.dataset.pit));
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
  const rules=tx('قواعد مبسطة: ضع حجرين كل دور واترك الوسط فارغًا، ثم حرّك حجرًا إلى خانة مجاورة. حاصر حجر الخصم بين حجرين. الوسط آمن.',
    'Simplified Siga: place two stones per turn, leaving the centre empty. Then move one step orthogonally; sandwich an opponent to capture. The centre is safe. After 80 moves, compare stones.',
    '简化西加：每次放两颗，中心先留空；之后横竖走一步，夹住对手即可吃子。中心安全；80步后比剩余棋子。');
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
    hpArXGameFrame(m,g,rules,`<p role="status">${state.phase==='place'?tx('ضع حجرين','Place two stones','每次放两颗'):tx('اختر حجرًا ثم خانة مجاورة','Select a stone, then a neighbouring square','先选自己的棋子，再点相邻空格')} · ${a} / ${b}</p><div class="hp-arx-siga" dir="ltr">${state.board.map((v,i)=>`<button data-cell="${i}" class="hp-arx-cell ${i===selected?'is-selected':''} ${i===12?'is-centre':''}" aria-label="${esc(tx('خانة','Square','棋格')+' '+(i+1)+': '+(v===1?tx('أنت','You','你'):v===2?tx('الحاسوب','Computer','电脑'):tx('فارغة','Empty','空')))}">${v?`<i class="hp-arx-stone ${v===1?'is-player':'is-cpu'}"></i>`:''}</button>`).join('')}</div>${!hpArXSigaLegal(state,1).length?`<button class="hp-ar-btn" id="arx-pass">${tx('تمرير الدور','Pass turn','跳过本轮')}</button>`:''}`);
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
function hpArXPlayQuiz(m,g,questions) {
  let i=0,correct=0,answered=false,player=0,cpu=0;
  const bank=questions.map(q=>({...q,options:hpArXShuffle([...new Set(q.options)])}));
  if(!bank.length)return hpArMissing(m);
  const draw=()=>{
    const q=bank[i];answered=false;
    const track=g.key==='camel'?`<div class="hp-arx-track">${[player,cpu].map((p,j)=>`<div class="hp-arx-lane"><span>${j?tx('الحاسوب','Computer','电脑'):tx('أنت','You','你')} ${p}/${bank.length}</span><div><img src="${window.hpArAssets.camel}" alt="" style="inset-inline-start:${Math.min(90,p/bank.length*90)}%"></div></div>`).join('')}</div>`:'';
    hpArXGameFrame(m,g,g.key==='camel'?tx('يتقدّم الحاسوب بعد كل سؤال، وليس بمؤقّت.','The computer advances per question, not on a timer.','电脑按答题轮次前进，没有实时倒计时。'):'',
      `${track}<p>${i+1} / ${bank.length}</p><progress max="${bank.length}" value="${i}" aria-label="${esc(tx('التقدم','Progress','进度'))}"></progress><section class="hp-arx-card"><p class="hp-ar-learning" dir="auto">${esc(q.prompt)}</p>${q.hint?`<p lang="zh-Hans">${esc(q.hint)}</p>`:''}</section><div class="hp-ar-options">${q.options.map((o,n)=>`<button class="hp-ar-option" data-game-answer="${n}" dir="auto">${esc(o)}</button>`).join('')}</div><p id="arx-game-feedback" role="status"></p><button class="hp-ar-btn hp-ar-primary" id="arx-game-next" hidden>${tx('التالي','Next','下一题')}</button>`);
    $$('[data-game-answer]',m).forEach(b=>b.onclick=()=>{
      if(answered)return;answered=true;
      const ok=q.options[Number(b.dataset.gameAnswer)]===q.answer;
      if(ok){correct++;player++;SFX.ok();}else SFX.bad();
      if(g.key==='camel'&&i%3!==2)cpu++;
      b.classList.add(ok?'is-correct':'is-wrong');
      $$('[data-game-answer]',m).forEach(x=>x.disabled=true);
      $('#arx-game-feedback',m).textContent=(ok?tx('صحيح','Correct','正确'):tx('الإجابة','Answer','答案')+': '+q.answer);
      const next=$('#arx-game-next',m);next.hidden=false;
      next.onclick=()=>{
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
  if(hpArXGames().find(g=>g.key===key)?.locked)return hpCoursePro(m);
  const draft=hpArDraft(),p=draft.courseProgress.ar,questKey='extra:'+key;
  const score={accuracy,stars:accuracy>=.9?3:accuracy>=.7?2:1};
  const previous=p.quests[questKey]||{},outcome=hpArOutcome(previous,score);
  p.quests[questKey]={done:true,stars:Math.max(previous.stars||0,score.stars),
    accuracy:Math.max(previous.accuracy||0,accuracy),attempts:(previous.attempts||0)+1};
  const coins=hpArAddRewards(p,outcome.xp,outcome.coins,today());
  let saving=false,saved=false;
  const draw=failed=>{
    m.innerHTML=`<div class="hp-ar-page hp-ar-result"><h1>${tx('اكتملت الجولة','Round complete','本轮完成')}</h1><p>${esc(message)}</p><div class="hp-ar-stars" aria-label="${score.stars}/3">${[1,2,3].map(n=>`<span class="hp-ar-star ${n<=score.stars?'is-on':''}">${window.hpArIcon('star')}</span>`).join('')}</div><p>+${outcome.xp} XP · +${coins} ${tx('عملات','coins','金币')}</p><p role="status">${saving?tx('جارٍ الحفظ…','Saving…','正在保存…'):saved?tx('حُفظ التقدم','Progress saved','进度已保存'):failed?tx('تعذّر الحفظ. أعد المحاولة.','Could not save. Retry.','保存失败，请重试。'):''}</p><button class="hp-ar-btn hp-ar-primary" id="arx-result-next" ${saved?'':'disabled'}>${tx('متابعة','Continue','继续')}</button>${failed?`<button class="hp-ar-btn" id="arx-result-retry">${tx('أعد محاولة الحفظ','Retry save','重试保存')}</button>`:''}</div>`;
    $('#arx-result-next',m).onclick=()=>go(key.startsWith('culture:')?'arculture':key==='placement'?'arhome':'argames');
    const retry=$('#arx-result-retry',m);if(retry)retry.onclick=save;
  };
  const save=async()=>{
    if(saving||saved||epoch!==hpArEpoch||S.course!=='ar')return;
    saving=true;draw(false);
    saved=await hpReplaceProgress(draft,{element:m});saving=false;
    if(epoch!==hpArEpoch||!m.isConnected)return;
    if(saved){SFX.win();haptic('success');}
    draw(!saved);
  };
  await save();
}
