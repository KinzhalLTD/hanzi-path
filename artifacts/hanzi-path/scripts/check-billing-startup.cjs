// Execute the real billing controller with injected SDK failures. No store calls,
// provider credentials, native builds, or changes to saved study data.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const courseModule = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(root,'native/course-billing.ts'),'utf8'),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
}).outputText,{module:courseModule,exports:courseModule.exports,Date});
const code = ts.transpileModule(fs.readFileSync(path.join(root, 'native/purchases.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText;

function load({ os = 'ios', environment = 'standalone', key = 'appl_fixturepublicsdkkey',
  extraKey, importFails = false, loggingFails = false, loggingReady, nativeReady = true, nativeCheckFails = false,
  listenerFails = false } = {}) {
  const calls = { imports: 0, configure: 0, listeners: 0, customer: 0, nativeCheck: 0 };
  const sdk = {
    async setLogLevel() {
      if (loggingFails) throw new Error('fixture logging initialization failure');
      if (loggingReady) await loggingReady;
    },
    configure() { calls.configure++; },
    async isConfigured() {
      calls.nativeCheck++;
      if (nativeCheckFails) throw new Error('fixture native initialization failure');
      return nativeReady;
    },
    addCustomerInfoUpdateListener() {
      calls.listeners++;
      if (listenerFails) throw new Error('fixture listener initialization failure');
    },
    async getCustomerInfo() {
      calls.customer++;
      return { entitlements: { active: {} } };
    },
  };
  const module = { exports: {} };
  vm.runInNewContext(code, {
    module, exports: module.exports, console,
    process: { env: { EXPO_PUBLIC_REVENUECAT_IOS_API_KEY: key } },
    require(name) {
      if (name === './course-billing') return courseModule.exports;
      if (name === './policy') return {
        IntegrationIssue: class extends Error { constructor(code) { super(code); this.code = code; } },
        MONTHLY_PRODUCT: 'fixture.monthly', YEARLY_PRODUCT: 'fixture.yearly',
      };
      if (name === 'react-native') return { Platform: { OS: os } };
      if (name === '../components/diagnostics') return { breadcrumb() {} };
      if (name === 'expo-constants') return {
        __esModule: true, default: {
          executionEnvironment: environment,
          expoConfig: extraKey !== undefined ? { extra: { revenueCatIosApiKey: extraKey } } : undefined,
        },
        ExecutionEnvironment: { StoreClient: 'go' },
      };
      assert.equal(name, 'react-native-purchases');
      calls.imports++;
      if (importFails) throw new Error('fixture SDK unavailable during import');
      return { __esModule: true, default: sdk, LOG_LEVEL: { ERROR: 'ERROR' },
        PURCHASES_ERROR_CODE: { PAYMENT_PENDING_ERROR: '20' } };
    },
  });
  return { api: module.exports, calls };
}

async function main() {
  const rejected = [];
  const watch = error => { rejected.push(error); };
  process.on('unhandledRejection', watch);
  try {
    const imported = load({ importFails: true });
    assert.equal(imported.calls.imports, 0, 'Loading the game must not eagerly initialize the native billing SDK');
    await imported.api.startPurchases();
    assert.equal(imported.api.billingSnapshot().status, 'unavailable');
    assert.equal(imported.calls.configure, 0);

    const logging = load({ loggingFails: true });
    await logging.api.startPurchases();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(logging.api.billingSnapshot().status, 'unavailable');
    assert.equal(logging.calls.configure, 0, 'Do not configure after an async setup failure');
    assert.equal(rejected.length, 0, 'Async initialization must not escape as an unhandled rejection');

    let release;
    const delayed = load({ loggingReady: new Promise(resolve => { release = resolve; }) });
    const starting = delayed.api.startPurchases();
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(delayed.calls.configure, 0, 'Await asynchronous SDK setup before configuring');
    release();
    await starting;
    assert.equal(delayed.calls.configure, 1);
    assert.equal(delayed.calls.nativeCheck, 1);
    assert.equal(delayed.calls.customer, 0, 'Do not read access before account resolution');

    for (const options of [{ nativeReady: false }, { nativeCheckFails: true }, { listenerFails: true }]) {
      const failed = load(options);
      await failed.api.startPurchases();
      assert.equal(failed.api.billingSnapshot().status, 'unavailable');
      assert.equal(failed.api.billingSnapshot().active, false);
      await assert.rejects(() => failed.api.monthlyPurchase());
      assert.equal(failed.calls.customer, 0, 'Failed initialization must not read or grant access');
    }

    for (const options of [{ os: 'android' }, { os: 'web' }, { environment: 'go' }, { key: '' }, { key: 'test_fixture' }]) {
      const gated = load(options);
      await gated.api.startPurchases();
      assert.equal(gated.calls.imports, 0, 'Unsupported/invalid configuration must not load native billing');
      assert.equal(gated.api.billingSnapshot().active, false);
    }
    const fromExtra = load({ key: '', extraKey: 'appl_fixturefromappjson' });
    await fromExtra.api.startPurchases();
    assert.equal(fromExtra.calls.configure, 1, 'Public RevenueCat key in app.json extra must configure billing when env var is absent');

    const ready = load();
    await Promise.all([ready.api.startPurchases(), ready.api.startPurchases()]);
    assert.equal(ready.calls.imports, 1);
    assert.equal(ready.calls.configure, 1);
    assert.equal(ready.calls.listeners, 1);
    assert.equal(ready.calls.customer, 0);
    assert.equal(ready.api.billingSnapshot().status, 'loading', 'Wait for the real account before entitlement lookup');
    assert.equal(rejected.length, 0);
  } finally {
    process.off('unhandledRejection', watch);
  }
  console.log('PASS: deferred native SDK import, awaited setup, contained import/logging/native/listener failures, account gate and single initialization.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
