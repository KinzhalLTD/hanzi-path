const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');
const { prepare, upload } = require('./prepare-hanzi.cjs');
const { urls } = require('./legal.cjs');
const { expo } = require('../app.json');
const listing = require('../store/listing.json');
const root = path.resolve(__dirname, '..');
for (const script of ['check-auth-config.cjs', 'check-auth.cjs', 'check-billing-startup.cjs', 'check-arabic-billing.cjs','check-arabic-extras.cjs','check-arabic-uploaded.cjs','check-arabic-expansion.cjs','check-arabic-culture-library.cjs','check-arabic-certificates.cjs','check-widget.cjs']) {
  require('node:child_process').execFileSync(process.execPath, [path.join(__dirname, script)], { stdio: 'inherit' });
}
// Expo Launch installs iOS dependencies with CocoaPods. RevenueCat 12 drops
// CocoaPods support; do not reintroduce it without a supported SPM migration.
const appPackage = require('../package.json');
const purchasesRoot = path.join(root, 'node_modules/react-native-purchases');
const purchasesPackage = JSON.parse(fs.readFileSync(path.join(purchasesRoot, 'package.json'), 'utf8'));
assert.equal(appPackage.dependencies['react-native-purchases'], '11.1.0',
  'Keep the verified CocoaPods-compatible RevenueCat pin; SDK 12 requires SPM');
assert.equal(purchasesPackage.version, appPackage.dependencies['react-native-purchases'],
  'Installed RevenueCat must match the pinned manifest and lockfile');
assert.match(fs.readFileSync(path.join(purchasesRoot, 'RNPurchases.podspec'), 'utf8'),
  /spec\.dependency\s+"PurchasesHybridCommon",\s*'20\.15\.0'/,
  'RevenueCat must use its published CocoaPods dependency, not the SPM-only 21.x line');
require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'check-release-merge.cjs')],{stdio:'inherit'});
require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'check-course-foundation.cjs')],{stdio:'inherit'});
require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'check-arabic.cjs')],{stdio:'inherit'});
require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'check-arabic-speech.cjs')],{stdio:'inherit'});
require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'check-path-symbols.cjs')],{stdio:'inherit'});
require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'check-chinese-layout.cjs')],{stdio:'inherit'});
require('./check-no-ai.cjs').check();

assert.equal(expo.ios.bundleIdentifier, listing.bundleId, 'Bundle IDs must agree');
assert.match(listing.bundleId, /^[a-z][a-z0-9]*(?:\.[a-z][a-z0-9]*){2,}$/);
const publisherDomain = new URL(listing.publisherDomain);
assert.equal(publisherDomain.protocol, 'https:');
// The real App Store record, not the marketing domain, determines update identity.
assert.equal(listing.bundleId, 'app.replit.hanzipath');
assert.equal(expo.version, listing.version);
assert.match(expo.ios.buildNumber, /^\d+$/);
assert.equal(expo.ios.privacyManifests.NSPrivacyTracking, false);
assert.equal(expo.ios.usesAppleSignIn, true);
assert(expo.plugins.includes('./auth/withGoogleRedirect.cjs'));
assert.deepEqual(expo.ios.privacyManifests.NSPrivacyCollectedDataTypes.map(type => type.NSPrivacyCollectedDataType), [
  'NSPrivacyCollectedDataTypePurchaseHistory', 'NSPrivacyCollectedDataTypeGameplayContent',
  'NSPrivacyCollectedDataTypeEmailAddress', 'NSPrivacyCollectedDataTypeUserID', 'NSPrivacyCollectedDataTypeName',
]);
assert(expo.ios.privacyManifests.NSPrivacyCollectedDataTypes.every(type => type.NSPrivacyCollectedDataTypeLinked && !type.NSPrivacyCollectedDataTypeTracking));
assert.deepEqual(expo.ios.infoPlist.CFBundleLocalizations, ['en', 'ar', 'zh-Hans']);
assert.equal(listing.privacyPolicyUrl, urls.privacy);
assert.equal(listing.termsOfUseUrl, urls.terms);
assert.equal(listing.supportUrl, urls.support);
assert.equal(listing.marketingUrl, urls.marketing);
assert.equal(listing.publisherAppsUrl, urls.apps);
assert.equal(listing.supportEmail, urls.email.slice(7));
for (const locale of ['en-US', 'ar-SA']) {
  const fields = listing[locale];
  for (const [name, limit] of Object.entries({ name: 30, subtitle: 30, promotionalText: 170, description: 4000 })) {
    assert(fields[name]?.trim().length > 0 && [...fields[name]].length <= limit, `${locale} ${name} exceeds Apple’s limit or is empty`);
  }
  assert(Buffer.byteLength(fields.keywords) <= 100, `${locale} keywords exceed 100 bytes`);
  assert(fields.keywords.split(',').every(word => [...word].length > 2), `${locale} has a short keyword`);
}

const png = fs.readFileSync(path.resolve(root, expo.icon));
assert.equal(png.subarray(1, 4).toString(), 'PNG');
assert.equal(png.readUInt32BE(16), 1024);
assert.equal(png.readUInt32BE(20), 1024);
assert.equal(png[25], 2, 'iOS icon must be opaque RGB');
const generated = fs.readFileSync(prepare(), 'utf8');
require('node:child_process').execFileSync(process.execPath, [path.join(__dirname, 'check-native-integrations.cjs')], { stdio: 'inherit' });
require('node:child_process').execFileSync(process.execPath, [path.join(__dirname, 'check-organisation.cjs')], { stdio: 'inherit' });
require('node:child_process').execFileSync(process.execPath, [path.join(__dirname, 'check-culture-reading.cjs')], { stdio: 'inherit' });
assert(generated.includes("default-src 'none'") && !generated.includes('fonts.googleapis.com'));
assert(!/\$\{S\.pro\?'':`[^`]*coinHTML/.test(generated),'Pro must not hide prices for charged hints');
assert(generated.indexOf('Content-Security-Policy') < generated.indexOf('</head>'));
assert(generated.includes('window.__restoreHanziState'));
assert(generated.includes("hpBridge('account'"));
assert(generated.includes('id="hp-account"'), 'Account must remain discoverable in Me');
assert(!generated.includes('if (RN && window.__hanziAccountAvailable)'), 'Do not hide Account in guest-only previews');
assert(generated.includes('hpMountRewardedOffer(m, coins, win)'));
assert(!generated.includes('<button class="btn red block" id="dbl">▶'));
assert(!fs.readFileSync(upload, 'utf8').includes('window.__restoreHanziState'), 'Uploaded source must stay intact');
for (const [n, match] of [...generated.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)].entries()) {
  if (match[1].includes('application/json')) JSON.parse(match[2]);
  else new Script(match[2], { filename: `bundled-hanzi-script-${n}.js` });
}
for (const which of ['privacy', 'terms']) {
  const page = fs.readFileSync(path.join(root, 'public/legal', `${which}.html`), 'utf8');
  assert(page.includes('lang="ar" dir="rtl"') && page.includes('it@kinbss.org'), `${which} must include Arabic and a contact address`);
}
// In-app legal center: the complete policies ship inside the app in all three
// interface languages, and the website handoff is generated from the same text.
{
  const { copy, legalPage, sitePage } = require('./legal.cjs');
  for (const which of ['privacy', 'terms']) {
    const sections = lang => (copy[which][lang].match(/<h2>/g) || []).length;
    assert(sections('en') >= 8 && ['ar', 'zh'].every(lang => sections(lang) === sections('en')), `${which} must have matching EN/AR/ZH sections`);
    assert(generated.includes(JSON.stringify(copy[which].ar).slice(1, 200).replaceAll('<', '\\u003c')), `${which} Arabic text must be bundled in the app`);
    assert.equal(fs.readFileSync(path.join(root, 'store/legal-host/hanzi-path', which, 'index.html'), 'utf8'), legalPage(which));
  }
  assert.equal(fs.readFileSync(path.join(root, 'store/legal-host/hanzi-path/index.html'), 'utf8'), sitePage());
  for (const marker of ['SCREENS.hplegal', 'SCREENS.hpdevice', "go('hpdevice')", 'hpDeviceReportText', "['hp-legal-center', 'scale'", "['hp-device-check', 'device'", "legal:'hplegal',device:'hpdevice'"])
    assert(generated.includes(marker), `legal center: missing ${marker}`);
  assert(/Kinzhal LTD Co\./.test(sitePage()) && sitePage().includes('it@kinbss.org'));
  for (const key of ['apps','website','privacy','terms','support']) assert(sitePage().includes(urls[key]), `Missing canonical ${key} link`);
  const lesson = fs.readFileSync(path.join(root, 'components/LessonView.tsx'), 'utf8');
  assert(lesson.includes("case 'deviceCheck'") && lesson.includes('isAllowedLink(message.url)'), 'native bridge must keep the link allowlist and device check');
}
console.log('PASS: metadata limits, bundle ID, icon, privacy configuration, legal pages, and offline HTML syntax.');
console.log('Not verified by this check: live legal URLs, native signing, TestFlight, device behavior, or Apple review.');
