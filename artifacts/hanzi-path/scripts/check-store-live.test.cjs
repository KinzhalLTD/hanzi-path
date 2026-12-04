const { test } = require('node:test');
const assert = require('node:assert/strict');
const { checkPublicLinks, checkSupportMail, lookupAppStore, getHttps } = require('./check-store-live.cjs');
const { urls, legalPage, sitePage } = require('./legal.cjs');

const html = body => new Response(body,{headers:{'content-type':'text/html; charset=utf-8'}});

test('recognizes exact trilingual legal pages and the public support and apps URLs', async () => {
  const result=await checkPublicLinks(async url=>{
    if ([urls.support,urls.apps].includes(url.href)) return html('<html><body>'+ 'Publisher contact and apps. '.repeat(8)+'</body></html>');
    if (url.href===urls.website) return html(sitePage());
    const document=['privacy','terms'].find(type=>url.href===urls[type]);
    return html(document?legalPage(document):'Unexpected page');
  });
  assert.deepEqual(result.map(item=>item.type),['apps','website','privacy','terms','support']);
  assert(result.every(({ok})=>ok),JSON.stringify(result));
});

test('rejects a 404 and a 200 login or incorrect page', async () => {
  const result=await checkPublicLinks(async url=>{
    if (url.href===urls.privacy) return new Response('not deployed',{status:404});
    if (url.href===urls.support) return new Response(null,{status:302,headers:{location:'https://www.whatsapp.com/'}});
    return html('<html>Please sign in</html>');
  });
  assert(result.every(({ok})=>!ok));
  assert.match(result.find(item=>item.type==='website').detail,/content differs.*missing a language/);
  assert.match(result.find(item=>item.type==='privacy').detail,/404/);
  assert.match(result.find(item=>item.type==='terms').detail,/content differs/);
});

test('does not follow HTTP downgrade redirects', async () => {
  await assert.rejects(()=>getHttps(urls.privacy,async()=>new Response(null,{status:302,headers:{location:'http://example.com'}})),/downgrades/);
});

test('support email domain must publish mail server records', async () => {
  assert.equal((await checkSupportMail(async domain=>{assert.equal(domain,'kinbss.org');return [{exchange:'mx.kinbss.org',priority:10}];})).ok,true);
  assert.equal((await checkSupportMail(async()=>[])).ok,false);
  const failed=await checkSupportMail(async()=>{const error=new Error('none');error.code='ENOTFOUND';throw error;});
  assert.equal(failed.ok,false);assert.match(failed.detail,/ENOTFOUND/);
});

test('App Store lookup is informational and reports unreleased bundles plainly', async () => {
  const absent=await lookupAppStore('app.replit.hanzipath',async url=>{assert.match(String(url),/bundleId=app\.replit\.hanzipath/);return Response.json({resultCount:0,results:[]});});
  assert.equal(absent.info,true);assert.equal(absent.listed,false);assert.match(absent.detail,/not publicly listed/);
  const listed=await lookupAppStore('app.replit.hanzipath',async()=>Response.json({results:[{bundleId:'app.replit.hanzipath',trackName:'Hanzi Path',version:'1.0.0'}]}));
  assert.equal(listed.listed,true);
});
