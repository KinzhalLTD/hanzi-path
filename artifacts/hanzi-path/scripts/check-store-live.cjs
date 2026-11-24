// Unauthenticated public checks. This script never reads app build credentials.
const { urls, legalPage } = require('./legal.cjs');
const { readFileSync } = require('node:fs');
const path = require('node:path');

async function getHttps(initialUrl, fetchPage = fetch) {
  const signal = AbortSignal.timeout(12000);
  let url = new URL(initialUrl);
  for (let hops=0; hops<=5; hops++) {
    if (url.protocol !== 'https:') throw new Error('An HTTP redirect downgrades the public link');
    const response = await fetchPage(url, { redirect:'manual', signal, cache:'no-store' });
    if (![301,302,303,307,308].includes(response.status)) return { response,url };
    const next = response.headers.get('location');
    await response.body?.cancel();
    if (!next || hops===5) throw new Error('Incomplete or excessive redirects');
    url = new URL(next,url);
  }
  throw new Error('Could not resolve the URL');
}

async function checkPublicLinks(fetchPage) {
  return Promise.all(['privacy','terms','support'].map(async type => {
    try {
      const { response,url } = await getHttps(urls[type],fetchPage);
      if (response.status!==200) {
        await response.body?.cancel();
        return {type,ok:false,detail:`HTTP ${response.status}`};
      }
      if (type==='support') {
        await response.body?.cancel();
        const expectedPhone = new URL(urls.support).pathname.slice(1);
        const isWhatsApp = url.hostname==='wa.me' && url.pathname===`/${expectedPhone}` ||
          ['api.whatsapp.com','www.whatsapp.com'].includes(url.hostname) && url.searchParams.get('phone')===expectedPhone;
        return {type,ok:isWhatsApp,detail:isWhatsApp?'public WhatsApp contact URL (receipt not verified)':'did not reach the configured WhatsApp contact'};
      }
      if (!/^text\/html\b/i.test(response.headers.get('content-type') || '')) {
        await response.body?.cancel();
        return {type,ok:false,detail:'HTTP 200 but not an HTML page'};
      }
      const html = await response.text();
      const normalize = fragment => fragment.replace(/\r\n/g,'\n').trim();
      const consistent = normalize(html)===normalize(legalPage(type));
      return {type,ok:consistent,detail:consistent?'public copy matches the current bilingual file':'HTTP 200 but the content differs from the current bilingual file'};
    } catch (error) {
      return {type,ok:false,detail:error.message};
    }
  }));
}

if (require.main===module) {
  checkPublicLinks().then(result=>{
    for (const {type,ok,detail} of result) console.log(`${ok?'PASS':'BLOCKED'}: ${type} — ${detail}`);
    const listing=JSON.parse(readFileSync(path.join(__dirname,'../store/listing.json'),'utf8'));
    if (listing.marketingUrl===urls.support) console.log('Marketing uses the same checked WhatsApp contact URL.');
    console.log('This does not verify publisher approval, App Store Connect access, or TestFlight.');
    if (result.some(item=>!item.ok)) process.exitCode=1;
  });
}

module.exports = { checkPublicLinks, getHttps };
