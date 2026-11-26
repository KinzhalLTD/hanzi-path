// Check first-viewport discoverability, not merely that a button exists in DOM.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { prepare } = require('./prepare-hanzi.cjs');
const target = process.argv[2] || pathToFileURL(prepare()).href;
const screenshots = process.argv[3];

async function visibleWithoutScrolling(app) {
  const bounds = await app.locator('#hp-account').evaluate(el=>{
    const r = el.getBoundingClientRect();
    return { top:r.top,bottom:r.bottom,height:innerHeight };
  });
  assert(bounds.top>=0 && bounds.bottom<=bounds.height,
    `Account must be visible without scrolling: ${JSON.stringify(bounds)}`);
}

(async()=>{
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args:['--no-sandbox'],
  });
  try {
    for (const lang of ['en','ar']) {
      const context = await browser.newContext({
        viewport:{width:lang==='ar'?320:390,height:667},reducedMotion:'reduce',
      });
      const page=await context.newPage();
      page.setDefaultTimeout(10000);
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(target);
      const app = target.startsWith('file:') ? page : page.frameLocator('iframe');
      await app.locator(`[data-l="${lang}"]`).click();
      await app.locator('#onew').click();
      await app.locator('#qx').click();
      await app.locator('.tab[data-k="home"]').click();
      await visibleWithoutScrolling(app);
      await app.locator('.tab[data-k="me"]').click();
      await visibleWithoutScrolling(app);
      if (screenshots) {
        fs.mkdirSync(screenshots,{recursive:true});
        await page.screenshot({path:path.join(screenshots,`account-${lang}.png`)});
      }
      await app.locator('#hp-account').click();
      assert(await app.locator('[role="dialog"] #hp-account-title').isVisible());
      await page.keyboard.press('Escape');
      assert.equal(await app.locator('.sheet').count(),0);
      assert(await app.locator('#hp-account').evaluate(el=>el===document.activeElement));
      await app.locator('#hp-account').evaluate(el=>{
        el.ownerDocument.documentElement.style.setProperty('--hp-font-scale','2');
      });
      await visibleWithoutScrolling(app);
      assert(await app.locator('html').evaluate(el=>el.scrollWidth<=innerWidth));
      assert.deepEqual(errors,[]);
      console.log(`PASS: ${lang} Home and Me show Account in the first viewport; preview explanation, focus, and 200% reflow work.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
