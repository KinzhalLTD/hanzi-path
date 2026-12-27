// Second release of the Arabic course in the real offline renderer: levels, rich grammar,
// dialogues, workplace scenes and professional vocabulary. Access, rewards and isolation
// are exercised through the actual screens, not through fixtures of the views.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const core=require('../content/ar.generated.json'),plus=require('../content/ar.plus.generated.json');
const out=path.resolve(__dirname,'../../../generated-artifacts/arabic-course-plus');
const LEVELS=['A1','A2','B1','B2','C1'];

// Data contract first: nothing below can pass on an incomplete pack.
assert.deepEqual([...new Set(plus.dialogues.filter(d=>d.level).map(d=>d.level))],LEVELS);
assert(plus.dialogues.length>=60&&plus.scenes.length>=40&&plus.sectors.length>=27);
const known=new Set([...core.words.map(w=>w.id),...plus.terms.map(t=>t.id)]);
assert.equal(known.size,core.words.length+plus.terms.length,'term IDs never collide with course words');
for(const f of plus.sectors){
  assert(f.topics.length>=3,f.k);
  for(const t of f.topics){assert(t.w.length>=8,f.k);for(const id of t.w)assert(known.has(id),id);}
}
for(const s of plus.scenes){
  assert(plus.sceneFields.some(f=>f.k===s.field));
  for(const t of s.turns)assert.deepEqual(t.choices.map(c=>c.kind),['best','ok','bad']);
}
for(const d of plus.dialogues)for(const line of d.lines)if(line.wrong)assert(!line.wrong.includes(line.ar));
assert.deepEqual(core.plus,{dialogues:plus.dialogues.length,scenes:plus.scenes.length,sceneFields:plus.sceneFields.length,
  fields:plus.sectors.length,terms:plus.sectors.reduce((n,f)=>n+f.topics.reduce((m,t)=>m+t.w.length,0),0)});

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    const start=paid=>page.evaluate(paid=>{
      window.fixturePaid=paid;hpArContentAccess=()=>window.fixturePaid;
      S=hpNormalizeCourseState({course:'ar',lang:'zh',sound:false,xp:777,coins:99,srs:{'42':{b:3,d:100}}});go('arhome');
    },paid);
    const chinese=()=>page.evaluate(()=>JSON.stringify([S.xp,S.coins,S.srs]));
    await start(false);
    const before=await chinese();
    // The pack is not parsed for the course home.
    assert.equal(await page.evaluate(()=>typeof hpArPlusCatalogue),'undefined');
    assert.equal(await page.locator('.hp-ar-level-tab').count(),5);
    assert.equal(await page.locator('.hp-ar-work-door').count(),2);
    await page.locator('[data-ar-level="B2"]').click();
    assert.equal(await page.locator('.hp-ar-level-tab.on b').textContent(),'B2');
    assert.equal(await page.locator('.hp-ar-path .hp-ar-unit').count(),12);
    await page.locator('[data-ar-more-units]').click();
    assert.equal(await page.locator('.hp-ar-path .hp-ar-unit').count(),42);
    assert.equal(await page.locator('.hp-ar-path .hp-ar-unit.is-locked').count(),42,'higher levels stay locked without verified access');

    // Free rules: first dialogue of a level, first scene of a field, first topic of a field.
    const access=await page.evaluate(()=>{
      const d=hpArPlus();
      return {talks:d.dialogues.filter(x=>!hpArPlusLocked(x)).length,scenes:d.scenes.filter(x=>!hpArPlusLocked(x)).length,
        plan:hpArPlusPlan(),sectorKeys:new Set(d.dialogues.filter(x=>x.sector).map(x=>x.sector)).size};
    });
    assert.equal(access.talks,5+access.sectorKeys);assert.equal(access.scenes,plus.sceneFields.length);
    assert.equal(access.plan.freeTalks,access.talks+access.scenes);assert.equal(access.plan.freeTopics,plus.sectors.length);
    // Direct routes to paid material show the lock, never the content.
    const second=plus.dialogues.filter(d=>d.level==='A1')[1].id,paidScene=plus.scenes.filter(s=>s.field===plus.sceneFields[0].k)[1].id;
    for(const [route,arg] of [['artalkplay',{id:second}],['arscene',{id:paidScene}],['arsectopic',{id:'med:1'}],['arlesson',{id:'med:1',mode:'sector'}],
      ['arterm',{id:plus.sectors[0].topics[1].w.find(id=>id.startsWith('ar-s-')),topic:'med:1'}]]){
      await page.evaluate(({route,arg})=>go(route,arg),{route,arg});
      assert.equal(await page.locator('.hp-ar-locked').count(),1,route);
      assert.equal(await page.locator('.hp-arp-chat,.hp-arc-words,.hp-ar-wcard').count(),0,route);
    }

    // Answers the shared quiz like a learner: a wrong first try shows the right answer, which is then used on the retry.
    const finishQuiz=async()=>{
      const memory=new Map();let prompts=0;
      for(let guard=0;guard<200&&!await page.locator('.hp-ar-result-hero').count();guard++){
        if(await page.locator('#hp-ar-feedback-next').count()){await page.locator('#hp-ar-feedback-next').click();continue;}
        const key=await page.locator('.hp-ar-q').evaluate(q=>[...q.querySelectorAll('.hp-ar-q-title,.hp-ar-q-prompt,.hp-ar-q-arabic,.hp-ar-gloss,[data-ar-audio]')].map(e=>e.textContent+(e.dataset.arAudio||'')).join('|'));
        if(await page.locator('.hp-ar-q-prompt .hp-ar-inline, .hp-ar-q-prompt').count())prompts+=memory.has(key)?0:1;
        const answer=memory.get(key);
        if(await page.locator('[data-ar-token]').count()){
          const order=answer?answer.split(/\s+/):await page.locator('#hp-ar-bank [data-ar-token]').allTextContents();
          for(const word of order){
            const index=(await page.locator('#hp-ar-bank [data-ar-token]').allTextContents()).indexOf(word);
            await page.locator('#hp-ar-bank [data-ar-token]').nth(Math.max(0,index)).click();
          }
        }else{
          const texts=await page.locator('[data-ar-choice]').allTextContents();
          await page.locator('[data-ar-choice]').nth(answer&&texts.includes(answer)?texts.indexOf(answer):0).click();
        }
        await page.locator('#ck').click();
        const right=page.locator('.hp-ar-feedback.is-bad .hp-ar-fb-answer bdi');
        if(await right.count())memory.set(key,await right.textContent());
      }
      return prompts;
    };
    // A free dialogue from first line to an acknowledged reward.
    const first=plus.dialogues.find(d=>d.level==='A1');
    const playTalk=async mistakes=>{
      await page.evaluate(id=>go('artalkplay',{id}),first.id);
      let wrongLeft=mistakes;
      for(let guard=0;guard<60;guard++){
        if(await page.locator('#hp-arp-done').count()){await page.locator('#hp-arp-done').click();break;}
        if(await page.locator('#hp-arp-say').count()){await page.locator('#hp-arp-say').click();continue;}
        const shown=await page.evaluate(()=>document.querySelectorAll('.hp-arp-bubble').length);
        const line=first.lines.filter((x,i)=>i>=shown&&x.who==='me')[0]||first.lines.find(x=>x.wrong);
        const answer=await page.evaluate(()=>[...document.querySelectorAll('[data-arp-choice]')].map(b=>b.textContent));
        const target=first.lines.find(x=>x.wrong&&answer.includes(x.ar));
        if(wrongLeft>0){wrongLeft--;await page.locator('[data-arp-choice]:not(:disabled)').nth(answer.findIndex(t=>t!==target.ar)).click();
          assert.equal(await page.locator('[data-arp-choice].is-wrong').count(),1);}
        await page.locator('[data-arp-choice]').nth(answer.indexOf(target.ar)).click();
      }
      await page.waitForSelector('.hp-ar-result-hero.is-saved');
    };
    await playTalk(1);
    const turns=first.lines.filter(x=>x.wrong).length;
    let record=await page.evaluate(id=>S.courseProgress.ar.quests['talk:'+id],first.id);
    assert.equal(record.done,true);assert.equal(Math.round(record.accuracy*100),Math.round((turns-1)/turns*100),'a missed first try lowers the score');
    const afterFirst=await page.evaluate(()=>[S.courseProgress.ar.xp,S.courseProgress.ar.coins]);
    assert(afterFirst[0]>=20&&afterFirst[1]>=12);
    await playTalk(0);
    record=await page.evaluate(id=>S.courseProgress.ar.quests['talk:'+id],first.id);
    assert.equal(record.accuracy,1);assert.equal(record.attempts,2);
    const afterReplay=await page.evaluate(()=>[S.courseProgress.ar.xp,S.courseProgress.ar.coins]);
    assert(afterReplay[0]-afterFirst[0]<=10,'a replay pays only for better stars');
    await page.locator('[data-ar-action="list"]').click();
    assert.equal(await page.locator('.hp-ar-talk .hp-ar-row.is-done').count(),1);

    // A workplace scene: best, acceptable and unsuitable replies give 1, ½ and 0.
    await start(true);
    const scene=plus.scenes[0];
    await page.evaluate(id=>go('arscene',{id}),scene.id);
    await page.locator('#hp-arp-next').click();
    const kinds=['best','ok','bad','best','best','best','best','best'];
    for(let i=0;i<scene.turns.length;i++){
      const wanted=scene.turns[i].choices.find(c=>c.kind===kinds[i]).ar;
      const texts=await page.locator('[data-arp-choice]').allTextContents();
      assert.equal(texts.length,3);await page.locator('[data-arp-choice]').nth(texts.indexOf(wanted)).click();
      assert.equal(await page.locator('.hp-arp-verdict.is-'+kinds[i]).count(),1);
      assert.equal(await page.locator('.hp-arp-best').count(),kinds[i]==='best'?0:1,'the best reply is shown after a weaker choice');
      if(i===1)await page.screenshot({path:path.join(out,'scene-verdict.png')});
      await page.locator('#hp-arp-next').click();
    }
    await page.waitForSelector('.hp-ar-result-hero.is-saved');
    const sceneRecord=await page.evaluate(id=>S.courseProgress.ar.quests['scene:'+id],scene.id);
    assert.equal(sceneRecord.accuracy,(scene.turns.length-1.5)/scene.turns.length);

    // A professional topic: word cards, then the shared quiz engine and review records.
    await page.evaluate(()=>go('arsectopic',{id:'med:0'}));
    const count=plus.sectors[0].topics[0].w.length;
    assert.equal(await page.locator('.hp-arc-words > li').count(),count);
    await page.locator('#hp-arp-learn').click();
    for(let i=0;i<count;i++)await page.locator('#hp-ar-word-next').click();
    await finishQuiz();
    await page.waitForSelector('.hp-ar-result-hero.is-saved');
    const sector=await page.evaluate(()=>({q:S.courseProgress.ar.quests['sector:med:0'],srs:Object.keys(S.courseProgress.ar.srs).filter(id=>id.startsWith('ar-s-med-')).length,due:hpArDue().length>=0}));
    assert.equal(sector.q.done,true);assert(sector.srs>0,'field terms enter the Arabic review records');

    // Grammar: a merged original point and a new point with table, tip, mistakes and gap questions.
    await page.evaluate(()=>go('arpoint',{id:'ar-g04'}));
    assert.equal(await page.locator('.hp-ar-more-explain').count(),1);assert(await page.locator('.hp-ar-gtable tr').count()>=3);
    const rich=core.grammar.find(p=>p.level==='B1'&&p.table&&p.tips&&p.quiz&&p.mistakes);
    await page.evaluate(id=>go('arpoint',{id}),rich.key);
    assert.equal(await page.locator('.hp-ar-tip').count(),rich.tips.length);
    assert.equal(await page.locator('.hp-ar-compare').count(),rich.mistakes.length);
    await page.locator('[data-ar-action="practice-point"]').click();
    const fills=await finishQuiz();
    assert(fills>=rich.quiz.length,'written gap questions are asked');
    await page.waitForSelector('.hp-ar-result-hero.is-saved');

    // Dictionary: every level and the professional terms are searchable.
    await page.evaluate(()=>go('ardictionary'));
    for(const key of [...LEVELS,'work','culture'])assert.equal(await page.locator(`[data-arx-filter="${key}"]`).count(),1,key);
    await page.locator('[data-arx-filter="work"]').click();
    await page.locator('.hp-arc-dict [data-arx-id^="ar-s-"]').first().click();
    assert.equal(await page.locator('.hp-ar-wcard').count(),1);
    assert.equal(await page.locator('.hp-arx-tab.on').getAttribute('data-course-route'),'ardictionary');

    // Layout in three languages at four widths: no sideways scroll, tabs stay touch-sized.
    const routes=[['arhome'],['argrammar'],['arpoint',{id:rich.key}],['artalk'],['artalkplay',{id:first.id}],['arscenes'],['arscene',{id:scene.id}],
      ['arsectors'],['arsector',{id:'eng'}],['arsectopic',{id:'eng:0'}],['arunit',{id:core.units[core.units.length-1].id}]];
    let layouts=0;
    for(const lang of ['ar','en','zh'])for(const width of [320,390,768,1100]){
      await page.setViewportSize({width,height:844});
      for(const [route,arg] of routes){
        await page.evaluate(({lang,route,arg})=>{S.lang=lang;go(route,arg);},{lang,route,arg});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${route} ${lang} ${width}`);
        assert(!/undefined|NaN/.test(await page.locator('.hp-course-shell').innerText()),`${route} ${lang}`);
        assert.equal(await page.locator('.hp-course-tabs button').count(),5);
        const small=await page.locator('.hp-course-shell :is(button,a):visible').evaluateAll(bs=>bs.filter(b=>{const r=b.getBoundingClientRect();return r.height<40&&!b.classList.contains('hp-ar-link')&&!b.classList.contains('hp-ar-back')&&!b.classList.contains('hp-ar-say');}).length);
        assert.equal(small,0,`${route} ${lang} ${width}: controls stay touch-sized`);
        if(lang==='zh'&&width===390)await page.screenshot({path:path.join(out,route+'.png')});
        layouts++;
      }
    }
    assert.equal(await chinese(),before,'Chinese progress, coins and review records are untouched');
    assert.deepEqual(errors,[]);
    console.log(`PASS Arabic course plus: ${core.words.length} words/${core.units.length} units/${core.grammar.length} grammar points in five levels; ${plus.dialogues.length} dialogues, ${plus.scenes.length} workplace scenes, ${plus.sectors.length} fields; free-sample and direct-route locks; dialogue, scene, topic and grammar practice saved once with replay protection; ${layouts} responsive language/width layouts; Chinese progress unchanged.`);
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});
