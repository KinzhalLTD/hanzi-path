// Voice-intent fixtures, not a recording or real-device audio quality test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('./browser-runtime.cjs');
const { prepare } = require('./prepare-hanzi.cjs');

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const out = path.resolve(__dirname, '../../../generated-artifacts/culture-reading');
  fs.mkdirSync(out, { recursive: true });
  try {
    for (const lang of ['en', 'ar']) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      const page = await context.newPage(), errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(pathToFileURL(prepare()).href);
      const groups = await page.evaluate(lang => {
        __restoreHanziState({ ...hpFreshState(), lang });
        S = { ...hpFreshState(), lang, sound: true };
        window.__spoken = [];
        window.__stops = 0;
        // Exercise the browser player's call contract without generating sound.
        webVoice = () => ({ lang: 'zh-CN', name: 'Fixture Mandarin' });
        say = (text, options) => {
          window.__spoken.push({ text, options });
          return new Promise(resolve => { window.__finishVoice = resolve; });
        };
        const stop = stopVoice;
        stopVoice = () => { window.__stops++; stop(); };
        return CULTURE.map(group => group.cards.length);
      }, lang);
      for (let i = 0; i < groups.length; i++) {
        for (let j = 0; j < groups[i]; j++) {
          await page.evaluate(({ i, j }) => go('reader', { i, start: j }), { i, j });
          const expected = await page.evaluate(({ i, j }) => {
            const card = CULTURE[i].cards[j];
            return { ...hpCultureReadings[card.zh], title: card.zh, translated: tx(card, 'b') };
          }, { i, j });
          assert(expected.zh, `Missing runtime reading for ${i}/${j}: ${expected.title}`);
          assert.equal(await page.locator('.hp-culture-chinese').count(), 1,
            `${lang}/${i}/${j}/${expected.title}: ${(await page.locator('#app').innerText()).slice(0, 150)}; errors: ${errors.join('; ')}`);
          assert.equal(await page.locator('.hp-culture-chinese').textContent(), expected.zh);
          assert.equal(await page.locator('.hp-culture-pinyin').textContent(), expected.py);
          assert((await page.locator('.paper').textContent()).includes(expected.translated));
          assert.equal(await page.locator('.hp-culture-chinese').evaluate(el => getComputedStyle(el).direction), 'ltr');
          await page.locator('#cnar').click();
          const spoken = await page.evaluate(() => window.__spoken.at(-1));
          assert.equal(spoken.options.lang, 'zh-CN');
          assert.equal(spoken.text, expected.zh);
          assert.equal(await page.locator('#cnar').getAttribute('aria-pressed'), 'true');
          await page.locator('#cnar').click();
          assert.equal(await page.locator('#cnar').getAttribute('aria-pressed'), 'false');
          await page.evaluate(() => window.__finishVoice());
        }
      }
      // Previous/next/exit/quiz must not leave the previous card speaking.
      await page.evaluate(() => go('reader', { i: 0, start: 0 }));
      await page.locator('#cnar').click();
      await page.evaluate(() => { window.__oldFinishVoice = window.__finishVoice; });
      const stops = await page.evaluate(() => window.__stops);
      await page.locator('#nx').click();
      assert((await page.evaluate(() => window.__stops)) > stops);
      assert.equal(await page.locator('.hp-culture-chinese').textContent(),
        await page.evaluate(() => hpCultureReadings[CULTURE[0].cards[1].zh].zh));
      await page.locator('#cnar').click();
      await page.evaluate(() => window.__oldFinishVoice());
      assert.equal(await page.locator('#cnar').getAttribute('aria-pressed'), 'true',
        'A late completion from the previous card must not stop the new player');
      await page.locator('#cnar').click();
      await page.evaluate(() => window.__finishVoice());
      await page.locator('#pv').click();
      await page.locator('#sp').click();
      assert.equal(await page.evaluate(() => window.__spoken.at(-1).text), '夏商',
        'The title speaker must still pronounce the Chinese title');
      await page.evaluate(() => window.__finishVoice());
      await page.locator('#cnar').click();
      await page.locator('#qx').click();
      assert.equal(await page.evaluate(() => hpCultureVoiceButton), null);
      await page.evaluate(() => window.__finishVoice());
      await page.evaluate(() => go('reader', { i: 0, start: CULTURE[0].cards.length - 1 }));
      await page.locator('#cnar').click();
      await page.locator('#nx').click();
      assert(await page.locator('.opt').count() > 1);
      assert.equal(await page.evaluate(() => hpCultureVoiceButton), null);
      await page.evaluate(() => window.__finishVoice());
      for (const width of [320, 390, 768]) {
        await page.setViewportSize({ width, height: 844 });
        for (const scale of ['1', '2']) {
          await page.evaluate(scale => {
            document.documentElement.style.setProperty('--hp-font-scale', scale);
            go('reader', { i: 0, start: 0 });
          }, scale);
          assert(await page.locator('html').evaluate(el => el.scrollWidth <= innerWidth + 1),
            `${lang}/${width}/${scale} reader overflow`);
        }
      }
      await page.evaluate(() => document.documentElement.style.removeProperty('--hp-font-scale'));
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: path.join(out, `reader-${lang}.png`), fullPage: true });
      assert.deepEqual(errors, []);
      console.log(`PASS: ${lang} all ${groups.reduce((a, b) => a + b, 0)} culture cards show Chinese + pinyin, request Mandarin, toggle/stop correctly and reflow at 320/390/768px and 200% text.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
