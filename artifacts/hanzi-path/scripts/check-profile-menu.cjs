// Layout-only regression: use fresh browser storage, never native auth or purchases.
// Snapshot the real rendered nodes/styles for an isolated, faithful canvas preview.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || './browser-runtime.cjs');
const { prepare } = require('./prepare-hanzi.cjs');
const baseline = process.argv.includes('--baseline');
const snapshots = path.resolve(__dirname, '../../mockup-sandbox/public/generated-artifacts/profile-menu');
const results = path.resolve(__dirname, '../../../generated-artifacts/profile-menu');
fs.mkdirSync(snapshots, { recursive: true });
fs.mkdirSync(results, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ['--no-sandbox'],
  });
  const report = [];
  try {
    const target = pathToFileURL(prepare()).href;
    for (const lang of ['ar', 'en']) for (const width of baseline ? [390] : [320, 390, 768, 1280]) {
      const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(target);
      await page.locator(`[data-l="${lang}"]`).click();
      await page.locator('#onew').click();
      await page.locator('[data-hp-action="home"]').click();
      await page.locator('#qx').click();
      await page.locator('.tab[data-k="me"]').click();
      await page.evaluate(() => document.fonts.ready);
      const ids = ['revb', 'shopb', 'hp-progress', 'pv', 'hp-terms', 'hp-support', 'rz'];
      for (const id of ids) {
        assert.equal(await page.locator(`#${id}`).count(), 1, `${id} must remain unique`);
        assert(await page.locator(`#${id}`).evaluate(el => typeof el.onclick === 'function'),
          `${id} must retain its original handler`);
      }
      if (!baseline) {
        assert.equal(await page.locator('.hp-menu-shortcuts > button').count(), 3);
        assert.equal(await page.locator('.hp-menu-resources > button').count(), 3);
        assert.equal(await page.locator('#rz .hp-icon-trash').count(), 1);
        for (const id of ids) {
          assert(await page.locator(`#${id}`).evaluate(el => el.getBoundingClientRect().height >= 44),
            `${id} must keep a 44px touch target`);
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.locator('#hp-progress').click();
        assert(await page.locator('.sheet h2').isVisible(), 'Progress action still opens its sheet');
        await page.evaluate(() => closeSheet());
        const savedBefore = await page.evaluate(() => localStorage.getItem('hanzipath.offline.v1'));
        await page.locator('#rz').click();
        assert(await page.locator('#hp-confirm').isVisible(), 'Deletion still requires confirmation');
        await page.locator('#hp-cancel').click();
        assert.equal(await page.evaluate(() => localStorage.getItem('hanzipath.offline.v1')), savedBefore);
        if (width === 320) {
          await page.evaluate(() => document.documentElement.style.setProperty('--hp-font-scale', '2'));
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
            '200% text must not overflow');
          await page.evaluate(() => document.documentElement.style.setProperty('--hp-font-scale', '1'));
        }
        await page.evaluate(() => document.documentElement.dataset.theme = 'light');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.evaluate(() => document.documentElement.dataset.theme = 'dark');
      }
      if (width === 390) {
        const snapshot = await page.evaluate(({ baseline, ids }) => {
          let node = document.querySelector('.hp-profile-tools');
          if (baseline) {
            const original = document.querySelector('#rz').closest('.card');
            node = original.cloneNode(false);
            ids.forEach(id => node.append(document.getElementById(id).cloneNode(true)));
            const measure = document.createElement('div');
            measure.style.cssText = `position:fixed;visibility:hidden;width:${original.getBoundingClientRect().width}px`;
            measure.append(node);
            document.body.append(measure);
          }
          const credit = [...document.querySelectorAll('.screen > .fine')].pop()?.outerHTML || '';
          const styles = [...document.querySelectorAll('style')].map(s => s.outerHTML).join('\n');
          const lang = document.documentElement.lang;
          const height = node.getBoundingClientRect().height;
          if (baseline) node.parentElement.remove();
          return { height,
            html: `<!doctype html><html lang="${lang}" dir="${document.documentElement.dir}" data-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${styles}</head><body><main id="app"><div class="screen" style="min-height:0;padding-block:18px">${node.outerHTML}${credit}</div></main></body></html>` };
        }, { baseline, ids });
        const name = baseline ? 'Current' : 'Compact';
        fs.writeFileSync(path.join(snapshots, `${name}-${lang}.html`), snapshot.html);
        if (!baseline) {
          await page.locator('.hp-profile-tools').scrollIntoViewIfNeeded();
          await page.locator('.hp-profile-tools').screenshot({ path: path.join(results, `compact-menu-${lang}.png`) });
        }
        report.push({ lang, width, menuHeight: snapshot.height });
      }
      assert.deepEqual(errors, []);
      console.log(`PASS: ${lang} ${width}px ${baseline ? 'original extracted' : 'compact menu, handlers, touch targets, deletion cancel and light/dark reflow'}`);
      await context.close();
    }
    fs.writeFileSync(path.join(results, baseline ? 'baseline.json' : 'verification.json'), JSON.stringify(report, null, 2));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
