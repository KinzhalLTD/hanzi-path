const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('./browser-runtime.cjs');
const { prepare } = require('./prepare-hanzi.cjs');

(async () => {
  const browser = await chromium.launch();
  const out = path.resolve(__dirname, '../../../generated-artifacts/localization');
  fs.mkdirSync(out, { recursive: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(pathToFileURL(prepare()).href);
    // 中文 onboarding starts Arabic study. This test covers Chinese study with
    // Chinese menus, so keep course and interface language independent.
    await page.locator('[data-l="en"]').click();
    assert.equal(await page.evaluate(() => hpChooseCourse({lang:'zh',course:'zh'})),true);
    assert.equal(await page.evaluate(() => S.lang), 'zh');
    assert.equal(await page.evaluate(() => t('plAsk')), '你以前学过中文吗？');
    await page.locator('#onew').click();
    await page.locator('[data-hp-action="home"]').click();
    if (await page.locator('#guest').count()) await page.locator('#guest').click();
    await page.evaluate(() => {
      S.xp = 125; S.coins = 83;
      save(); go('me');
    });
    const keys = await page.evaluate(() => Object.keys(T.en));
    for (const key of keys) {
      const entry = await page.evaluate(key => ({ en: T.en[key], zh: T.zh[key] }), key);
      assert.notEqual(entry.zh, undefined, `Missing Chinese key ${key}`);
      assert.equal(Array.isArray(entry.zh), Array.isArray(entry.en), `Shape changed: ${key}`);
      const placeholders = value => JSON.stringify(value).match(/\{[a-z]+\}/gi)?.sort() || [];
      assert.deepEqual(placeholders(entry.zh), placeholders(entry.en), `Placeholders changed: ${key}`);
    }
    for (const lang of ['en', 'ar', 'zh']) {
      await page.locator(`#lg [data-v="${lang}"]`).click();
      assert.equal(await page.evaluate(() => S.lang), lang);
      assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr');
      assert.equal(await page.locator(`#lg [data-v="${lang}"]`).getAttribute('aria-pressed'), 'true');
      assert.equal(await page.evaluate(() => S.xp), 125);
      assert.equal(await page.evaluate(() => S.coins), 83);
    }
    await page.reload();
    assert.equal(await page.evaluate(() => S.lang), 'zh', 'Chinese preference must survive restart');
    assert.equal(await page.evaluate(() => S.xp), 125);
    const routes = ['home', 'me', 'dict', 'games', 'review', 'grammar', 'culture', 'help'];
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 844 });
      for (const name of routes) {
        await page.evaluate(name => go(name), name);
        assert.equal(await page.evaluate(() => route.name), name);
        assert.equal(await page.locator('html').getAttribute('lang'), 'zh-Hans');
        assert(await page.locator('html').evaluate(el => el.scrollWidth <= innerWidth + 1), `Overflow: ${name}/${width}`);
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => go('help'));
    await page.locator('#hp-zh-help-search').fill('订阅');
    assert(await page.locator('#hp-zh-help-items details').count() > 0);
    await page.locator('#hp-zh-help-settings').click();
    assert.equal(await page.evaluate(() => route.name), 'me');
    await page.setViewportSize({ width: 320, height: 844 });
    await page.evaluate(() => document.documentElement.style.setProperty('--hp-font-scale', '2'));
    assert(await page.locator('html').evaluate(el => el.scrollWidth <= innerWidth + 1));
    await page.evaluate(() => document.documentElement.style.removeProperty('--hp-font-scale'));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => go('me'));
    await page.screenshot({ path: path.join(out, 'chinese-profile.png'), fullPage: true });
    await page.evaluate(() => {
      hpReceiveIntegrations({ ...hpNativeStatus, billing: { status: 'ready', active: false, plans: {
        monthly: { status: 'ready', amount: 37.99, currency: 'SAR', price: 'SAR 37.99' },
        yearly: { status: 'ready', amount: 379.99, currency: 'SAR', price: 'SAR 379.99' },
      }}});
      hpOpenProInfo(document.activeElement);
    });
    await page.locator('[data-pro-plan="yearly"]').click();
    assert((await page.locator('#hp-renewal-note').textContent()).includes('全年费用一次性收取'));
    assert.equal(await page.locator('#hp-yearly-saving').textContent(), '比按月订阅节省 16%');
    await page.screenshot({ path: path.join(out, 'chinese-pro-fixture.png') });
    await page.locator('#hp-pro-close').click();
    await page.evaluate(() => hpShowLegal('terms'));
    assert((await page.locator('.hanzi-legal').textContent()).includes('379.99'));
    assert((await page.locator('.hanzi-legal').textContent()).includes('337.05'), 'Arabic terms stay separate');
    assert.equal(await page.locator('.hp-lc-reader-title').textContent(), '使用条款');
    assert.deepEqual(errors, []);
    console.log(`PASS: ${keys.length} Chinese UI keys and placeholders; onboarding, EN/AR/ZH settings, progress preservation, restart, eight routes at three widths, 200% text, help search, annual disclosures and Chinese terms. Prices used UI fixtures, not Apple receipts.`);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
