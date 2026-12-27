// The music the Chinese app starts on the first tap also plays in the Arabic course, so the
// Arabic course needs its own controller. Real renderer, real taps: the chip is on every Arabic
// screen with a top bar, it stops and restarts the music, the choice is saved and is the same
// one the Chinese course reads, and the top bar still fits narrow phones in all three languages.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const out=path.resolve(__dirname,'../../../generated-artifacts/arabic-music');

(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(prepare()).href);
    // A real learner: onboarding in the Chinese course, then the switch to the Arabic course.
    await page.locator('[data-l="ar"]').click();
    await page.locator('#onew').click();
    await page.locator('[data-hp-action="home"]').click();
    if(await page.locator('#guest').count())await page.locator('#guest').click();
    await page.evaluate(()=>{NAV.stack=[];go('home');});
    const toCourse=patch=>page.evaluate(async patch=>{closeSheet();const ok=await hpChooseCourse(patch);NAV.stack=[];go(hpCourseHome());return ok;},patch);
    const music=()=>page.evaluate(()=>({vol:musVol(),flag:S.music,node:!!MUS.node,unlocked:MUS.unlocked,amb:S.amb||'none'}));

    // 1. The reported bug: a tap in the Arabic course starts the music, and the controller is there to stop it.
    await page.locator('.topbar [data-act="mus"]').first().waitFor();
    await page.locator('.topbar .seal').first().click();                    // the first tap anywhere unlocks audio
    await page.waitForFunction(()=>MUS.unlocked&&!!MUS.node,null,{timeout:8000});
    assert.equal(await toCourse({course:'ar',lang:'zh'}),true);
    const chip=page.locator('.hp-course-top [data-hp-music]');
    await chip.waitFor();
    assert.equal(await chip.count(),1,'one music chip in the Arabic top bar');
    assert.equal((await music()).node,true,'music is playing in the Arabic course');
    assert.equal(await chip.getAttribute('data-on'),'true');

    await chip.click();
    const sheet=page.locator('.sheet .hp-mus');
    await sheet.waitFor();
    assert.equal(await sheet.getAttribute('lang'),'zh-Hans');
    assert.equal((await page.locator('#hp-mus-toggle').textContent()).trim(),'关闭音乐');
    await page.screenshot({path:path.join(out,'sheet-zh-on.png')});
    await page.locator('#hp-mus-toggle').click();
    await page.waitForFunction(()=>musVol()===0&&!MUS.node);
    let m=await music();
    assert.deepEqual([m.vol,m.flag,m.node],[0,false,false],'the music stops');
    assert.equal((await page.locator('#hp-mus-toggle').textContent()).trim(),'播放音乐');
    assert.equal(await chip.getAttribute('data-on'),'false','the chip shows the muted state');
    assert.match(await chip.getAttribute('aria-label'),/关闭/);
    // saved, not only in memory
    const stored=await page.evaluate(()=>{const raw=Object.keys(localStorage).map(k=>localStorage.getItem(k)).find(v=>v&&v.includes('"courseProgress"'));return raw?JSON.parse(raw).music:undefined;});
    assert.equal(stored,false,'the choice is saved');
    await page.screenshot({path:path.join(out,'sheet-zh-off.png')});
    await page.locator('#hp-mus-close').click();
    await sheet.waitFor({state:'detached'});

    // 2. It stays off on the other Arabic screens, and every screen with a top bar has the chip.
    for(const r of ['arhome','ardictionary','arculture','argames','arme','argrammar','artalk','arscenes','arsectors','courseSettings']){
      await page.evaluate(r=>go(r),r);
      await page.locator('.hp-course-top [data-hp-music]').waitFor();
      assert.equal(await page.locator('.hp-course-top [data-hp-music]').getAttribute('data-on'),'false',r);
      assert.equal((await music()).node,false,r+': music stays off');
    }

    // 3. Settings row opens the same controller and shows the state.
    const row=page.locator('[data-hp-action="music"]');
    assert.equal((await row.locator('.hp-course-row-sub').textContent()).trim(),'关闭');
    await row.click();await sheet.waitFor();
    await page.locator('#hp-mus-toggle').click();
    await page.waitForFunction(()=>musVol()>0&&!!MUS.node,null,{timeout:8000});
    assert.equal((await row.locator('.hp-course-row-sub').textContent()).trim(),'开启','the Settings row follows the controller');
    // volume slider
    await page.locator('#hp-mus-vol').evaluate(el=>{el.value='0.3';el.dispatchEvent(new Event('input',{bubbles:true}));});
    assert.equal((await music()).vol,0.3);
    // ambience: pick one, then none
    await page.locator('[data-hp-amb="rain"]').click();
    assert.equal((await music()).amb,'rain');
    assert.equal(await page.locator('[data-hp-amb="rain"]').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#hp-mus-av').isDisabled(),false);
    await page.locator('[data-hp-amb="none"]').click();
    assert.equal((await music()).amb,'none');
    assert.equal(await page.locator('#hp-mus-av').isDisabled(),true);
    await page.locator('#hp-mus-vol').evaluate(el=>{el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}));});
    await page.waitForFunction(()=>!MUS.node);
    await page.locator('#hp-mus-close').click();

    // 4. One setting for both courses: off in Arabic means off in Chinese, and the Chinese chip can turn it on again.
    assert.equal(await toCourse({course:'zh'}),true);
    await page.locator('.topbar [data-act="mus"]').first().waitFor();
    assert.equal(await page.evaluate(()=>musVol()),0,'the Chinese course reads the same setting');
    assert.equal(await page.locator('.hp-course-top [data-hp-music]').count(),0,'the Chinese course keeps its own chip');
    await page.locator('.topbar [data-act="mus"]').first().click();
    await page.locator('#mplay').waitFor();
    assert.equal(await page.evaluate(()=>!!MUS.node),false,'still stopped with the Chinese controller open');
    await page.locator('#mplay').click();
    await page.waitForFunction(()=>musVol()>0&&!!MUS.node,null,{timeout:8000});
    await page.waitForTimeout(250);                                         // the Chinese sheet redraws itself after a tap
    await page.evaluate(()=>closeSheet());

    // 5. Three interface languages; the top bar never overflows, also with a long streak and XP.
    for(const lang of ['ar','en','zh'])for(const width of [320,375,390,430]){
      await page.setViewportSize({width,height:780});
      assert.equal(await toCourse({course:'ar',lang}),true);
      await page.evaluate(()=>{const p=S.courseProgress.ar;p.xp=128450;p.streak=365;go('arhome');});
      assert.equal(await page.locator('[data-hp-music]').getAttribute('data-on'),'true','turned on in the Chinese course = on here');
      const bar=page.locator('.hp-course-top');await bar.waitFor();
      const fit=await page.evaluate(()=>{
        const bar=document.querySelector('.hp-course-top'),b=bar.getBoundingClientRect(),c=document.querySelector('[data-hp-music]').getBoundingClientRect();
        const kids=[...bar.children].map(e=>(e.matches('[data-hp-music]')?e.firstElementChild:e).getBoundingClientRect()).filter(r=>r.width>0);   // what is drawn
        const overlap=kids.some((r,i)=>kids.some((q,j)=>j>i&&r.left<q.right-1&&q.left<r.right-1));
        const title=bar.querySelector('.hp-course-title');
        return {cut:getComputedStyle(title).visibility!=='hidden'&&title.scrollWidth>title.clientWidth+1,doc:document.documentElement.scrollWidth,win:innerWidth,in:(v=>v.left>=b.left-1&&v.right<=b.right+1)(document.querySelector('[data-hp-music] .hp-course-chip').getBoundingClientRect()),w:c.width,h:c.height,overlap,          chip:document.querySelector('[data-hp-music] .hp-course-chip').getBoundingClientRect().height,barH:b.height};
      });
      assert.equal(fit.doc,fit.win,`${lang} ${width}: no sideways scroll`);
      assert.equal(fit.cut,false,`${lang} ${width}: the course name is whole or hidden, never cut`);
      assert(fit.in&&!fit.overlap,`${lang} ${width}: chip inside the bar, nothing overlaps`);
      assert(fit.w>=40&&fit.h>=40,`${lang} ${width}: touch target ${fit.w}×${fit.h}`);
      assert(fit.chip<=30&&fit.barH<=48,`${lang} ${width}: the chip looks like its neighbours and the bar keeps its height (${fit.chip}, ${fit.barH})`);
      await page.locator('[data-hp-music]').click();await sheet.waitFor();
      const s=await page.evaluate(()=>{const e=document.querySelector('.hp-mus'),r=e.getBoundingClientRect();
        return {dir:e.dir,lang:e.lang,right:r.right,left:r.left,win:innerWidth,sw:e.scrollWidth,cw:e.clientWidth,
          small:[...e.querySelectorAll('*')].filter(x=>x.children.length===0&&x.textContent.trim()&&parseFloat(getComputedStyle(x).fontSize)<11).length};});
      assert.equal(s.dir,lang==='ar'?'rtl':'ltr');assert.equal(s.lang,lang==='zh'?'zh-Hans':lang);
      assert(s.left>=0&&s.right<=s.win+1&&s.sw<=s.cw+1,`${lang} ${width}: the sheet fits`);
      assert.equal(s.small,0,`${lang} ${width}: no text under 11px`);
      if(width===390)await page.screenshot({path:path.join(out,`sheet-${lang}.png`)});
      await page.locator('#hp-mus-close').click();await sheet.waitFor({state:'detached'});
    }
    // 6. The lesson screen has no top bar (as before); nothing else changed there.
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(()=>go('arlesson',{unit:hpArData().units[0].id}));
    assert.equal(await page.locator('.hp-course-top').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Arabic music controller ok: chip on 10 screens, stop/start, saved, settings row, ambience, shared with the Chinese course, 12 layouts');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
