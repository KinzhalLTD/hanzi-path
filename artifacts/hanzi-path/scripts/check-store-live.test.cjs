const { test } = require('node:test');
const assert = require('node:assert/strict');
const { checkPublicLinks, checkSupportMail, lookupAppStore, getHttps } = require('./check-store-live.cjs');
const { urls, legalPage, sitePage } = require('./legal.cjs');

const html = body => new Response(body,{headers:{'content-type':'text/html; charset=utf-8'}});

test('recognizes the exact trilingual website, legal pages and an unauthenticated WhatsApp redirect', async () => {
  const result=await checkPublicLinks(async url=>{
    if (url.href===urls.support) return new Response(null,{status:302,headers:{
      location:`https://api.whatsapp.com/send?phone=${new URL(urls.support).pathname.slice(1)}`,
    }});
    if (url.href===urls.website) return html(sitePage());
    const document=['privacy','terms'].find(type=>url.href===urls[type]);
    return html(document?legalPage(document):'WhatsApp');
  });
  assert.deepEqual(result.map(item=>item.type),['website','privacy','terms','support']);
  assert(result.every(({ok})=>ok),JSON.stringify(result));
});

test('rejects a 404 and a 200 login or incorrect page', async () => {
  const result=await checkPublicLinks(async url=>{
    if (url.href===urls.privacy) return new Response('not deployed',{status:404});
    if (url.href===urls.support) return new Response(null,{status:302,headers:{location:'https://www.whatsapp.com/'}});
    return html('<html>Please sign in</html>');
  });
  assert(result.every(({ok})=>!ok));
  assert.match(result[0].detail,/content differs.*missing a language/);
  assert.match(result[1].detail,/404/);
  assert.match(result[2].detail,/content differs/);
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
