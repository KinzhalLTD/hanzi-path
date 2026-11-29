// Public configuration only: no provider requests, native generation or values logged.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { runInNewContext } = require('node:vm');
const plist = require('@expo/plist').default;
const { getConfig } = require('expo/config');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'auth/withGoogleRedirect.cjs'), 'utf8');
const body = fs.readFileSync(path.join(root, 'auth/GoogleService-Info.plist'), 'utf8');
const actual = plist.parse(body);
const base = require('../app.json').expo;

function load({ info = actual, enabled = true, content } = {}) {
  const module = { exports: {} };
  runInNewContext(source, {
    module, __dirname: path.join(root, 'auth'),
    process: { env: {
      EXPO_PUBLIC_HANZI_AUTH_ENABLED: String(enabled),
      // Reproduce the failed handoff: all legacy client variables are invalid.
      EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID: 'invalid-remote-value',
      EXPO_PUBLIC_HANZI_FIREBASE_API_KEY: 'invalid-remote-value',
      EXPO_PUBLIC_HANZI_FIREBASE_APP_ID: 'invalid-remote-value',
      EXPO_PUBLIC_HANZI_FIREBASE_PROJECT_ID: 'invalid-remote-value',
    } },
    require(id) {
      if (id === 'node:path') return path;
      if (id === 'node:fs') return { readFileSync: () => content ?? plist.build(info) };
      if (id === '@expo/plist') return { default: plist };
      assert.equal(id, 'expo/config-plugins');
      return { withInfoPlist(config, action) {
        return action({ ...config, modResults: config.modResults ?? {
          CFBundleURLTypes: [{ CFBundleURLSchemes: ['hanzi-path'] }],
        } });
      } };
    },
  });
  return module.exports;
}

const plugin = load();
const configured = plugin({ ...base, extra: { preserved: true } });
const runtime = configured.extra.hanziAuth;
assert(runtime.bundleId === base.ios.bundleIdentifier, 'Public configuration must match the store bundle');
assert(runtime.firebase.apiKey === actual.API_KEY, 'Runtime and native configuration must use the same API key');
assert(runtime.firebase.appId === actual.GOOGLE_APP_ID, 'Runtime app identity must match the bundled client');
assert(runtime.firebase.projectId === actual.PROJECT_ID, 'Keep the configured Firebase account store');
assert(runtime.googleIosClientId === actual.CLIENT_ID, 'Runtime and redirect must use the same Google client');
assert(configured.extra.preserved === true, 'Do not erase unrelated Expo metadata');
const schemes = configured.modResults.CFBundleURLTypes.flatMap(e => e.CFBundleURLSchemes);
assert(schemes.includes('hanzi-path'), 'Preserve existing deep links');
assert(schemes.includes(runtime.googleRedirectScheme), 'Register the matching Google redirect');
assert(plugin(configured).modResults.CFBundleURLTypes.length === 2, 'Do not duplicate schemes');
assert(load({ enabled: false })(base).modResults.CFBundleURLTypes.length === 1, 'Keep the auth kill switch');

for (const [key, value] of [
  ['BUNDLE_ID', 'wrong.bundle.app'], ['CLIENT_ID', 'invalid-client'],
  ['GOOGLE_APP_ID', '1:123:web:abcdef'], ['PROJECT_ID', 'bad project'],
  ['API_KEY', ''], ['GCM_SENDER_ID', '0'], ['REVERSED_CLIENT_ID', 'wrong.scheme'],
]) {
  assert.throws(() => load({ info: { ...actual, [key]: value } })(base),
    /Firebase|Google/, `Reject an invalid ${key} without disclosing its value`);
}
assert.throws(() => load({ content: 'not a plist' })(base), /public Firebase iOS/);
assert.throws(() => load({ content: '-----BEGIN PRIVATE KEY-----' })(base), /public Firebase iOS/);
assert.throws(() => load({ info: { ...actual, client_secret: 'fixture-not-a-real-secret' } })(base),
  /only public mobile-client configuration/);

// This exercises Expo's real config serialization path, not only the mod stub.
// No prebuild or native project is created.
const resolved = getConfig(root, { isPublicConfig: true }).exp;
assert(resolved.extra?.hanziAuth?.firebase?.appId === actual.GOOGLE_APP_ID,
  'Resolved Expo public config must carry the matching Firebase identity');
assert(resolved.extra?.hanziAuth?.googleIosClientId === actual.CLIENT_ID,
  'Expo Constants and native configuration must agree');
assert(!fs.existsSync(path.join(root, 'ios')), 'Do not generate a native project');
assert(!fs.existsSync(path.join(root, 'android')), 'Do not generate a native project');
console.log('PASS: bundled Firebase identity, real Expo public config, invalid legacy environment, preserved links/metadata, auth switch, schema and bundle/project/scheme rejection.');
