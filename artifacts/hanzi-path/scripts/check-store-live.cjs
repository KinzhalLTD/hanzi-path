// Unauthenticated public checks. This script never reads app build credentials.
// Website and legal pages must match the generated handoff byte-for-byte; the
// service checks confirm only what is publicly observable (not inbox receipt,
// App Store Connect access or TestFlight).
const { urls, meta, legalPage, sitePage } = require('./legal.cjs');
const { readFileSync } = require('node:fs');
const dns = require('node:dns').promises;
const path = require('node:path');

const pages = { website: sitePage, privacy: () => legalPage('privacy'), terms: () => legalPage('terms') };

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
  return Promise.all(['website','privacy','terms','support'].map(async type => {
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
      const consistent = normalize(html)===normalize(pages[type]());
      const languages = ['lang="en"','lang="ar" dir="rtl"','lang="zh-Hans"'].every(marker=>html.includes(marker));
      return {type,ok:consistent,detail:consistent?'public copy matches the current English/Arabic/Chinese file'
        :`HTTP 200 but the content differs from the current file${languages?'':' (missing a language section)'}`};
    } catch (error) {
      return {type,ok:false,detail:error.message};
    }
  }));
}

// The support address must be able to receive mail: its domain needs MX records.
async function checkSupportMail(resolveMx = dns.resolveMx) {
  const domain = meta.email.split('@')[1];
  try {
    const records = await resolveMx(domain);
    const ok = Array.isArray(records) && records.some(record=>record && typeof record.exchange==='string' && record.exchange.length>0);
    return {type:'email',ok,detail:ok?`${domain} publishes ${records.length} mail server record(s) (inbox receipt not verified)`:`${domain} has no mail server records`};
  } catch (error) {
    return {type:'email',ok:false,detail:`${domain} mail lookup failed: ${error.code || error.message}`};
  }
}

// Informational: Apple's public lookup only lists apps already released on the store.
async function lookupAppStore(bundleId, fetchPage = fetch) {
  try {
    const response = await fetchPage(`https://itunes.apple.com/lookup?bundleId=${encodeURIComponent(bundleId)}&country=sa`, { signal:AbortSignal.timeout(12000), cache:'no-store' });
    if (response.status!==200) { await response.body?.cancel(); return {type:'appstore',info:true,detail:`lookup returned HTTP ${response.status}`}; }
    const body = await response.json();
    const app = Array.isArray(body?.results) ? body.results.find(item=>item.bundleId===bundleId) : null;
    return {type:'appstore',info:true,listed:!!app,detail:app?`listed as “${app.trackName}” version ${app.version}`:`${bundleId} is not publicly listed yet (expected before first release)`};
  } catch (error) {
    return {type:'appstore',info:true,detail:`lookup unavailable: ${error.message}`};
  }
}

if (require.main===module) {
  const listing=JSON.parse(readFileSync(path.join(__dirname,'../store/listing.json'),'utf8'));
  Promise.all([checkPublicLinks(),checkSupportMail(),lookupAppStore(listing.bundleId)]).then(([links,mail,store])=>{
    const result=[...links,mail];
    for (const {type,ok,detail} of result) console.log(`${ok?'PASS':'BLOCKED'}: ${type} — ${detail}`);
    console.log(`INFO: appstore — ${store.detail}`);
    console.log('This does not verify publisher approval, inbox monitoring, App Store Connect access, or TestFlight.');
    if (result.some(item=>!item.ok)) process.exitCode=1;
  });
}

module.exports = { checkPublicLinks, checkSupportMail, lookupAppStore, getHttps };
