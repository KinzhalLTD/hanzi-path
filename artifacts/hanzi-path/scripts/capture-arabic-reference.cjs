// Isolated visual fixtures: real renderer and read-only catalogue, never user storage.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('./browser-runtime.cjs');
const { prepare } = require('./prepare-hanzi.cjs');
const root = path.resolve(__dirname, '../../..');
const out = path.join(root, 'generated-artifacts/arabic-reference');
const sandbox = path.join(root, 'artifacts/mockup-sandbox/public/generated-artifacts/arabic-reference');
const baseline = process.argv.includes('--baseline');

async function capture() {
  fs.mkdirSync(out, { recursive: true });
  fs.mkdirSync(sandbox, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    // Bypass CSP only in this local visual fixture to load its Linux review font.
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', bypassCSP: true });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(prepare()).href);
    // Linux review Chromium lacks iOS's Chinese fallback fonts. This font is
    // fixture-only; production remains offline with its existing native fonts.
    await page.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap' });
    await page.addStyleTag({ content: 'body,button,[lang="zh-Hans"]{font-family:"Noto Sans SC",system-ui,sans-serif!important}' });
    const cases = baseline ? [['arhome', 'zh', 'dark', 390]] : [
      ['arhome', 'zh', 'dark', 390], ['arletters', 'zh', 'dark', 390],
      ['arhome', 'ar', 'dark', 320], ['arhome', 'en', 'light', 768],
      ['argrammar', 'zh', 'dark', 390], ['arletters', 'en', 'light', 320],
      ['arhome', 'en', 'dark', 1024], ['arletter', 'zh', 'dark', 390],
      ['arword', 'zh', 'dark', 390], ['arunit', 'en', 'dark', 390],
      ['arreview', 'ar', 'dark', 390],
      ['ardictionary', 'zh', 'dark', 390], ['arculture', 'zh', 'dark', 390],
      ['argames', 'zh', 'dark', 390], ['arme', 'zh', 'dark', 390],
      ['ardictionary', 'ar', 'dark', 320], ['arculture', 'en', 'light', 768],
      ['argames', 'ar', 'light', 320], ['arphonics', 'zh', 'dark', 390],
      ['ardialogues', 'zh', 'dark', 390], ['arspeaking', 'en', 'dark', 390],
      ['arcard', 'zh', 'dark', 390], ['arproverbs', 'zh', 'dark', 390],
      ['arrecipe', 'en', 'dark', 390], ['arcalendar', 'ar', 'light', 320],
    ];
    for (const [screen, lang, theme, width] of cases) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(({ screen, lang, theme }) => {
        S.lang = lang; S.course = 'ar'; S.theme = theme;
        const data = hpArData();
        const id = screen === 'arcard' ? 'zarqa' : screen === 'arletter' ? data.letters[0].id
          : screen === 'arword' ? data.words[0].id
          : screen === 'arunit' ? data.units[0].id : null;
        route = { name: screen, ...(id ? { arg: { id } } : {}) };
        applyTheme(); render();
      }, { screen, lang, theme });
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => scrollTo(0, 0));
      const label = `${baseline ? 'Current' : 'Updated'}-${screen}-${lang}-${theme}-${width}`;
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${label} horizontal overflow`);
      if (!baseline && screen === 'arhome') {
        if (theme === 'dark') {
          assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--hp-tile').trim()), '#24130f', 'Use the uploaded Arabic dark card palette');
        }
        assert.equal(await page.locator('.hp-ar-doors button').count(), 6, 'Six reference learning doors');
        assert(await page.locator('[data-ar-audio]').count(), 'Daily proverb uses actual audio binding');
        assert(await page.locator('.hp-ar-unit').count() > 28, 'Real unit-card path');
        assert(await page.locator('.hp-ar-doors button').first().evaluate(b => typeof b.onclick === 'function'), 'Keep navigation bindings');
        assert(await page.locator('.hp-ar-door-img').evaluateAll(imgs => imgs.every(i => i.complete && i.naturalWidth > 0)), 'Offline supplied icons must resolve');
      }
      if (!baseline) {
        assert.equal(await page.locator('[data-course-route]').count(), 5, 'Five reference tabs');
        assert.equal(await page.locator('[data-course-route][aria-current="page"]').count(), 1, 'Exactly one selected tab');
        assert.deepEqual(await page.locator('[data-course-route]').evaluateAll(bs=>bs.map(b=>b.dataset.courseRoute)),
          ['arhome','ardictionary','arculture','argames','arme']);
      }
      await page.screenshot({ path: path.join(out, label + '.jpg') });
      if (screen === 'arhome' && lang === 'zh') {
        const snapshot = await page.evaluate(() => {
          const html = document.documentElement;
          const styles = [...document.querySelectorAll('style')].map(s => s.outerHTML).join('');
          const font = [...document.querySelectorAll('link[href*="fonts.googleapis.com"]')].map(s => s.outerHTML).join('');
          return `<!doctype html><html lang="${html.lang}" dir="${html.dir}" data-course="ar" data-theme="${html.dataset.theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${font}${styles}</head><body>${document.querySelector('#app').outerHTML}</body></html>`;
        });
        fs.writeFileSync(path.join(sandbox, baseline ? 'Current.html' : 'Updated.html'), snapshot);
      }
      console.log('PASS visual fixture:', label);
    }
    if(!baseline){
      await page.evaluate(()=>{S.lang='en';go('arhome');});
      for(const name of ['ardictionary','arculture','argames','arme','arhome']){
        await page.locator(`[data-course-route="${name}"]`).click();
        assert.equal(await page.evaluate(()=>route.name),name,'Tab click reaches its actual screen');
        assert.equal(await page.locator(`[data-course-route="${name}"]`).getAttribute('aria-current'),'page');
      }
      await page.locator('[data-course-route="ardictionary"]').click();
      await page.locator('#hp-ar-dict-query').fill('marhaban');
      assert.equal(await page.locator('#hp-ar-dict-results [data-arx-route="arword"]').count(),1);
      await page.locator('#hp-ar-dict-results [data-arx-route="arword"]').click();
      assert.equal(await page.evaluate(()=>route.name),'arword');
      assert.equal(await page.locator('[data-course-route="ardictionary"]').getAttribute('aria-current'),'page');
      await page.locator('[data-ar-route="ardictionary"]').click();
      await page.locator('[data-course-route="arculture"]').click();
      await page.locator('[data-arx-route="arproverbs"]').click();
      assert.equal(await page.evaluate(()=>route.name),'arproverbs');
      assert.equal(await page.locator('[data-course-route="arculture"]').getAttribute('aria-current'),'page');
      await page.locator('[data-course-route="argames"]').click();
      await page.locator('[data-arx-route="argame"][data-arx-id="mancala"]').click();
      assert.equal(await page.locator('[data-pit]').count(),12);
      await page.locator('[data-pit="2"]').click();
      assert.equal(await page.evaluate(()=>route.name),'argame');
      await page.locator('#arx-game-back').click();
      assert.equal(await page.evaluate(()=>route.name),'argames');
      console.log('PASS actual tab clicks, dictionary search/detail/back, culture child selection and a playable Mancala turn.');
    }
    assert.deepEqual(errors, []);
    if (baseline) fs.writeFileSync(path.join(out, 'baseline-ready'), 'captured\n');
    // The source reference is kept separate from the application's real state.
    if (baseline && fs.existsSync(path.join(out, 'reference.html'))) {
      await page.goto(pathToFileURL(path.join(out, 'reference.html')).href);
      await page.evaluate(() => go('home'));
      await page.evaluate(() => document.fonts.ready);
      await page.locator('.phone').screenshot({ path: path.join(out, 'Uploaded-home.jpg') });
    }
    if (!baseline) {
      // Preserve the exact extracted baseline; only supply its missing Linux font.
      await page.goto(pathToFileURL(path.join(sandbox, 'Current.html')).href);
      await page.addStyleTag({ url: 'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap' });
      await page.addStyleTag({ content: 'body,button,[lang="zh-Hans"]{font-family:"Noto Sans SC",system-ui,sans-serif!important}' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path.join(out, 'Current-with-Chinese-font.jpg') });
      fs.writeFileSync(path.join(sandbox, 'Current.html'), await page.content());
    }
  } finally { await browser.close(); }
}
capture().catch(error => { console.error(error); process.exitCode = 1; });
