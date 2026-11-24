const { test } = require('node:test');
const assert = require('node:assert/strict');
const { checkPublicLinks, getHttps } = require('./check-store-live.cjs');
const { urls, legalPage } = require('./legal.cjs');

test('recognizes exact bilingual pages and an unauthenticated WhatsApp redirect', async () => {
  const result=await checkPublicLinks(async url=>{
    if (url.href===urls.support) return new Response(null,{status:302,headers:{
      location:`https://api.whatsapp.com/send?phone=${new URL(urls.support).pathname.slice(1)}`,
    }});
    const document=['privacy','terms'].find(type=>url.href===urls[type]);
    return new Response(document?legalPage(document):'WhatsApp',{
      headers:{'content-type':'text/html; charset=utf-8'},
    });
  });
  assert(result.every(({ok})=>ok));
});

test('rejects a 404 and a 200 login or incorrect policy page', async () => {
  const result=await checkPublicLinks(async url=>{
    if (url.href===urls.privacy) return new Response('not deployed',{status:404});
    if (url.href===urls.support) return new Response(null,{status:302,headers:{location:'https://www.whatsapp.com/'}});
    return new Response('<html>Please sign in</html>',{headers:{'content-type':'text/html'}});
  });
  assert(result.every(({ok})=>!ok));
  assert.match(result[0].detail,/404/);
  assert.match(result[1].detail,/content differs/);
});

test('does not follow HTTP downgrade redirects', async () => {
  await assert.rejects(()=>getHttps(urls.privacy,async()=>new Response(null,{status:302,headers:{location:'http://example.com'}})),/downgrades/);
});
