// Real browser regression on the packaged lesson file, with no network required.
// Use an installed Playwright, or set PLAYWRIGHT_MODULE and CHROMIUM_PATH in CI.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { prepare } = require('./prepare-hanzi.cjs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || './browser-runtime.cjs');

const url = pathToFileURL(prepare()).href;
const opts = editor => editor.locator('.opt:not([disabled])');
const snapshot = page => page.evaluate(() => JSON.parse(localStorage.getItem(KEY)));
const currentData = page => page.evaluate(() => ({ coins:S.coins, xp:S.xp, units:{...S.units}, lessons:S.lessons, best:{...S.best} }));

async function begin(page, lang) {
  await page.goto(url, { waitUntil:'load' });
  await page.locator(`.lang [data-l="${lang}"]`).click();
  assert.equal(await page.locator('#onew').evaluate(button=>button===document.activeElement),true);
  await page.locator('#onew').click();
  await page.locator('[data-hp-action="home"]').click();
  assert.equal(await page.locator('html').getAttribute('dir'),lang==='ar'?'rtl':'ltr');
  await page.locator('.hp-step-meter progress').waitFor();
  assert(await page.locator('#sp').getAttribute('aria-label'));
  assert.equal(await page.locator('.tzg .han').getAttribute('lang'),'zh-Hans');
  assert.equal(await page.locator('.prompt .py').getAttribute('dir'),'ltr');
  assert.equal(await page.locator('.hp-step-count').evaluate(el=>el.textContent.trim().length>0),true);
  assert(await page.locator('#go').evaluate(el=>el.getBoundingClientRect().bottom <= innerHeight+1));
  assert.equal(await page.locator('canvas[style*="pointer-events"]').count(),0);
  await page.locator('.hp-skip-intro').click();
}

async function runExercises(page, { makeMistake = false } = {}) {
  let wrong=false, retried=false, written=false, iterations=0;
  while (iterations++<100) {
    if (await page.locator('.hp-outcome,.hp-saving').count()) break;
    const feedback = page.locator('.feedback [role="dialog"]');
    if (await feedback.count()) {
      assert.equal(await feedback.locator('#hp-feedback-title').evaluate(el=>document.activeElement===el),true);
      if (await feedback.locator('..').evaluate(el=>el.classList.contains('bad'))) retried=true;
      await feedback.locator('#nx').click();
      continue;
    }
    if (await page.locator('.tzg').count()) { await page.locator('#go').click(); continue; }
    const state = await page.evaluate(() => {
      const q = window.__cur;
      if (!q) return null;
      const ix = q.opts?.findIndex(o=>o?.id===q.w?.id || o===q.w?.p || (q.k==='slisten' && o===exMeaning(q.w.ex)) ||
        (q.k==='tonepair' && o===pySyllables(q.w.p).map(sylTone).join('-')));
      const used = new Set();
      const tiles = q.toks?.map(t => {
        const i = q.tiles.findIndex((x,k)=>!used.has(k) && x===t); used.add(i); return i;
      });
      return { kind:q.k, ix, tiles, p:q.w?.p };
    });
    assert(state, 'An exercise or a result should be visible');
    if (state.kind==='pairs') {
      const ids=await page.locator('.pl').evaluateAll(nodes=>nodes.map(x=>x.dataset.id));
      for (const id of ids) {
        await page.locator(`.pl[data-id="${id}"]`).click();
        await page.locator(`.pr[data-id="${id}"]`).click();
      }
      await page.locator('.pairs').waitFor({state:'detached'});
      continue;
    }
    if (state.kind==='write') { await page.locator('#skip').click(); continue; }
    if (state.kind==='build') {
      for (const id of state.tiles) await page.locator(`#bbank .btile[data-j="${id}"]`).click();
    } else if (state.kind==='pinyin') {
      await page.locator('#pin').fill(state.p);
    } else {
      assert(state.ix>=0, `Unexpected question ${state.kind}`);
      if (await page.locator('.hp-written-toggle').count()) {
        const prompt = page.locator('#hp-written-prompt');
        if (state.kind==='slisten') await page.locator('.hp-voice-note').filter({hasText:/No Mandarin audio|الصوت بالمندرينية غير متاح/}).waitFor();
        if (!await prompt.isVisible()) await page.locator('.hp-written-toggle').click();
        await prompt.waitFor();
        assert(await prompt.locator('[lang="zh-Latn"]').textContent());
        written=true;
      }
      const selected = makeMistake&&!wrong ? (state.ix+1)%await opts(page).count() : state.ix;
      if (selected!==state.ix) wrong=true;
      await page.locator(`.opt[data-j="${selected}"]`).click();
      assert.equal(await page.locator(`.opt[data-j="${selected}"]`).getAttribute('aria-pressed'),'true');
    }
    await page.locator('#ck').click();
  }
  assert(iterations<100, 'Expected to reach the result');
  return { wrong,retried,written };
}

async function openRiddles(page) {
  await page.locator('.tab[data-k="games"]').click();
  await page.locator('.gcard[data-k="riddles"]').click();
  assert(await page.locator('.sheet [role="dialog"]').getAttribute('aria-labelledby'));
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.sheet').count(),0);
  assert.equal(await page.locator('.gcard[data-k="riddles"]').evaluate(el=>el===document.activeElement),true);
  await page.locator('.gcard[data-k="riddles"]').click();
  await page.locator('.sheet #ok').click();
}

async function runRiddles(page, misses=0) {
  for (let i=0;i<8;i++) {
    await page.locator(`.hp-riddle-progress progress[value="${i+1}"]`).waitFor();
    const answer = await page.evaluate(() => RIDDLES.find(r=>r.q===document.querySelector('.hp-riddle-title').textContent).a);
    const choice=page.locator(i<misses?`.opts .opt:not([data-o="${answer}"])`:`.opts [data-o="${answer}"]`).first();
    await choice.click();
    await page.locator('.feedback #nx').click();
  }
  await page.locator('.hp-outcome #again').waitFor();
}

async function browserFlow(browser,lang) {
  const context=await browser.newContext({ viewport:{width:lang==='ar'?320:375,height:667}, reducedMotion:'reduce', offline:true });
  const page=await context.newPage();
  page.setDefaultTimeout(7500);
  // Simulate an offline device with no Mandarin voices. The app must offer text.
  await context.addInitScript(() => { speechSynthesis.getVoices=()=>[]; });
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await begin(page,lang);
  const played=await runExercises(page,{makeMistake:true});
  assert(played.wrong && played.retried && played.written);
  await page.locator('.hp-outcome').waitFor();
  const earned=await currentData(page);
  assert.equal(earned.units['1-0'],1);
  assert.equal(earned.lessons,1);
  assert(earned.xp>0 && earned.coins>100);
  assert.equal(await page.locator('.hp-rewards dd').count(),3);
  assert(await page.locator('.hp-stars[role="img"]').getAttribute('aria-label'));
  assert(await page.locator('#dn').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1));
  assert.equal(await page.locator('.hp-outcome h1').evaluate(h=>h===document.activeElement),true);
  assert.equal(await page.locator('canvas[style*="pointer-events"]').count(),0);
  await page.close(); // Never press Next. New page, same offline local storage.
  const reopened=await context.newPage();
  reopened.setDefaultTimeout(7500);
  reopened.on('pageerror',e=>errors.push(e.message));
  await reopened.goto(url);
  const saved=await snapshot(reopened);
  assert.equal(saved.lessons,1);
  assert.equal(saved.units['1-0'],1);
  assert.equal(saved.coins,earned.coins);
  assert.equal(saved.xp,earned.xp);
  assert.match(await reopened.locator('.hp-next-lesson').innerText(),/2|٢/);
  await reopened.locator('#cont').click();
  await reopened.locator('.hp-study-step').waitFor();
  assert.equal(await reopened.evaluate(()=>route.arg.i),1);
  await reopened.evaluate(()=>document.documentElement.style.setProperty('--hp-font-scale','2'));
  assert(await reopened.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Lesson must reflow at 200% in ${lang}`);
  assert(await reopened.locator('#go').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1));
  await reopened.evaluate(()=>document.documentElement.style.removeProperty('--hp-font-scale'));
  await reopened.locator('#qx').click();
  await reopened.locator('.jnode[data-i="0"]').click();
  await runExercises(reopened);
  await reopened.locator('.hp-outcome').waitFor();
  const replayed=await snapshot(reopened);
  assert.equal(replayed.lessons,2);
  assert.equal(replayed.units['1-0'],1);
  assert(replayed.xp>earned.xp && replayed.coins>earned.coins);
  await reopened.locator('#hp-result-map').click();
  await openRiddles(reopened);
  await runRiddles(reopened,1);
  const firstScore=(await snapshot(reopened)).best.riddles;
  await reopened.locator('#again').click();
  await runRiddles(reopened,0);
  const improved=await snapshot(reopened);
  assert(improved.best.riddles>firstScore);
  assert(improved.coins>earned.coins);
  assert(await reopened.locator('.hp-record small').count());
  await reopened.locator('#bk').click();
  assert.equal(await reopened.locator('.hp-games').count(),1);
  assert.equal(await reopened.locator('#hp-watch-bonus').count(),0);
  await reopened.evaluate(()=>document.documentElement.style.setProperty('--hp-font-scale','2'));
  const dimensions=await reopened.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
  assert(dimensions[1]<=dimensions[0], `Width at 200% (${lang}): ${dimensions}`);
  assert.deepEqual(errors,[]);
  await context.close();
  console.log(`PASS: ${lang} guest first lesson, wrong-answer retry, text fallback, offline reopen, next lesson, intentional lesson replay, two riddle runs with a higher score, and 200% reflow.`);
}

async function nativeBridgeFlow(browser) {
  const context=await browser.newContext({ viewport:{width:402,height:874}, reducedMotion:'reduce',offline:true });
  await context.addInitScript(() => {
    window.__fixtureWrites=[];
    window.ReactNativeWebView={
      postMessage(raw) {
        const msg=JSON.parse(raw);
        if (msg.type==='save') {
          window.__fixtureWrites.push(msg);
          if (!msg.id) localStorage.setItem('fixture-bridge-store',JSON.stringify(msg.state));
        } else if (msg.id) setTimeout(()=>window.__fromNative({id:msg.id,ok:false,unavailable:true}),0);
      },
    };
    addEventListener('load',()=>window.__restoreHanziState(JSON.parse(localStorage.getItem('fixture-bridge-store')||'null')));
  });
  const page=await context.newPage();
  await begin(page,'en');
  await runExercises(page);
  await page.locator('.hp-saving').waitFor();
  assert.equal(await page.locator('.hp-outcome').count(),0);
  const writes=await page.evaluate(()=>window.__fixtureWrites);
  assert.equal(writes.filter(w=>w.state.lessons>0).length,1, 'One combined completion write');
  const critical=writes.at(-1);
  assert(critical.id && critical.state.units['1-0']===1 && critical.state.xp>0 && critical.state.coins>100);
  assert.equal(writes.slice(0,-1).every(w=>w.state.xp===0 && w.state.coins===100),true);
  await page.evaluate(id=>window.__fromNative({id,ok:false}),critical.id);
  await page.locator('#hp-retry-save').click();
  const retried=await page.evaluate(()=>window.__fixtureWrites.at(-1));
  assert.notEqual(retried.id,critical.id);
  assert.deepEqual(retried.state,critical.state);
  await page.evaluate(msg=>{
    localStorage.setItem('fixture-bridge-store',JSON.stringify(msg.state));
    window.__fromNative({id:msg.id,ok:true});
  },retried);
  await page.locator('.hp-outcome').waitFor();
  assert.equal((await currentData(page)).lessons,1);
  await page.locator('#dn').evaluate(el=>{el.click();el.click();});
  assert.equal((await currentData(page)).lessons,1);
  assert.equal((await currentData(page)).coins,critical.state.coins);
  await context.close();
  console.log('PASS: native bridge contract with delayed/failed write, identical retry, confirmed results, and double-tap without another payout (simulated native host).');
}

async function wideLayouts(browser) {
  for (const [width,lang] of [[768,'ar'],[1280,'en']]) {
    const page = await browser.newPage({viewport:{width,height:860},reducedMotion:'reduce',offline:true});
    await begin(page,lang);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.close();
  }
  console.log('PASS: Arabic tablet and English desktop onboarding and lesson layouts.');
}

(async () => {
  const executablePath=process.env.CHROMIUM_PATH;
  const browser=await chromium.launch({ executablePath, args:['--no-sandbox'] });
  try {
    const nativeOnly=process.argv.includes('--native-only'),layoutsOnly=process.argv.includes('--layouts-only');
    if(!nativeOnly&&!layoutsOnly){
      await browserFlow(browser,'en');
      await browserFlow(browser,'ar');
    }
    if(!layoutsOnly)await nativeBridgeFlow(browser);
    if(!nativeOnly)await wideLayouts(browser);
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error);process.exitCode=1; });
