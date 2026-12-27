// Adapter into runQuiz, not a second quiz/SRS engine. The shared engine owns
// question advancement, incorrect-answer retries and first-attempt scoring.
function hpArOptions(answer,pool){return shuffle([answer,...shuffle([...new Set(pool.filter(x=>x!==answer))]).slice(0,3)]);}
function hpArArabicOnly(text){return /[\u0600-\u06ff]/.test(text)&&!/[\u3400-\u9fff]/.test(text);}
function hpArQuestions(words,pool){
  const data=hpArData(),everything=pool||hpArAvailableWords(),levels={};
  // Wrong choices come from the word's own level, so an advanced word is not set against beginner words.
  const near=word=>{
    if(pool||!word.level)return everything;
    if(!levels[word.level]){const same=everything.filter(w=>w.level===word.level);levels[word.level]=same.length>=12?same:everything;}
    return levels[word.level];
  };
  // Letter forms and single vowel marks are beginner drills; from B1 the same slots practise meaning and listening.
  const kindsFor=word=>['A1','A2'].includes(word.level||'A1')&&!word.sector?['arMean','arWord','arListen','arMark','arForm','arBuild']
    :['arMean','arWord','arListen','arBuild','arMean','arListen'];
  const formLetters=data.letters.filter(l=>new Set([l.isolated,l.initial,l.medial,l.final]).size===4);
  return words.map((word,i)=>{
    const w={...word,h:word.ar,p:word.translit},kinds=kindsFor(word);
    let k=kinds[i%kinds.length];
    // Sentence building stays on short sentences; a long one becomes a meaning question.
    if(k==='arBuild'&&!(word.example&&word.example.split(/\s+/).length>=2&&word.example.split(/\s+/).length<=7))k='arMean';
    const q={k,w,audioText:word.ar},all=near(word);
    if(k==='arMean'){q.arabic=word.ar;q.answer=word.zh;q.opts=hpArOptions(q.answer,all.map(w=>w.zh));}
    if(k==='arWord'||k==='arListen'){
      q.translation=k==='arWord'?word.zh:'';
      q.answer=word.ar;q.opts=hpArOptions(q.answer,all.map(w=>w.ar));q.arabicOptions=true;q.listening=k==='arListen';
    }
    if(k==='arMark'){
      const missing=hpArHarakaQuestion(word);
      q.arabic=missing?.text||word.ar;q.answer=missing?'◌'+missing.answer:'◌َ';
      q.opts=shuffle(['◌َ','◌ِ','◌ُ']);q.arabicOptions=true;q.audioText='';
    }
    if(k==='arForm'){
      const letter=formLetters.find(l=>word.bare.includes(l.letter))||formLetters[i%formLetters.length];
      const position=(Number(word.id.slice(-3))-1)%3;
      q.formPosition=['initial','medial','final'][position];
      q.prompt=[tx('أول الكلمة','At the beginning of a word','词首'),tx('وسط الكلمة','In the middle of a word','词中'),tx('آخر الكلمة','At the end of a word','词尾')][position];
      q.arabic=letter.isolated;q.answer=letter[q.formPosition];
      q.opts=shuffle([letter.isolated,letter.initial,letter.medial,letter.final]);q.arabicOptions=true;q.audioText='';
    }
    if(k==='arBuild'){
      q.build=true;q.translation=word.exampleZh;q.answer=word.example;
      q.tiles=shuffle(word.example.split(/\s+/).map((text,index)=>({id:String(index),text})));q.audioText='';
    }
    q.correctAnswer=q.answer;return q;
  });
}
function hpArPracticeQuestions(mode,id){
  const data=hpArData();
  if(mode==='letter'){
    const letter=data.letters.find(l=>l.id===id);if(!letter)return null;
    // Recognition does not count as tracing mastery.
    const w={id:letter.id,ar:letter.name,h:letter.letter,zh:letter.meaning};
    const all=data.letters.map(l=>l.example);
    return [ {k:'arMean',w,arabic:letter.letter,answer:letter.name,opts:hpArOptions(letter.name,data.letters.map(l=>l.name)),arabicOptions:true},
      {k:'arWord',w,translation:letter.meaning,answer:letter.example,opts:hpArOptions(letter.example,all),arabicOptions:true},
      {k:'arListen',w,listening:true,audioText:letter.name,answer:letter.letter,opts:hpArOptions(letter.letter,data.letters.map(l=>l.letter)),arabicOptions:true}
    ].map(q=>({...q,correctAnswer:q.answer}));
  }
  const record=mode==='grammar'?data.grammar.find(p=>p.key===id):data.phonics.find(p=>p.id===id);
  if(!record)return null;
  const pool=mode==='grammar'?data.grammar.filter(p=>p.level===record.level):data.phonics,all=pool.flatMap(p=>p.examples.map(e=>e.zh));
  const questions=record.examples.concat(record.more||[]).slice(0,5).map(example=>({k:'arMean',w:{id,ar:example.ar,h:example.ar,zh:example.zh},
    arabic:example.ar,audioText:example.ar,answer:example.zh,correctAnswer:example.zh,opts:hpArOptions(example.zh,all)}));
  // The point's own gap questions: the answer and its written wrong choices, never generated ones.
  for(const item of record.quiz||[])questions.push({k:'arFill',w:{id,ar:item.q,h:item.q,zh:item.q.replace('___',item.a)},
    prompt:item.q,richPrompt:true,audioText:'',answer:item.a,correctAnswer:item.a,opts:shuffle([item.a,...item.w])});
  return questions;
}
function hpArQuestionRenderer(q,{m,head,bindX,verdict}){
  const title={
    arMean:tx('اختر المعنى','Choose the meaning','选择意思'),arWord:tx('اختر العربية','Choose the Arabic','选择阿拉伯语'),
    arListen:tx('استمع واختر','Listen and choose','听音选择'),arMark:tx('أكمل الحركة','Choose the missing vowel','补上缺失的短元音'),
    arForm:tx('اختر شكل الحرف','Choose the letter form','选择字形'),arBuild:tx('كوّن الجملة','Build the sentence','按从右到左的顺序组句'),
    arFill:tx('أكمل الفراغ','Fill the gap','选择正确答案')
  }[q.k];
  m.innerHTML=hpArView('question',{...q,title,headerHTML:head(),options:q.opts?.map(text=>({text,arabic:q.arabicOptions||(q.k==='arFill'&&hpArArabicOnly(text))}))});
  let selected=null,graded=false;
  const check=$('#ck',m);
  const options=$$('[data-ar-choice]',m);
  options.forEach(b=>b.onclick=()=>{
    if(graded)return;selected=q.opts[Number(b.dataset.arChoice)];
    options.forEach(o=>{o.classList.toggle('is-selected',o===b);o.setAttribute('aria-pressed',String(o===b));});check.disabled=false;
  });
  if(q.build){
    const sequence=$('#hp-ar-sequence',m),bank=$('#hp-ar-bank',m);
    $$('[data-ar-token]',m).forEach(b=>b.onclick=()=>{
      if(graded)return;(b.parentElement===bank?sequence:bank).appendChild(b);
      check.disabled=sequence.children.length!==q.tiles.length;
    });
    $('#hp-ar-clear',m).onclick=()=>{if(graded)return;[...sequence.children].forEach(b=>bank.appendChild(b));check.disabled=true;};
  }
  check.onclick=()=>{
    if(graded||check.disabled)return;graded=true;check.disabled=true;stopVoice();
    if(q.build)selected=[...$('#hp-ar-sequence',m).children].map(b=>b.textContent).join(' ');
    const ok=selected===q.answer;
    options.forEach(b=>{b.disabled=true;b.classList.toggle('is-correct',q.opts[Number(b.dataset.arChoice)]===q.answer);
      b.classList.toggle('is-wrong',!ok&&b.classList.contains('is-selected'));});
    $$('[data-ar-token]',m).forEach(b=>b.disabled=true);
    verdict(ok,q.w,q);
  };
  hpArAudioBind(m);bindX();
  if(q.listening)void hpArSpeak(q.audioText,.8,m);
}
for(const kind of ['arMean','arWord','arListen','arMark','arForm','arBuild','arFill'])LEARN_Q[kind]=hpArQuestionRenderer;
SCREENS.arlesson=(m,arg={})=>{
  const mode=arg.mode||'unit',id=arg.id,data=hpArData();
  const unit=mode==='unit'?hpArUnit(id):null;
  if(mode==='unit'&&(!unit||!hpArAllowed(unit)))return unit?SCREENS.arunit(m,{id}):hpArMissing(m);
  if(mode==='grammar'&&!hpArContentAccess())return SCREENS.arpoint(m,{id});
  if(!['unit','review','letter','grammar','sound','sector'].includes(mode))return hpArMissing(m);
  const topic=mode==='sector'?hpArPlusTopic(id):null;
  if(mode==='sector'&&!topic)return hpArMissing(m);
  if(mode==='sector'&&!topic.free&&!hpArContentAccess())return SCREENS.arsectopic(m,{id});
  const words=mode==='unit'?hpArUnitWords(id):mode==='review'?hpArDue().slice(0,10):mode==='sector'?topic.words:null;
  const questions=words?hpArQuestions(words,mode==='sector'?topic.pool:undefined):hpArPracticeQuestions(mode,id);
  if(!questions?.length)return mode==='review'?SCREENS.arreview(m):hpArMissing(m);
  const epoch=hpArEpoch,attempts=[];
  const back=()=>go(mode==='unit'?'arunit':mode==='letter'?'arletter':mode==='grammar'?'arpoint':mode==='sound'?'arsound':mode==='sector'?'arsectopic':'arreview',{id});
  const domain={
    head({i,total}){return `<header class="hp-ar-quiz-head"><button type="button" class="hp-ar-btn" id="qx" aria-label="${esc(tx('إنهاء الدرس','Leave lesson','退出课程'))}">×</button><span class="hp-ar-num">${i+1} / ${total}</span><progress max="${total}" value="${i}"></progress></header>`;},
    bindExit(main,quit){$('#qx',main).onclick=()=>{
      stopVoice();sheet(`<h2>${tx('إنهاء التدريب؟','Leave practice?','退出练习？')}</h2><p>${tx('التقدم المحفوظ آمن. هذه المحاولة لم تكتمل بعد.','Saved progress is safe. This attempt is not complete yet.','已保存的进度不会丢失，本次练习尚未完成。')}</p><button class="btn block" id="ar-stay">${tx('متابعة','Continue','继续')}</button><button class="btn ghost block" id="ar-leave">${tx('خروج','Leave','退出')}</button>`,s=>{
        $('#ar-stay',s).onclick=closeSheet;$('#ar-leave',s).onclick=()=>{closeSheet();quit();};
      });
    };},
    attempt(w,q,ok){attempts.push({id:w.id,ok});},
    feedback({ok,q,next}){
      const panel=document.createElement('div');panel.className='feedback hp-ar-feedback-host';
      panel.innerHTML=hpArView('feedback',{ok,correctAnswer:q.answer,explanation:q.k==='arForm'?tx('للأشكال الأربعة مواضع مختلفة في الكلمة.','The four forms occupy different positions in a word.','同一字母的四种字形用于单词的不同位置。'):q.w.zh});
      document.body.appendChild(panel);$('#hp-ar-feedback-next',panel).onclick=()=>{panel.remove();next();};
    },
    finish(stats){
      if(epoch!==hpArEpoch)return;
      if(mode==='unit'&&!hpArAllowed(unit))return SCREENS.arunit(m,{id});
       if(mode==='grammar'&&!hpArContentAccess())return SCREENS.arpoint(m,{id});
      if(mode==='sector'&&!topic.free&&!hpArContentAccess())return SCREENS.arsectopic(m,{id});
      const draft=hpArDraft(),p=draft.courseProgress.ar,score=hpArScore(stats.firstCorrect,stats.original);
      const collection=mode==='unit'?p.units:mode==='letter'?p.letters:mode==='grammar'?p.grammar:p.quests;
      const key=mode==='review'?'ar-review-'+today():mode==='sector'?'sector:'+id:id,previous=collection[key]||{};
      const priorReward=mode==='letter'?{done:previous.recognized===true,stars:previous.recognitionStars||0,accuracy:previous.recognitionAccuracy||0}:previous;
      const reward=mode==='review'?hpArReviewOutcome(previous,stats.original,score):hpArOutcome(priorReward,score);
      // A recognition exercise has its own reward and does not set letter.done.
      if(mode==='letter'){
        const prior=previous.recognized===true;
        reward.xp=prior?0:3;reward.coins=prior?0:1;
        collection[key]={...previous,recognized:true,recognitionStars:Math.max(previous.recognitionStars||0,score.stars),
          recognitionAccuracy:Math.max(previous.recognitionAccuracy||0,score.accuracy)};
      }else collection[key]={...previous,done:true,stars:Math.max(previous.stars||0,score.stars),
        accuracy:Math.max(previous.accuracy||0,score.accuracy),attempts:(previous.attempts||0)+1};
      for(const attempt of attempts)srsMark(attempt.id,attempt.ok,p);
      p.lessons++;
      const coins=hpArAddRewards(p,reward.xp,reward.coins,today());
      let saved=false,failed=false,busy=false,celebrated=false;
      const nextUnit=unit?data.units.find(u=>u.index===unit.index+1)?.id:undefined;
      const show=()=>{
        if(epoch!==hpArEpoch||!m.isConnected)return;
        m.innerHTML=hpArView('result',{...score,...reward,coins,totalXP:p.xp,totalCoins:p.coins,...hpArLevel(p.xp),saved,failed,nextUnit});
        $$('[data-ar-action]',m).forEach(b=>{
          const action=b.dataset.arAction;
          if(action==='retry-save')b.onclick=persist;
          if(action==='next-unit')b.onclick=()=>{if(saved)go('arunit',{id:nextUnit});};
          if(action==='replay')b.onclick=()=>{if(saved)go('arlesson',{id,mode});};
          if(action==='home')b.onclick=()=>{if(saved)go('arhome');};
          if(action==='skip-celebration')b.onclick=()=>m.classList.add('hp-ar-no-celebration');
          if(!saved&&action!=='retry-save')b.disabled=true;
        });
        if(mode==='review')m.insertAdjacentHTML('beforeend',`<p class="hp-ar-review-note">${tx('مكافأة مراجعة يومية صغيرة حسب عدد الكلمات؛ تُمنح مرة واحدة يوميًا.','A small word-count review reward, paid once per day.','按词数发放的小额复习奖励，每天限领一次。')}</p>`);
        else if(reward.replay)m.insertAdjacentHTML('beforeend',`<p class="hp-ar-review-note">${tx('المراجعة تُحدّث مواعيد التذكّر؛ مكافآت الإكمال لا تتكرر.','Practice updates review dates; completion rewards are not paid twice.','练习会更新复习时间；首次完成奖励不会重复发放。')}</p>`);
        else m.insertAdjacentHTML('beforeend',`<p class="hp-ar-review-note">${tx('مكافأة إكمال التدريب لأول مرة.','Reward for completing this practice for the first time.','首次完成本次练习的奖励。')}</p>`);
        if(coins>reward.coins)m.insertAdjacentHTML('beforeend',`<p class="hp-ar-review-note">${tx('مكافأة رفع المستوى','Level-up bonus','升级奖励')}: +${coins-reward.coins} ${tx('عملات','coins','金币')}</p>`);
        if(failed){
          const leave=document.createElement('button');leave.className='hp-ar-btn hp-ar-ghost';
          leave.textContent=tx('خروج دون حفظ هذه المحاولة','Leave without saving this attempt','不保存本次练习并退出');
          leave.onclick=()=>sheet(`<h2>${tx('خروج دون المكافآت الجديدة؟','Leave without the new rewards?','放弃本次尚未保存的奖励？')}</h2><p>${tx('لن تتغير بياناتك المحفوظة سابقًا.','Previously saved progress will not change.','此前已保存的进度不会改变。')}</p><button class="btn block" id="ar-keep-result">${tx('رجوع لإعادة الحفظ','Back to retry saving','返回重试保存')}</button><button class="btn ghost block" id="ar-discard-result">${tx('خروج','Leave','退出')}</button>`,panel=>{
            $('#ar-keep-result',panel).onclick=closeSheet;
            $('#ar-discard-result',panel).onclick=()=>{closeSheet();go('arhome');};
          });
          m.appendChild(leave);
        }
      };
      const persist=async()=>{
        if(busy||saved||epoch!==hpArEpoch)return;
        busy=true;failed=false;show();
        saved=await hpReplaceProgress(draft,{element:m});failed=!saved;busy=false;
        show();
        if(saved&&!celebrated){celebrated=true;SFX.win();haptic('success');if(score.stars===3&&!reward.replay)confetti(28);}
      };
      show();void persist();
    }
  };
  const start=()=>runQuiz(m,{intro:[],questions,back,hpDomain:domain});
  if((mode==='unit'||mode==='sector')&&!arg.practiceOnly){
    let index=0;
    const introduce=()=>hpArShowWord(m,words[index],index,words.length,()=>{
      if(epoch!==hpArEpoch)return;
      if(++index<words.length)introduce();else start();
    },id,mode==='sector'?'arsectopic':undefined);
    introduce();
  }else start();
};
