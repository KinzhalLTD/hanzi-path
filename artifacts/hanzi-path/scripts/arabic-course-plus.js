// Conversations, workplace scenes and professional vocabulary of the Arabic course.
// The pack is its own lazy JSON block: it is parsed the first time one of these screens opens,
// never with the course home. Outcomes use the Arabic quest collection, the shared reward
// rules and the acknowledged-save path; Chinese progress and billing are not read or written.
var hpArPlusCatalogue;
function hpArPlus(){
  if(!hpArPlusCatalogue){
    const d=JSON.parse($('#d-ar-plus').textContent);
    d.termIndex=new Map(d.terms.map(t=>[t.id,t]));
    d.sectorIndex=new Map(d.sectors.map(f=>[f.k,f]));
    // A term is free when the first topic of a field teaches it.
    for(const f of d.sectors)for(const id of f.topics[0].w){const t=d.termIndex.get(id);if(t)t.free=true;}
    hpArPlusCatalogue=d;
  }
  return hpArPlusCatalogue;
}
function hpArPlusCounts(){return hpArData().plus||{dialogues:0,scenes:0,sceneFields:0,fields:0,terms:0};}
function hpArPlusTerms(){return hpArPlus().terms;}
function hpArPlusTerm(id){return hpArPlus().termIndex.get(id)||hpArWord(id);}
function hpArPlusDone(key){return hpArProgress().quests[key];}
// A topic is addressed as "<field>:<position>"; the first topic of every field is free.
function hpArPlusTopic(id){
  const [k,n]=String(id||'').split(':'),field=hpArPlus().sectorIndex.get(k),index=Number(n),topic=field&&Number.isInteger(index)?field.topics[index]:null;
  if(!topic)return null;
  const words=topic.w.map(hpArPlusTerm).filter(Boolean);
  const pool=[...new Map(field.topics.flatMap(t=>t.w).map(hpArPlusTerm).filter(Boolean).map(w=>[w.id,w])).values()];
  return {id:k+':'+index,field,topic,index,free:index===0,words,pool};
}
// The first dialogue of a level, of a field and of a scene field can be tried without Pro.
function hpArPlusTalkFree(item){
  const d=hpArPlus();
  if(item.turns)return d.scenes.find(s=>s.field===item.field)===item;
  return d.dialogues.find(x=>item.sector?x.sector===item.sector:x.level===item.level)===item;
}
function hpArPlusLocked(item){return !hpArPlusTalkFree(item)&&!hpArContentAccess();}
// What the plan table shows: totals and what can be tried without Pro.
function hpArPlusPlan(){
  const d=hpArPlus(),talks=[...d.dialogues,...d.scenes];
  return {talks:talks.length,freeTalks:talks.filter(hpArPlusTalkFree).length,
    topics:d.sectors.reduce((n,f)=>n+f.topics.length,0),freeTopics:d.sectors.length};
}
function hpArPlusState(key,locked){const r=hpArPlusDone(key);return locked?'locked':hpArIsDone(r)?'done':'';}

(function(){
  'use strict';
  const H=()=>window.hpArViewHelpers;
  const T=(ar,en,zh)=>tx(ar,en,zh);
  const E=v=>esc(v==null?'':String(v));
  function listRow(route,id,lead,title,sub,state,stars){
    const h=H();
    return '<li><button type="button" class="hp-ar-row'+(state?' is-'+state:'')+'" data-ar-route="'+route+'" data-ar-id="'+E(id)+'">'+
      '<span class="hp-ar-row-lead hp-arp-emoji" aria-hidden="true">'+lead+'</span><span class="hp-ar-row-text"><span class="hp-ar-row-title">'+title+'</span>'+
      (sub?'<span class="hp-ar-row-sub">'+sub+'</span>':'')+'</span>'+
      (state==='done'?h.stars(stars||0):state==='locked'?'<span class="hp-ar-lock" role="img" aria-label="'+E(T('مقفل','Locked','已锁定'))+'">'+h.icon('lock')+'</span>':'<span class="hp-ar-chev" aria-hidden="true">'+h.icon('forward')+'</span>')+
      '</button></li>';
  }
  function chips(items,current,attr,label){
    return '<div class="hp-arp-chips" role="group" aria-label="'+E(label)+'">'+items.map(x=>
      '<button type="button" class="hp-arp-chip'+(x.k===current?' on':'')+'" '+attr+'="'+E(x.k)+'" aria-pressed="'+(x.k===current)+'">'+(x.icon?'<span aria-hidden="true">'+E(x.icon)+'</span> ':'')+x.label+(x.n!=null?' <span class="hp-ar-num" dir="ltr">'+E(x.n)+'</span>':'')+'</button>').join('')+'</div>';
  }
  function bubble(who,ar,zh,translit){
    const h=H();
    return '<div class="hp-arp-bubble is-'+who+'">'+h.say(ar)+'<div class="hp-arp-bubble-body">'+h.ar(ar,'hp-arp-bubble-ar')+
      (translit?'<span class="hp-ar-translit" dir="ltr">'+E(translit)+'</span>':'')+h.zh(zh,'hp-ar-gloss')+'</div></div>';
  }
  function lockedPage(m,title,backRoute,backId){
    const h=H();
    m.innerHTML=h.wrap('plus',h.head(T('محتوى Pro','Pro content','Pro 内容'),title,'',backRoute)+h.locked());
    const back=$('.hp-ar-back',m);if(back&&backId)back.dataset.arId=backId;
    hpArBind(m);
  }
  // Shared result: the same rules as a unit practice (first completion, better stars, replay protection).
  function finish(m,{key,first,total,replay,list,listLabel}){
    const epoch=hpArEpoch,draft=hpArDraft(),p=draft.courseProgress.ar,score=hpArScore(first,total);
    const previous=p.quests[key]||{},reward=hpArOutcome(previous,score);
    p.quests[key]={...previous,done:true,stars:Math.max(previous.stars||0,score.stars),
      accuracy:Math.max(previous.accuracy||0,score.accuracy),attempts:(previous.attempts||0)+1};
    p.lessons++;
    const coins=hpArAddRewards(p,reward.xp,reward.coins,today());
    let saved=false,failed=false,busy=false,celebrated=false;
    const show=()=>{
      if(epoch!==hpArEpoch||!m.isConnected)return;
      m.innerHTML=hpArView('result',{...score,...reward,coins,totalXP:p.xp,totalCoins:p.coins,...hpArLevel(p.xp),saved,failed});
      const dock=$('.hp-ar-dock',m);
      if(dock)dock.insertAdjacentHTML('afterbegin','<button type="button" class="hp-ar-btn hp-ar-primary" data-ar-action="list">'+E(listLabel)+'</button>');
      $$('[data-ar-action]',m).forEach(b=>{
        const action=b.dataset.arAction;
        if(action==='retry-save')b.onclick=persist;
        if(action==='list')b.onclick=()=>{if(saved)list();};
        if(action==='replay')b.onclick=()=>{if(saved)replay();};
        if(action==='home')b.onclick=()=>{if(saved)go('arhome');};
        if(action==='skip-celebration')b.onclick=()=>m.classList.add('hp-ar-no-celebration');
        if(!saved&&action!=='retry-save')b.disabled=true;
      });
      m.insertAdjacentHTML('beforeend','<p class="hp-ar-review-note">'+E(reward.replay
        ?T('إعادة التدريب لا تكرّر مكافأة الإكمال.','Replaying does not repeat the completion reward.','重复练习不会再次发放首次完成奖励。')
        :T('مكافأة إكمال هذا التدريب لأول مرة.','Reward for completing this practice for the first time.','首次完成本次练习的奖励。'))+'</p>');
      if(failed){
        const leave=document.createElement('button');leave.className='hp-ar-btn hp-ar-ghost';
        leave.textContent=T('خروج دون حفظ هذه المحاولة','Leave without saving this attempt','不保存本次练习并退出');
        leave.onclick=()=>list();m.appendChild(leave);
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

  /* ---------- everyday dialogues ---------- */
  let talkLevel=null;
  SCREENS.artalk=m=>{
    const h=H(),d=hpArPlus(),levels=HP_AR_LEVELS.map(k=>{
      const list=d.dialogues.filter(x=>x.level===k);
      return {k,total:list.length,done:list.filter(x=>hpArIsDone(hpArPlusDone('talk:'+x.id))).length};
    });
    if(!HP_AR_LEVELS.includes(talkLevel))talkLevel=hpArLevelOf(hpArNext());
    const list=d.dialogues.filter(x=>x.level===talkLevel);
    let out=h.head(T('محادثة','Conversation','会话'),T('الحوارات','Dialogues','对话'),T('اختر ردّك في مواقف من الحياة اليومية.','Choose your reply in everyday situations.','在日常情景中选出你的回答。'),'arhome')+
      h.levelTabs(levels,talkLevel,T('مستويات الحوارات','Dialogue levels','对话级别'));
    out+='<ul class="hp-ar-list">'+list.map(x=>{
      const r=hpArPlusDone('talk:'+x.id);
      return listRow('artalkplay',x.id,E(x.icon),h.zh(x.titleZh),h.zh(x.placeZh),hpArPlusState('talk:'+x.id,hpArPlusLocked(x)),r&&r.stars);
    }).join('')+'</ul>';
    out+='<div class="hp-arp-links"><button type="button" class="hp-ar-btn hp-ar-sec" data-ar-route="arscenes">'+E(T('حوارات العمل','Workplace dialogues','职场对话'))+'</button>'+
      '<button type="button" class="hp-ar-btn hp-ar-sec" data-ar-route="ardialogues">'+E(T('حوارات الدروس الإضافية','Supplementary lesson dialogues','补充课程对话'))+'</button></div>';
    m.innerHTML=h.wrap('plus hp-ar-talk',out);hpArBind(m);
    $$('[data-ar-level]',m).forEach(b=>b.onclick=()=>{talkLevel=b.dataset.arLevel;SCREENS.artalk(m);});
  };
  // Partner lines appear on their own; the learner acts only on their own turns.
  SCREENS.artalkplay=(m,arg)=>{
    const h=H(),d=hpArPlus(),talk=d.dialogues.find(x=>x.id===arg?.id);
    if(!talk)return hpArMissing(m);
    const backRoute=talk.sector?'arsector':'artalk',backId=talk.sector||'';
    if(hpArPlusLocked(talk))return lockedPage(m,talk.titleZh,backRoute,backId);
    const epoch=hpArEpoch,turns=talk.lines.filter(x=>x.wrong).length;
    let shown=0,first=0,missed=false,options=null;
    const draw=()=>{
      if(epoch!==hpArEpoch||!m.isConnected)return;
      let spoken=null;
      while(shown<talk.lines.length&&talk.lines[shown].who==='partner'){spoken=talk.lines[shown];shown++;}
      const next=talk.lines[shown];
      let out=h.head(talk.icon+' '+(talk.level||T('عمل','Work','职场')),talk.titleZh,talk.placeZh,backRoute)+
        '<div class="hp-arp-chat" aria-live="polite">'+talk.lines.slice(0,shown).map(x=>bubble(x.who,x.ar,x.zh)).join('')+'</div>';
      if(!next){
        out+='<div class="hp-ar-dock"><button type="button" class="hp-ar-btn hp-ar-primary" id="hp-arp-done">'+E(T('إنهاء الحوار','Finish the dialogue','完成对话'))+'</button></div>';
      }else if(next.wrong){
        if(!options)options=shuffle([next.ar,...next.wrong]);
        out+='<section class="hp-arp-turn"><p class="hp-arp-turn-k">'+E(T('دورك: اختر الرد','Your turn: choose the reply','轮到你了：选出回答'))+'</p>'+h.zh(next.zh,'hp-arp-turn-zh')+
          '<div class="hp-ar-options" role="group">'+options.map((text,i)=>'<button type="button" class="hp-ar-option is-arabic" data-arp-choice="'+i+'" dir="rtl" lang="ar">'+E(text)+'</button>').join('')+'</div></section>';
      }else{
        out+='<section class="hp-arp-turn"><p class="hp-arp-turn-k">'+E(T('دورك: قل','Your turn: say','轮到你了：说'))+'</p>'+h.zh(next.zh,'hp-arp-turn-zh')+
          '<div class="hp-ar-dock"><button type="button" class="hp-ar-btn hp-ar-primary" id="hp-arp-say">'+E(T('قلها','Say it','说出来'))+'</button></div></section>';
      }
      m.innerHTML=h.wrap('plus hp-ar-talkplay',out);
      const back=$('.hp-ar-back',m);if(back&&backId)back.dataset.arId=backId;
      hpArBind(m);
      const chat=$('.hp-arp-chat',m);if(chat&&chat.lastElementChild&&shown>1)chat.lastElementChild.scrollIntoView({block:'nearest'});
      if(spoken&&S.sound)void hpArSpeak(spoken.ar,.8,m);
      const say=$('#hp-arp-say',m);
      if(say)say.onclick=()=>{const line=talk.lines[shown];shown++;draw();if(S.sound)void hpArSpeak(line.ar,.8,m);};
      $$('[data-arp-choice]',m).forEach(b=>b.onclick=()=>{
        const text=options[Number(b.dataset.arpChoice)];
        if(text!==next.ar){missed=true;b.classList.add('is-wrong');b.disabled=true;SFX.bad();haptic('error');return;}
        if(!missed)first++;
        missed=false;options=null;shown++;SFX.ok();haptic('success');draw();
        if(S.sound)void hpArSpeak(text,.8,m);
      });
      const done=$('#hp-arp-done',m);
      if(done)done.onclick=()=>finish(m,{key:'talk:'+talk.id,first,total:turns,replay:()=>go('artalkplay',{id:talk.id}),
        list:()=>go(backRoute,backId?{id:backId}:undefined),listLabel:T('العودة إلى الحوارات','Back to the dialogues','返回对话列表')});
    };
    draw();
  };

  /* ---------- workplace scenes ---------- */
  let sceneField=null;
  SCREENS.arscenes=m=>{
    const h=H(),d=hpArPlus();
    if(!d.sceneFields.some(f=>f.k===sceneField))sceneField=d.sceneFields[0].k;
    const field=d.sceneFields.find(f=>f.k===sceneField),list=d.scenes.filter(s=>s.field===sceneField);
    let out=h.head(T('العربية في العمل','Arabic at work','职场阿拉伯语'),T('حوارات العمل','Workplace dialogues','职场对话'),
      T('في كل موقف ثلاثة ردود: الأفضل، المقبول، وغير المناسب.','Each turn offers three replies: the best, an acceptable one and an unsuitable one.','每一轮有三种回答：最佳、可以、不合适。选出最得体的一句。'),'arhome')+
      chips(d.sceneFields.map(f=>({k:f.k,icon:f.icon,label:h.zh(f.zh),n:d.scenes.filter(s=>s.field===f.k).length})),sceneField,'data-arp-field',T('المجالات','Fields','领域'));
    out+='<p class="hp-arp-field-ar hp-ar-learning" dir="rtl" lang="ar">'+E(field.ar)+'</p><ul class="hp-ar-list">'+list.map(s=>{
      const r=hpArPlusDone('scene:'+s.id);
      return listRow('arscene',s.id,E(field.icon),h.zh(s.titleZh),'<span class="hp-arc-tag">'+E(s.level)+'</span> '+h.zh(s.partnerZh),hpArPlusState('scene:'+s.id,hpArPlusLocked(s)),r&&r.stars);
    }).join('')+'</ul><div class="hp-arp-links"><button type="button" class="hp-ar-btn hp-ar-sec" data-ar-route="arsectors">'+E(T('مفردات المهن','Professional vocabulary','行业词汇'))+'</button></div>';
    m.innerHTML=h.wrap('plus hp-ar-scenes',out);hpArBind(m);
    $$('[data-arp-field]',m).forEach(b=>b.onclick=()=>{sceneField=b.dataset.arpField;SCREENS.arscenes(m);});
  };
  SCREENS.arscene=(m,arg)=>{
    const h=H(),d=hpArPlus(),scene=d.scenes.find(s=>s.id===arg?.id);
    if(!scene)return hpArMissing(m);
    sceneField=scene.field;
    if(hpArPlusLocked(scene))return lockedPage(m,scene.titleZh,'arscenes');
    const epoch=hpArEpoch,field=d.sceneFields.find(f=>f.k===scene.field);
    let turn=-1,points=0,picked=null,options=null,translit=false;
    const top=()=>h.head(field.icon+' '+field.zh+' · '+scene.level,scene.titleZh,'','arscenes')+'<p class="hp-arp-field-ar hp-ar-learning" dir="rtl" lang="ar">'+E(scene.titleAr)+'</p>';
    const kindLabel={best:T('أفضل رد','Best reply','最佳回答'),ok:T('مقبول، لكنه أضعف','Acceptable, but weaker','可以，但不够好'),bad:T('غير مناسب','Unsuitable','不合适')};
    const draw=()=>{
      if(epoch!==hpArEpoch||!m.isConnected)return;
      let out=top();
      if(turn<0){
        out+='<section class="hp-ar-card hp-arp-brief"><dl>'+[[T('الموقف','Situation','情景'),scene.situationZh],[T('دورك','Your role','你的角色'),scene.roleZh],[T('تتحدث مع','You talk to','对方'),scene.partnerZh]]
          .map(x=>'<div><dt>'+E(x[0])+'</dt><dd lang="zh-Hans">'+E(x[1])+'</dd></div>').join('')+'</dl>'+h.ar(scene.partnerAr,'hp-arp-partner-ar')+'</section>'+
          '<div class="hp-ar-dock"><button type="button" class="hp-ar-btn hp-ar-primary" id="hp-arp-next">'+E(T('ابدأ الحوار','Start the dialogue','开始对话'))+'</button></div>';
      }else{
        const t=scene.turns[turn],best=t.choices.find(c=>c.kind==='best');
        out+='<p class="hp-arp-step hp-ar-num" dir="ltr">'+(turn+1)+' / '+scene.turns.length+'</p><div class="hp-arp-chat">'+
          scene.turns.slice(0,turn).map(x=>bubble('partner',x.partner.ar,x.partner.zh)+bubble('me',x.choices[0].ar,x.choices[0].zh)).join('')+
          bubble('partner',t.partner.ar,t.partner.zh,translit?t.partner.translit:'')+'</div>';
        if(!picked){
          if(!options)options=shuffle(t.choices.slice());
          out+='<section class="hp-arp-turn"><p class="hp-arp-turn-k">'+E(T('اختر أنسب رد','Choose the most suitable reply','选出最得体的回答'))+'</p><div class="hp-ar-options" role="group">'+
            options.map((c,i)=>'<button type="button" class="hp-ar-option is-arabic" data-arp-choice="'+i+'" dir="rtl" lang="ar">'+E(c.ar)+'</button>').join('')+'</div>'+
            '<button type="button" class="hp-ar-link" id="hp-arp-translit" aria-pressed="'+translit+'">'+E(translit?T('إخفاء النطق اللاتيني','Hide transliteration','隐藏拉丁转写'):T('إظهار النطق اللاتيني','Show transliteration','显示拉丁转写'))+'</button></section>';
        }else{
          out+='<section class="hp-arp-verdict is-'+picked.kind+'" role="status" aria-live="assertive"><p class="hp-arp-verdict-k">'+E(kindLabel[picked.kind])+'</p>'+
            h.ar(picked.ar,'hp-arp-bubble-ar')+'<span class="hp-ar-translit" dir="ltr">'+E(picked.translit)+'</span>'+h.zh(picked.zh,'hp-ar-gloss')+
            (picked.note?'<p class="hp-arp-note" lang="zh-Hans">'+h.mixed(picked.note)+'</p>':'')+
            (picked.kind!=='best'?'<div class="hp-arp-best"><span class="hp-ar-tag">'+E(kindLabel.best)+'</span>'+h.say(best.ar)+h.ar(best.ar,'hp-arp-bubble-ar')+h.zh(best.zh,'hp-ar-gloss')+'</div>':'')+'</section>'+
            '<div class="hp-ar-dock"><button type="button" class="hp-ar-btn hp-ar-primary" id="hp-arp-next">'+E(turn+1<scene.turns.length?T('متابعة','Continue','继续'):T('إنهاء الحوار','Finish the dialogue','完成对话'))+'</button></div>';
        }
      }
      m.innerHTML=h.wrap('plus hp-ar-scene',out);hpArBind(m);
      const next=$('#hp-arp-next',m);
      if(next)next.onclick=()=>{
        stopVoice();
        if(turn+1>=scene.turns.length&&picked)return finish(m,{key:'scene:'+scene.id,first:points,total:scene.turns.length,replay:()=>go('arscene',{id:scene.id}),
          list:()=>go('arscenes'),listLabel:T('العودة إلى حوارات العمل','Back to the workplace dialogues','返回职场对话')});
        turn++;picked=null;options=null;draw();
        if(S.sound)void hpArSpeak(scene.turns[turn].partner.ar,.8,m);
        const last=$('.hp-arp-chat',m)?.lastElementChild;if(last&&turn)last.scrollIntoView({block:'nearest'});
      };
      const toggle=$('#hp-arp-translit',m);if(toggle)toggle.onclick=()=>{translit=!translit;draw();};
      $$('[data-arp-choice]',m).forEach(b=>b.onclick=()=>{
        picked=options[Number(b.dataset.arpChoice)];
        points+=picked.kind==='best'?1:picked.kind==='ok'?.5:0;
        if(picked.kind==='best'){SFX.ok();haptic('success');}else{SFX.bad();haptic(picked.kind==='ok'?'light':'error');}
        draw();if(S.sound)void hpArSpeak(picked.kind==='best'?picked.ar:scene.turns[turn].choices[0].ar,.8,m);
      });
    };
    draw();
  };

  /* ---------- professional vocabulary ---------- */
  SCREENS.arsectors=m=>{
    const h=H(),d=hpArPlus();
    let out=h.head(T('العربية في العمل','Arabic at work','职场阿拉伯语'),T('مفردات المهن','Professional vocabulary','行业词汇'),
      T('الموضوع الأول في كل مجال مجاني.','The first topic of every field is free.','每个领域的第一个主题免费。'),'arhome');
    out+='<ul class="hp-arp-fields">'+d.sectors.map(f=>{
      const done=f.topics.filter((t,i)=>hpArIsDone(hpArPlusDone('sector:'+f.k+':'+i))).length;
      return '<li><button type="button" class="hp-arp-field" data-ar-route="arsector" data-ar-id="'+E(f.k)+'"><span class="hp-arp-emoji" aria-hidden="true">'+E(f.icon)+'</span>'+
        '<span class="hp-arp-field-t">'+h.zh(f.zh)+'</span>'+h.ar(f.ar,'hp-arp-field-a')+'<span class="hp-ar-num" dir="ltr">'+done+' / '+f.topics.length+'</span></button></li>';
    }).join('')+'</ul><div class="hp-arp-links"><button type="button" class="hp-ar-btn hp-ar-sec" data-ar-route="arscenes">'+E(T('حوارات العمل','Workplace dialogues','职场对话'))+'</button></div>';
    m.innerHTML=h.wrap('plus hp-ar-sectors',out);hpArBind(m);
  };
  SCREENS.arsector=(m,arg)=>{
    const h=H(),d=hpArPlus(),f=d.sectorIndex.get(arg?.id);
    if(!f)return hpArMissing(m);
    const talks=d.dialogues.filter(x=>x.sector===f.k),pro=hpArContentAccess();
    let out=h.head(f.icon+' '+T('مجال مهني','Professional field','行业领域'),f.zh,f.descZh,'arsectors')+'<p class="hp-arp-field-ar hp-ar-learning" dir="rtl" lang="ar">'+E(f.ar)+'</p>';
    out+='<h2 class="hp-ar-h2">'+E(T('المواضيع','Topics','主题'))+'</h2><ul class="hp-ar-list">'+f.topics.map((t,i)=>{
      const key='sector:'+f.k+':'+i,r=hpArPlusDone(key);
      return listRow('arsectopic',f.k+':'+i,'<span class="hp-ar-num hp-ar-idx">'+(i+1)+'</span>',h.zh(t.zh),h.ar(t.ar)+' · <span class="hp-ar-num" dir="ltr">'+t.w.length+'</span>',hpArPlusState(key,i>0&&!pro),r&&r.stars);
    }).join('')+'</ul>';
    if(talks.length)out+='<h2 class="hp-ar-h2">'+E(T('حوار من هذا المجال','A dialogue from this field','本领域对话'))+'</h2><ul class="hp-ar-list">'+talks.map(x=>{
      const r=hpArPlusDone('talk:'+x.id);
      return listRow('artalkplay',x.id,E(x.icon),h.zh(x.titleZh),h.zh(x.placeZh),hpArPlusState('talk:'+x.id,hpArPlusLocked(x)),r&&r.stars);
    }).join('')+'</ul>';
    m.innerHTML=h.wrap('plus hp-ar-sector',out);hpArBind(m);
  };
  SCREENS.arsectopic=(m,arg)=>{
    const h=H(),topic=hpArPlusTopic(arg?.id);
    if(!topic)return hpArMissing(m);
    const f=topic.field,t=topic.topic;
    if(!topic.free&&!hpArContentAccess())return lockedPage(m,t.zh,'arsector',f.k);
    let out=h.head(f.icon+' '+f.zh,t.zh,T(topic.words.length+' مصطلحات',topic.words.length+' terms',topic.words.length+' 个术语'),'arsector')+
      '<p class="hp-arp-field-ar hp-ar-learning" dir="rtl" lang="ar">'+E(t.ar)+'</p>';
    out+='<ul class="hp-ar-list hp-arc-words">'+topic.words.map((w,i)=>
      '<li><button type="button" class="hp-ar-row" data-ar-route="arterm" data-ar-id="'+E(w.id)+'" data-arp-topic="'+E(topic.id)+'"><span class="hp-ar-row-lead"><span class="hp-ar-num hp-ar-idx">'+(i+1)+'</span></span>'+
      '<span class="hp-ar-row-text"><span class="hp-ar-row-title">'+h.ar(w.ar,'hp-ar-row-ar')+'</span><span class="hp-ar-row-sub">'+h.zh(w.zh)+(w.translit&&w.translit!=='—'?' <span class="hp-ar-translit" dir="ltr">'+E(w.translit)+'</span>':'')+'</span></span>'+
      '<span class="hp-ar-chev" aria-hidden="true">'+h.icon('forward')+'</span></button></li>').join('')+'</ul>';
    out+='<div class="hp-ar-dock"><button type="button" class="hp-ar-btn hp-ar-primary" id="hp-arp-learn">'+E(T('ابدأ الدرس','Start lesson','开始学习'))+'</button></div>';
    m.innerHTML=h.wrap('plus hp-ar-sectopic',out);
    const back=$('.hp-ar-back',m);if(back)back.dataset.arId=f.k;
    hpArBind(m);
    $$('[data-ar-route="arterm"]',m).forEach(b=>b.onclick=()=>go('arterm',{id:b.dataset.arId,topic:topic.id}));
    $('#hp-arp-learn',m).onclick=()=>go('arlesson',{id:topic.id,mode:'sector'});
  };
  // One term on its card: opened from a topic or from the dictionary.
  SCREENS.arterm=(m,arg)=>{
    const word=hpArPlusTerm(arg?.id);
    if(!word)return hpArMissing(m);
    const topic=arg?.topic?hpArPlusTopic(arg.topic):null,fromDict=arg?.from==='ardictionary';
    const field=word.sector?hpArPlus().sectorIndex.get(word.sector):topic?.field;
    const home=field?hpArPlusTopic(field.k+':'+Math.max(0,field.topics.findIndex(t=>t.w.includes(word.id)))):null;
    if(home&&!home.free&&!hpArContentAccess())return lockedPage(m,word.zh,fromDict?'ardictionary':'arsector',fromDict?'':field.k);
    const list=topic?topic.words:[word],index=Math.max(0,list.findIndex(w=>w.id===word.id));
    hpArShowWord(m,word,index,list.length,()=>index+1<list.length?go('arterm',{id:list[index+1].id,topic:topic.id}):fromDict?go('ardictionary'):go('arsectopic',{id:(topic||home).id}),
      (topic||home||{}).id,fromDict?'ardictionary':'arsectopic');
    if(!topic||index+1>=list.length){const next=$('#hp-ar-word-next',m);if(next)next.textContent=T('رجوع','Back','返回');}
  };
})();
