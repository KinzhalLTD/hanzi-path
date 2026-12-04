// Regression check for the home-screen widget bridge. TestFlight build 1 hit a
// fatal "Exception in HostFunction" when the widget was created while its file
// loaded with null values in its data. This loads the real widget code (compiled
// by Expo's Babel preset) against a fake native module that, like iOS, rejects
// null inside widget data, and checks that start-up never creates the widget.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const preset = require.resolve('babel-preset-expo', { paths: [require.resolve('expo/package.json', { paths: [root] })] });
const babel = require(require.resolve('@babel/core', { paths: [preset] }));

function rejectNull(value, where) {
  if (value === null) throw new Error(`Exception in HostFunction: null at ${where}`);
  if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) rejectNull(item, `${where}.${key}`);
}
const calls = { created: 0, timeline: [] };
class NativeWidget {
  constructor(name, layout, initialProps) {
    assert.equal(typeof name, 'string'); assert.equal(typeof layout, 'string', 'widget layout must be compiled to a string');
    rejectNull(initialProps, 'initialProps');
    calls.created++;
  }
  updateSnapshot(props) { rejectNull(props, 'props'); calls.timeline.push(props); }
}
const expoWidgets = { createWidget: (name, layout, props) => new NativeWidget(name, layout, props) };

const widgetFile = path.join(root, 'native/word-widget.tsx');
const widgetCode = babel.transformSync(fs.readFileSync(widgetFile, 'utf8'), {
  presets: [preset], filename: widgetFile, babelrc: false, configFile: false,
  caller: { name: 'metro', platform: 'ios', isDev: false, bundler: 'metro' },
}).code;
const widgetModule = { exports: {} };
vm.runInNewContext(widgetCode, { module: widgetModule, exports: widgetModule.exports, require(name) {
  if (name === 'expo-widgets') return expoWidgets;
  return new Proxy({}, { get: () => () => ({}) });
} });
assert.equal(calls.created, 0, 'the widget must not be created while its file loads');

const bridgeCode = ts.transpileModule(fs.readFileSync(path.join(root, 'native/widget.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText;
function bridge(nativePresent) {
  const module = { exports: {} };
  vm.runInNewContext(bridgeCode, { module, exports: module.exports, Promise, require(name) {
    if (name === 'react-native') return { Platform: { OS: 'ios' } };
    if (name === 'expo-constants') return { __esModule: true, default: { executionEnvironment: 'standalone' }, ExecutionEnvironment: { StoreClient: 'storeClient' } };
    if (name === 'expo') return { requireOptionalNativeModule: () => nativePresent ? {} : null };
    if (name === './policy') return { IntegrationIssue: class extends Error { constructor(code) { super(code); this.code = code; } } };
    if (name === './word-widget') return widgetModule.exports;
    throw new Error('Unexpected import ' + name);
  } });
  return module.exports;
}

(async () => {
  const live = bridge(true);
  assert.equal(JSON.stringify(await live.updateWidget({ lang: 'ar', streak: 3, xp: 40, done: false, word: null, fest: null })), '{"ok":true}');
  assert.equal(JSON.stringify(await live.updateWidget({ lang: 'zh', streak: 1, xp: 5, done: true, word: { h: '你', p: 'nǐ', m: 'you' }, fest: { n: 'Spring', d: 9 } })), '{"ok":true}');
  await live.clearWidget();
  assert.equal(calls.created, 1, 'the widget is created once, on first use');
  assert.equal(calls.timeline.length, 3);
  await assert.rejects(bridge(false).updateWidget({ lang: 'en' }), error => error.code === 'widget-native-build');
  console.log('PASS: widget created on first use only, null-free widget data, missing native module contained.');
})().catch(error => { console.error(error); process.exit(1); });
