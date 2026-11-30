// Offline checks for provider and deletion control flow. No live Firebase project is called.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { runInNewContext } = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../auth/firebase.ios.ts'), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true,
} }).outputText;
const env = {
  EXPO_PUBLIC_HANZI_AUTH_ENABLED: 'true',
  EXPO_PUBLIC_HANZI_FIREBASE_API_KEY: 'fixture',
  EXPO_PUBLIC_HANZI_FIREBASE_APP_ID: 'fixture',
  EXPO_PUBLIC_HANZI_FIREBASE_PROJECT_ID: 'fixture',
  EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID: '123-fixture.apps.googleusercontent.com',
};
const fixtureClient = {
  bundleId: 'app.replit.hanzipath',
  firebase: { apiKey: 'fixture', projectId: 'fixture', appId: 'fixture' },
  googleIosClientId: '123-fixture.apps.googleusercontent.com',
};

function load({ settings = env, clientConfig = fixtureClient, revokeOk = true, cleanupOk = true, appleCancelled = false, googleState = 'request-state', googleResult, appleState, executionEnvironment = 'standalone' } = {}) {
  const events = [];
  const auth = {};
  const modules = {
    '@firebase/app': { getApps: () => [], initializeApp: (config, name) => {
      assert.deepEqual(JSON.parse(JSON.stringify(config)), fixtureClient.firebase);
      assert.equal(name, 'hanzi-path-account');
      return {};
    } },
    '@firebase/auth': {
      initializeAuth: () => auth, getReactNativePersistence: () => ({}),
      GoogleAuthProvider: { credential: idToken => ({ idToken }) },
      OAuthProvider: class { credential(data) { return data; } },
      signInWithCredential: async (_auth, credential) => { events.push('sign-in'); return credential; },
      reauthenticateWithCredential: async () => { events.push('reauthenticate'); },
      deleteUser: async () => { events.push('delete'); },
    },
    'expo-apple-authentication': {
      isAvailableAsync: async () => true,
      signInAsync: async options => {
        if (appleCancelled) throw Object.assign(new Error('Cancelled'), { code: 'ERR_REQUEST_CANCELED' });
        assert.equal(options.nonce, 'hashed-nonce');
        return { state: appleState ?? options.state, identityToken: 'apple-identity', authorizationCode: 'apple-code' };
      },
    },
    'expo-auth-session': {
      ResponseType: { Code: 'code' },
      loadAsync: async options => {
        assert.equal(options.redirectUri, 'com.googleusercontent.apps.123-fixture:/oauth2redirect');
        assert.equal(options.usePKCE, true);
        return { state: 'request-state', codeVerifier: 'fixture-verifier', promptAsync: async () => googleResult ?? ({
          type: 'success', params: { state: googleState, code: 'google-code' },
        }) };
      },
      exchangeCodeAsync: async options => {
        assert.equal(options.extraParams.code_verifier, 'fixture-verifier');
        events.push('google-exchange');
        return { idToken: 'google-identity' };
      },
    },
    'expo-crypto': {
      randomUUID: () => 'fixture-uuid', CryptoDigestAlgorithm: { SHA256: 'sha256' },
      digestStringAsync: async (_algorithm, value) => {
        assert.equal(value, 'fixture-uuidfixture-uuid');
        return 'hashed-nonce';
      },
    },
    'expo-constants': { __esModule: true, default: {
      executionEnvironment,
      expoConfig: { ios: { bundleIdentifier: 'app.replit.hanzipath' }, extra: { hanziAuth: clientConfig } },
    }, ExecutionEnvironment: { StoreClient: 'storeClient' } },
    'expo-secure-store': { isAvailableAsync: async () => true },
    './keychain': { keychain: {} },
    '../native/cloud': { cleanupCloudAccount: async () => {
      events.push('cloud-cleanup');
      if(!cleanupOk)throw Object.assign(new Error('Fixture cleanup failure'),{code:'cloud-cleanup'});
    } },
  };
  const exports = {};
  runInNewContext(js, {
    exports, require: id => {
      if(id==='../native/network')return {networkRequest:run=>run(new AbortController().signal),checkNetworkSignal:signal=>assert(!signal.aborted)};
      assert(id in modules); return modules[id];
    }, process: { env: settings },
    fetch: async (url, request) => {
      assert.equal(url, 'https://identitytoolkit.googleapis.com/v2/accounts:revokeToken?key=fixture');
      assert.deepEqual(JSON.parse(request.body), { providerId: 'apple.com', tokenType: '3', token: 'apple-code', idToken: 'firebase-id' });
      events.push('revoke');
      return { ok: revokeOk };
    },
    setTimeout, clearTimeout, AbortController,
  });
  return { api: exports, events };
}

const user = (...providers) => ({
  providerData: providers.map(providerId => ({ providerId })),
  getIdToken: async () => 'firebase-id',
});

(async () => {
  const off = load({ settings: {} });
  assert.equal(off.api.authAvailable, false);
  await assert.rejects(off.api.getAccountAuth(), { code: 'unavailable' });
  assert.equal(load({ settings: { ...env, EXPO_PUBLIC_HANZI_AUTH_ENABLED: undefined } }).api.authAvailable, false);
  assert.equal(load({ executionEnvironment: 'storeClient' }).api.authAvailable, false);
  assert.equal(load({ clientConfig: null }).api.authAvailable, false);
  assert.equal(load({ clientConfig: { ...fixtureClient, bundleId: 'wrong.bundle.app' } }).api.authAvailable, false);
  assert.equal(load({ settings: { EXPO_PUBLIC_HANZI_AUTH_ENABLED: 'true',
    EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID: 'invalid-stale-environment-value' } }).api.authAvailable, true,
    'Runtime must use the same bundled identity as the native redirect, not stale client environment variables');

  const signedIn = load();
  assert.equal((await signedIn.api.signInWithProvider('apple')).idToken, 'apple-identity');
  assert.equal((await signedIn.api.signInWithProvider('google')).idToken, 'google-identity');
  assert.deepEqual(signedIn.events, ['sign-in', 'google-exchange', 'sign-in']);

  const apple = load();
  await apple.api.deleteAccount(user('google.com', 'apple.com'));
  assert.deepEqual(apple.events, ['reauthenticate', 'cloud-cleanup', 'revoke', 'delete']);

  const google = load();
  await google.api.deleteAccount(user('google.com'));
  assert.deepEqual(google.events, ['google-exchange', 'reauthenticate', 'cloud-cleanup', 'delete']);

  const cancellation = load({ appleCancelled: true });
  await assert.rejects(cancellation.api.deleteAccount(user('apple.com')), { code: 'ERR_REQUEST_CANCELED' });
  assert.deepEqual(cancellation.events, []);

  const mismatch = load({ googleState: 'wrong-state' });
  await assert.rejects(mismatch.api.signInWithProvider('google'), { code: 'provider' });
  assert.deepEqual(mismatch.events, []);
  const appleMismatch = load({ appleState: 'wrong-state' });
  await assert.rejects(appleMismatch.api.signInWithProvider('apple'), { code: 'provider' });
  assert.deepEqual(appleMismatch.events, []);

  for (const type of ['cancel', 'dismiss']) {
    const cancelled = load({ googleResult: { type } });
    await assert.rejects(cancelled.api.signInWithProvider('google'), { code: 'cancelled' });
    assert.deepEqual(cancelled.events, []);
  }
  const configuration = load({ googleResult: { type: 'error', params: { error: 'redirect_uri_mismatch' } } });
  await assert.rejects(configuration.api.signInWithProvider('google'), { code: 'oauth-configuration' });
  assert.deepEqual(configuration.events, []);

  const errorModule = {};
  runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname, '../auth/account-errors.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports: errorModule, require: name => {
    assert.equal(name, '../localization/zh-common.json');
    return { default: require('../localization/zh-common.json') };
  } });
  for (const ar of [false,true]) {
    assert.equal(errorModule.accountError({ code: 'cancelled' }, ar), undefined);
    assert.equal(errorModule.accountError({ code: 'auth/invalid-api-key' }, ar).reference, 'AUTH_CONFIGURATION');
    assert.equal(errorModule.accountError({ code: 'oauth-configuration' }, ar).reference, 'AUTH_CONFIGURATION');
    assert.equal(errorModule.accountError({ code: 'auth/network-request-failed' }, ar).reference, 'NETWORK');
    const safe = JSON.stringify(errorModule.accountError({ code: 'unknown-secret-token', message: 'https://private/token' }, ar));
    assert(!safe.includes('unknown-secret-token') && !safe.includes('https://private/token'));
  }

  const failedRevocation = load({ revokeOk: false });
  await assert.rejects(failedRevocation.api.deleteAccount(user('apple.com')), { code: 'apple-revoke' });
  assert.deepEqual(failedRevocation.events, ['reauthenticate', 'cloud-cleanup', 'revoke']);
  const failedCleanup=load({cleanupOk:false});
  await assert.rejects(failedCleanup.api.deleteAccount(user('apple.com')),{code:'cloud-cleanup'});
  assert.deepEqual(failedCleanup.events,['reauthenticate','cloud-cleanup']);
  console.log('PASS: build flag/Expo Go gates, both providers, cancellation, Apple/Google state rejection, OAuth configuration feedback, bilingual safe errors, deletion order and failed revocation (fixtures).');
})().catch(error => { console.error(error); process.exitCode = 1; });
