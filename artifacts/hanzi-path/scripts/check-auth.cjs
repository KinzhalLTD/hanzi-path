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

function load({ settings = env, revokeOk = true, appleCancelled = false, googleState = 'request-state' } = {}) {
  const events = [];
  const auth = {};
  const modules = {
    '@firebase/app': { getApps: () => [], initializeApp: () => ({}) },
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
        return { state: options.state, identityToken: 'apple-identity', authorizationCode: 'apple-code' };
      },
    },
    'expo-auth-session': {
      ResponseType: { Code: 'code' },
      loadAsync: async options => {
        assert.equal(options.redirectUri, 'com.googleusercontent.apps.123-fixture:/oauth2redirect');
        assert.equal(options.usePKCE, true);
        return { state: 'request-state', codeVerifier: 'fixture-verifier', promptAsync: async () => ({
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
    'expo-constants': { __esModule: true, default: { executionEnvironment: 'standalone' }, ExecutionEnvironment: { StoreClient: 'storeClient' } },
    'expo-secure-store': { isAvailableAsync: async () => true },
    './keychain': { keychain: {} },
  };
  const exports = {};
  runInNewContext(js, {
    exports, require: id => { assert(id in modules); return modules[id]; }, process: { env: settings },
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

  const signedIn = load();
  assert.equal((await signedIn.api.signInWithProvider('apple')).idToken, 'apple-identity');
  assert.equal((await signedIn.api.signInWithProvider('google')).idToken, 'google-identity');
  assert.deepEqual(signedIn.events, ['sign-in', 'google-exchange', 'sign-in']);

  const apple = load();
  await apple.api.deleteAccount(user('google.com', 'apple.com'));
  assert.deepEqual(apple.events, ['reauthenticate', 'revoke', 'delete']);

  const google = load();
  await google.api.deleteAccount(user('google.com'));
  assert.deepEqual(google.events, ['google-exchange', 'reauthenticate', 'delete']);

  const cancellation = load({ appleCancelled: true });
  await assert.rejects(cancellation.api.deleteAccount(user('apple.com')), { code: 'ERR_REQUEST_CANCELED' });
  assert.deepEqual(cancellation.events, []);

  const mismatch = load({ googleState: 'wrong-state' });
  await assert.rejects(mismatch.api.signInWithProvider('google'), { code: 'provider' });
  assert.deepEqual(mismatch.events, []);

  const failedRevocation = load({ revokeOk: false });
  await assert.rejects(failedRevocation.api.deleteAccount(user('apple.com')), { code: 'apple-revoke' });
  assert.deepEqual(failedRevocation.events, ['reauthenticate', 'revoke']);
  console.log('PASS: disabled setup, Apple and Google credential paths, OAuth state rejection, account deletion order, and revocation failure handling (fixtures).');
})().catch(error => { console.error(error); process.exitCode = 1; });
