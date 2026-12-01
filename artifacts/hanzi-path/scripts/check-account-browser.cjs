// Check first-viewport discoverability, not merely that a button exists in DOM.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || './browser-runtime.cjs');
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

async function pairedCards(app) {
  const boxes=await app.locator('.hp-quick-cards > section').evaluateAll(cards=>cards.map(el=>{
    const r=el.getBoundingClientRect();
    return {top:r.top,left:r.left,right:r.right,width:r.width};
  }));
  assert.equal(boxes.length,2);
  assert(Math.abs(boxes[0].top-boxes[1].top)<2,'Account and Pro must share a row');
  assert(boxes[0].right<=boxes[1].left || boxes[1].right<=boxes[0].left,'Cards must not overlap');
  assert(await app.locator('html').evaluate(el=>el.scrollWidth<=innerWidth));
}

(async()=>{
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args:['--no-sandbox'],
  });
  try {
    for (const lang of ['en','ar']) for (const width of [320,390,768,1280]) {
      const context = await browser.newContext({
        viewport:{width,height:667},reducedMotion:'reduce',
      });
      const page=await context.newPage();
      page.setDefaultTimeout(10000);
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(target);
      const app = target.startsWith('file:') ? page : page.frameLocator('iframe');
      await app.locator(`[data-l="${lang}"]`).click();
      await app.locator('#onew').click();
      await app.locator('[data-hp-action="home"]').click();
      await app.locator('#qx').click();
      await app.locator('.tab[data-k="home"]').click();
      await visibleWithoutScrolling(app);
      await pairedCards(app);
      if (screenshots && width===390) {
        fs.mkdirSync(screenshots,{recursive:true});
        await page.screenshot({path:path.join(screenshots,`home-cards-${lang}.png`)});
      }
      await app.locator('#hp-pro').click();
      assert(await app.locator('[role="dialog"] #hp-pro-title').isVisible());
      assert(await app.locator('#hp-pro-title').evaluate(el=>el.parentElement.textContent.includes(
        document.documentElement.lang==='ar'?'مسار هانزي':'The Hanzi Path')));
      assert(await app.locator('#hp-pro-availability').evaluate(el=>el.textContent.includes(
        document.documentElement.lang==='ar'?'تطبيق iOS الموقّع':'signed iOS app')));
      // Browser preview shows labelled preview prices (see check-preview-prices.cjs); purchase stays disabled.
      assert.deepEqual(await app.locator('.hp-pro-amount').evaluateAll(els=>els.map(el=>el.dataset.priceState)),['preview','preview']);
      assert(await app.locator('#hp-buy-monthly').isDisabled());
      assert.equal(await app.locator('.hp-pro-comparison tbody tr').count(),5);
      assert.equal(await app.locator('.hp-pro-comparison thead th').count(),3);
      assert.equal(await app.locator('.hp-pro-mascot svg').count(),1);
      await app.locator('#hp-pro-title').evaluate(el=>{
        el.ownerDocument.documentElement.style.setProperty('--hp-font-scale','2');
      });
      assert(await app.locator('.hp-pro-sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Pro sheet must reflow at 200%');
      await app.locator('#hp-pro-title').evaluate(el=>{
        el.ownerDocument.documentElement.style.setProperty('--hp-font-scale','1');
      });
      if(screenshots && width===390){
        await page.setViewportSize({width,height:844});
        await page.screenshot({path:path.join(screenshots,`pro-story-${lang}.png`)});
        await page.setViewportSize({width,height:667});
      }
      await app.locator('#hp-pro-dismiss').focus();
      await page.keyboard.press('Shift+Tab');
      assert(await app.locator('#hp-pro-close').evaluate(el=>el===document.activeElement));
      await page.keyboard.press('Tab');
      assert(await app.locator('#hp-pro-dismiss').evaluate(el=>el===document.activeElement));
      await page.keyboard.press('Escape');
      assert(await app.locator('#hp-pro').evaluate(el=>el===document.activeElement));
      await app.locator('.tab[data-k="me"]').click();
      await visibleWithoutScrolling(app);
      await pairedCards(app);
      if (screenshots && width===390) {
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
      await pairedCards(app);
      assert(await app.locator('html').evaluate(el=>el.scrollWidth<=innerWidth));
      assert.deepEqual(errors,[]);
      console.log(`PASS: ${lang} ${width}px Home/Me paired cards; account/Pro dialogs, focus and 200% reflow work.`);
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
