// Presentation regression only. No real authentication, billing or OS calls.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('./browser-runtime.cjs');
const { prepare } = require('./prepare-hanzi.cjs');
const baseline = process.argv.includes('--baseline');
const output = path.resolve(__dirname, '../../../generated-artifacts/compact-ui');
const routes = ['home', 'dict', 'culture', 'games', 'me', 'grammar', 'sectors',
  'writehub', 'festivals', 'saved', 'certs', 'stats', 'help'];

async function geometry(page) {
  return page.evaluate(() => {
    const root = document.querySelector('#app');
    const measurements = {};
    for (const selector of ['.hp-dashboard .hero.ph', '.hp-account-card',
      '.hp-profile-tools', '.gcard', '.hp-native-grid']) {
      const item = document.querySelector(selector);
      if (item) measurements[selector] = Math.round(item.getBoundingClientRect().height);
    }
    return { contentHeight: root.scrollHeight, width: innerWidth,
      scrollWidth: document.documentElement.scrollWidth, measurements };
  });
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const results = {};
  try {
    for (const lang of ['en', 'ar']) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(pathToFileURL(prepare()).href);
      await page.evaluate(lang => window.__restoreHanziState({ ...hpFreshState(), lang }), lang);
      if (baseline) {
        const compactCss = fs.readFileSync(path.join(__dirname, 'compact-ui.css'), 'utf8');
        await page.evaluate(css => {
          for (const style of document.querySelectorAll('style')) {
            if (style.textContent.includes(css)) style.textContent = style.textContent.replace(css, '');
          }
        }, compactCss);
      }
      for (const width of baseline ? [390] : [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: width === 768 ? 1024 : 844 });
        await page.evaluate(() => { S.lang = null; go('onboard'); });
        if (!baseline) {
          assert(await page.locator('html').evaluate(el => el.scrollWidth <= innerWidth + 1),
            `${lang}/${width}/onboarding overflow`);
          if (width === 390) {
            const hero = await page.locator('.hp-onboarding .hero').boundingBox();
            assert(hero.height <= 225, 'Legacy inline sizing must not override compact onboarding');
            for (const button of await page.locator('.hp-onboarding .lang button').all()) {
              const box = await button.boundingBox();
              assert(box.height >= 44 && box.height <= 78, 'Language choice must be compact and touch-safe');
            }
          }
        }
        for (const route of routes) {
          await page.evaluate(({ lang, route }) => {
            // Native hydration is intentionally one-shot; layout fixtures must
            // replace their own test state rather than reusing that entry point.
            S = { ...hpFreshState(), lang };
            go(route);
          }, { lang, route });
          const key = `${lang}/${width}/${route}`;
          const data = await geometry(page);
          results[key] = data;
          assert.deepEqual(await page.evaluate(() => ({ name: route.name, lang: S.lang })),
            { name: route, lang }, `${key} did not render its intended destination`);
          assert((await page.locator('#app').innerText()).trim().length > 0, `${key} is empty`);
          if (!baseline) {
            assert(data.scrollWidth <= width + 1, `${key} horizontal overflow: ${data.scrollWidth}`);
            // Small game tiles/inline text links retain their own interaction model;
            // shared buttons, navigation and answer choices must stay finger-sized.
            const tiny = await page.locator('#app .btn, #app .tab, #app .opt').evaluateAll(items =>
              items.filter(item => {
                const r = item.getBoundingClientRect();
                return r.width > 0 && r.height > 0 && (r.height < 43 || r.width < 43);
              }).map(item => ({ id: item.id, classes: item.className, text: item.textContent.slice(0, 35) })));
            assert.deepEqual(tiny, [], `${key} undersized shared controls`);
          }
          if (width === 390 && ['home', 'me', 'games', 'dict'].includes(route)) {
            await page.screenshot({ path: path.join(output,
              `${baseline ? 'before' : 'after'}-${lang}-${route}.png`), fullPage: true });
          }
        }
        if (!baseline) {
          for (const route of ['home', 'me', 'games', 'dict']) {
            await page.evaluate(({ lang, route }) => {
              S = { ...hpFreshState(), lang };
              document.documentElement.style.setProperty('--hp-font-scale', '2');
              go(route);
            }, { lang, route });
            const data = await geometry(page);
            assert(data.scrollWidth <= width + 1, `${lang}/${width}/${route} 200% text overflow: ${data.scrollWidth}`);
            await page.evaluate(() => document.documentElement.style.removeProperty('--hp-font-scale'));
          }
        }
      }
      assert.deepEqual(errors, [], `${lang} runtime errors`);
      await context.close();
      console.log(`${baseline ? 'CAPTURE' : 'PASS'}: ${lang} compact layout${baseline ? '' : ' across 13 destinations, four widths, touch sizing and 200% text'}.`);
    }
    fs.writeFileSync(path.join(output, baseline ? 'before.json' : 'after.json'), JSON.stringify(results, null, 2));
    if (!baseline && fs.existsSync(path.join(output, 'before.json'))) {
      const previous = JSON.parse(fs.readFileSync(path.join(output, 'before.json'), 'utf8'));
      for (const lang of ['en', 'ar']) {
        const key = `${lang}/390/home`;
        console.log(`${lang} Home content: ${previous[key].contentHeight}px → ${results[key].contentHeight}px`);
      }
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
