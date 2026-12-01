// Visual-only fixtures from the actual renderer, in isolated browser storage.
// No sign-in, purchases, earned rewards or user saves are simulated.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('./browser-runtime.cjs');
const {prepare}=require('./prepare-hanzi.cjs');
const baseline=process.argv.includes('--baseline');
const root=path.resolve(__dirname,'../../..');
const output=path.join(root,'generated-artifacts/chinese-layout');
const sandbox=path.join(root,'artifacts/mockup-sandbox/public/generated-artifacts/chinese-layout');
async function main(){
  fs.mkdirSync(output,{recursive:true});fs.mkdirSync(sandbox,{recursive:true});
  const browser=await chromium.launch({args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(pathToFileURL(prepare()).href);
    const cases=baseline?[['home','en','dark',390]]:[
      ['home','en','dark',390],['home','ar','light',390],
      ['me','ar','light',390],['dict','en','dark',768],
      ['level','zh','dark',1024],['home','en','dark',320],
      ['home','en','light',768],['home','en','dark',1024]
    ];
    for(const [screen,lang,theme,width]of cases){
      await page.setViewportSize({width,height:844});
      await page.evaluate(({screen,lang,theme})=>{
        S.lang=lang;S.course='zh';S.theme=theme;
        route={name:screen,...(screen==='level'?{arg:1}:{})};
        applyTheme();render();
      },{screen,lang,theme});
      await page.evaluate(()=>document.fonts.ready);
      await page.evaluate(()=>scrollTo(0,0));
      const label=`${baseline?'Current':'Updated'}-${screen}-${lang}-${theme}-${width}`;
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' must not overflow');
      if(!baseline&&screen==='home'){
        for(const id of ['hp-account','hp-pro','cont']){
          assert.equal(await page.locator('#'+id).count(),1,'Preserve unique '+id);
          assert(await page.locator('#'+id).evaluate(el=>typeof el.onclick==='function'),'Preserve '+id+' action');
        }
        const account=await page.locator('#hp-account').boundingBox();
        assert(account.y+account.height<=844,'Account entry remains in first viewport');
      }
      await page.screenshot({path:path.join(output,label+'.jpg')});
      if(width===390&&screen==='home'&&lang==='en'){
        const snapshot=await page.evaluate(()=>{
          // No engine code or stored identity enters the isolated canvas fixture.
          const styles=[...document.querySelectorAll('style')].map(s=>s.outerHTML).join('');
          const html=document.documentElement;
          return `<!doctype html><html lang="${html.lang}" dir="${html.dir}" data-course="zh" data-theme="${html.dataset.theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${styles}</head><body>${document.querySelector('#app').outerHTML}</body></html>`;
        });
        fs.writeFileSync(path.join(sandbox,baseline?'Current.html':'Updated.html'),snapshot);
      }
      if(!baseline&&width===320){
        await page.evaluate(()=>document.documentElement.style.setProperty('--hp-font-scale','2'));
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'200% type must not overflow');
        await page.evaluate(()=>document.documentElement.style.removeProperty('--hp-font-scale'));
      }
      console.log('PASS actual-renderer visual fixture:',label);
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
