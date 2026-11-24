const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { runInNewContext } = require('node:vm');

const script = readFileSync(path.join(__dirname, 'rewarded-ad.js'), 'utf8');
function harness({ available = true, ar = false, prepare = 'ready', show = 'earned' } = {}) {
  const calls = [];
  const state = { coins: 100 };
  let saves = 0;
  let nodes;
  const back = { disabled: false, after: (...args) => { nodes = args; } };
  const replay = { disabled: false };
  const context = {
    RN: {}, window: { __hanziRewardedAvailable: available }, S: state, SCREENS: { me: () => {} },
    $: key => key === '#bk' ? back : key === '#again' ? replay : null,
    document: { createElement: () => ({ setAttribute() {}, isConnected: true, remove() { this.isConnected = false; } }) },
    fmt: String, hpText: (en, arabic) => ar ? arabic : en,
    native: async event => {
      calls.push(event);
      return { result: await (event === 'prepareRewardedBonus' ? prepare : show) };
    },
    adWrap: promise => promise, save: () => { saves++; }, updateTop: () => {}, toast: () => {}, SFX: { coin: () => {} },
  };
  runInNewContext(script, context, { filename: 'rewarded-ad.js' });
  return { context, state, calls, back, replay, get nodes() { return nodes; }, get saves() { return saves; } };
}

(async () => {
  for (const args of [[harness({ available: false }), 18, true], [harness(), 18, false], [harness(), 250, true]]) {
    const [test, bonus, won] = args;
    test.context.hpMountRewardedOffer({}, bonus, won);
    assert.equal(test.nodes, undefined, 'Only valid completed games on the QA build are eligible.');
    assert.deepEqual(test.calls, []);
  }

  const winner = harness();
  winner.context.hpMountRewardedOffer({}, 18, true);
  const [offer, status] = winner.nodes;
  assert.match(offer.textContent, /\+18 coins/);
  assert.equal(winner.state.coins, 100);
  const watching = offer.onclick();
  const repeated = offer.onclick();
  await Promise.all([watching, repeated]);
  await offer.onclick();
  assert.deepEqual(winner.calls, ['prepareRewardedBonus', 'rewardedBonus']);
  assert.equal(winner.state.coins, 118);
  assert.equal(winner.saves, 1);
  assert.match(status.textContent, /\+18 bonus coins/);
  assert.equal(winner.back.disabled, false);
  assert.equal(winner.replay.disabled, false);

  const skipped = harness({ show: 'dismissed', ar: true });
  skipped.context.hpMountRewardedOffer({}, 20, true);
  await skipped.nodes[0].onclick();
  assert.equal(skipped.state.coins, 100);
  assert.equal(skipped.saves, 0);
  assert.match(skipped.nodes[1].textContent, /مكافأتك العادية/);

  const noAd = harness({ prepare: 'unavailable' });
  noAd.context.hpMountRewardedOffer({}, 20, true);
  await noAd.nodes[0].onclick();
  assert.deepEqual(noAd.calls, ['prepareRewardedBonus']);
  assert.equal(noAd.state.coins, 100);
  assert.equal(noAd.nodes[0].disabled, false);

  let prepared;
  const left = harness({ prepare: new Promise(resolve => { prepared = resolve; }) });
  left.context.hpMountRewardedOffer({}, 20, true);
  const loading = left.nodes[0].onclick();
  assert.equal(left.back.disabled, false);
  left.nodes[0].isConnected = false;
  prepared('ready');
  await loading;
  assert.deepEqual(left.calls, ['prepareRewardedBonus']);

  let earned;
  const reset = harness({ show: new Promise(resolve => { earned = resolve; }) });
  reset.context.hpMountRewardedOffer({}, 20, true);
  const presenting = reset.nodes[0].onclick();
  while (!reset.calls.includes('rewardedBonus')) await Promise.resolve();
  reset.context.S = { coins: 0 };
  earned('earned');
  await presenting;
  assert.equal(reset.context.S.coins, 0);
  assert.equal(reset.saves, 0);

  console.log('PASS: ad-free fallback, opt-in terms, single earn payout, skips/no-fill, navigation during loading, and late callback after reset (fixtures).');
})().catch(error => { console.error(error); process.exitCode = 1; });
