// Exploratory runtime crawl of the packaged lesson file. Randomly presses
// visible controls in each interface language (with a fake native bridge) and
// reports any page exception, console error or unhandled rejection.
// Usage: node scripts/explore-runtime.cjs [steps-per-run] [runs-per-language]
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('./browser-runtime.cjs');

const file = path.join(__dirname, '..', 'public', 'hanzi-path.html');
const steps = Number(process.argv[2] || 250);
const runs = Number(process.argv[3] || 2);

(async () => {
  let browser = await chromium.launch();
  let browserGone = false;
  const watch = () => browser.on('disconnected', () => { browserGone = true; });
  watch();
  const problems = new Map();
  const note = (kind, text, where) => {
    const key = `${kind}: ${String(text).split('\n').slice(0, 3).join(' | ')}`;
    if (!problems.has(key)) problems.set(key, where);
  };
  for (const lang of ['en', 'ar', 'zh']) {
    for (let run = 0; run < runs; run++) {
      if (browserGone) { browser = await chromium.launch(); browserGone = false; watch(); }
      const page = await browser.newPage({ viewport: { width: 402, height: 874 } });
      page.on('pageerror', e => note('pageerror', e.stack || e.message, `${lang}#${run}`));
      page.on('console', m => { if (m.type() === 'error') note('console', m.text(), `${lang}#${run}`); });
      page.on('dialog', d => d.dismiss().catch(() => {}));
      let lastAction = 'start', closed = false;
      page.on('crash', () => note('renderer-crash', 'page crashed after ' + lastAction, `${lang}#${run}`));
      page.on('close', () => { closed = true; });
      page.on('framenavigated', f => { if (f === page.mainFrame() && !f.url().endsWith('hanzi-path.html')) note('navigation', f.url() + ' after ' + lastAction, lang); });
      await page.addInitScript(() => {
        // Headless Chromium has no audio device; keep speech inert so the crawl
        // tests app logic rather than the test machine's speech service.
        if (window.speechSynthesis) { try { window.speechSynthesis.speak = u => { setTimeout(() => { u.onstart && u.onstart(); u.onend && u.onend(); }, 10); }; } catch {} }
        window.addEventListener('unhandledrejection', e => console.error('unhandledrejection', e.reason && (e.reason.stack || e.reason)));
        // Fake native bridge: answer every request with a generic failure, as an
        // offline device without integrations would.
        window.ReactNativeWebView = { postMessage(raw) {
          let m; try { m = JSON.parse(raw); } catch { console.error('bridge: non-JSON message'); return; }
          if (m && typeof m.id === 'string') setTimeout(() => window.__fromNative && window.__fromNative({ id: m.id, ok: false, error: 'integration-unavailable' }), 20);
        } };
      });
      await page.goto(pathToFileURL(file).href, { waitUntil: 'load' });
      await page.evaluate(() => window.__restoreHanziState && window.__restoreHanziState(null)).catch(e => note('restore', e.message, lang));
      await page.locator(`.lang [data-l="${lang}"]`).click({ timeout: 5000 }).catch(() => {});
      let seed = 7 + run * 101 + lang.charCodeAt(0);
      const rnd = n => { seed = (seed * 9301 + 49297) % 233280; return Math.floor(seed / 233280 * n); };
      for (let i = 0; i < steps; i++) {
        const targets = page.locator('button:visible:not([disabled]), [role="button"]:visible, .opt:visible:not([disabled]), a[href^="#"]:visible');
        const count = await targets.count().catch(() => 0);
        if (!count) { await page.waitForTimeout(100).catch(() => {}); continue; }
        // Bias toward going deeper rather than always hitting "back".
        if (closed || browserGone) { note('browser-exit', 'browser exited after ' + lastAction, `${lang}#${run}`); break; }
        const target = targets.nth(rnd(count));
        lastAction = await target.evaluate(el => (el.id ? '#' + el.id + ' ' : '') + (el.className || el.tagName) + ' "' + (el.textContent || '').trim().slice(0, 40) + '"').catch(() => '?');
        if (process.env.TRACE) console.log(lang, i, lastAction);
        await target.click({ timeout: 1500 }).catch(() => {});
        if (closed) { note('page-closed', 'page closed after ' + lastAction, `${lang}#${run}`); break; }
        if (i % 40 === 39) await page.evaluate(() => { const b = document.querySelector('[data-hp-action="home"]'); b && b.click(); }).catch(() => {});
        await page.waitForTimeout(30).catch(() => {});
      }
      if (!closed && !browserGone) await page.close().catch(() => {});
    }
  }
  await browser.close().catch(() => {});
  if (!problems.size) { console.log(`PASS: explored ${steps}x${runs} steps in en/ar/zh with no runtime errors.`); return; }
  for (const [k, where] of problems) console.log(`[${where}] ${k}`);
  process.exitCode = 1;
})();
