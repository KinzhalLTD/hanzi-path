const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'source/hanzi-path.html'), 'utf8');
const start = source.indexOf('const CULTURE=');
const end = source.indexOf('\n];', start) + 3;
assert(start >= 0 && end > start, 'Culture dataset boundary changed');
// Later release modules append chapters. Test the expanded curriculum, not just
// the initial array; otherwise a missing science/legend passage goes unnoticed.
const additions = [];
for (const match of source.matchAll(/CULTURE\.push\(/g)) {
  let depth = 1, quote = null, escaped = false, cursor = match.index + match[0].length;
  for (; cursor < source.length && depth; cursor++) {
    const char = source[cursor];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = null;
    } else if ("'\"`".includes(char)) quote = char;
    else if (char === '(') depth++;
    else if (char === ')') depth--;
  }
  assert.equal(depth, 0, 'Appended culture dataset boundary changed');
  additions.push(source.slice(match.index, cursor) + ';');
}
const culture = JSON.parse(JSON.stringify(vm.runInNewContext(
  source.slice(start, end) + ';\n' + additions.join('\n') + '\nCULTURE',
  // Only inspect passage titles here; quiz integrity has its own release guard.
  { Q: () => ({}) })));
const script = fs.readFileSync(path.join(__dirname, 'culture-reading-extra.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(__dirname, 'culture-reading.js'), 'utf8');
const expectedTitles = culture.flatMap(group => group.cards.map(card => card.zh));

function fixture(ar) {
  const messages = [], toasts = [];
  let response = { ok: true };
  const context = {
    S: { sound: true }, RN: {}, narrating: false,
    hpText: (en, arabic) => ar ? arabic : en,
    esc: text => String(text), toast: text => toasts.push(text),
    stopVoice: () => {}, vSpeedMul: () => 1, musDuck: () => {},
    native: async (type, payload) => { messages.push({ type, ...payload }); return response; },
  };
  const api = vm.runInNewContext(script +
    '; ({readings:hpCultureReadings,play:hpReadCulture,stop:hpStopCultureReading,html:hpCultureReadingHtml})', context);
  return { api, context, messages, toasts, respond: value => { response = value; } };
}
function button() {
  const attributes = {};
  return { attributes, setAttribute: (name, value) => { attributes[name] = value; } };
}

(async () => {
  for (const ar of [false, true]) {
    const f = fixture(ar);
    assert.equal(expectedTitles.length, 91);
    assert.deepEqual(Object.keys(f.api.readings).sort(), [...new Set(expectedTitles)].sort());
    for (const title of expectedTitles) {
      const reading = f.api.readings[title];
      assert(/[\u3400-\u9fff]/u.test(reading.zh), `${title} missing Hanzi`);
      assert(!/[A-Za-z\u0600-\u06ff]/u.test(reading.zh), `${title} must contain the Chinese passage, not the UI translation`);
      assert(!/[\u3400-\u9fff\u0600-\u06ff]/u.test(reading.py), `${title} invalid pinyin`);
      assert(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/u.test(reading.py), `${title} missing pinyin tone marks`);
      assert.deepEqual(reading.zh.match(/\d+/g), reading.py.match(/\d+/g), `${title} date/number mismatch`);
      const b = button();
      await f.api.play({ zh: title }, b);
      const last = f.messages.at(-1);
      assert.equal(last.lang, 'zh-CN');
      assert.equal(last.text, reading.zh);
      assert.equal(b.attributes['aria-pressed'], 'false');
      assert(f.api.html({ zh: title }).includes('lang="zh-Latn-pinyin"'));
    }
    const count = f.messages.length;
    f.context.S.sound = false;
    await f.api.play({ zh: expectedTitles[0] }, button());
    assert.equal(f.messages.length, count, 'Sound-off must not speak');
    assert.equal(f.toasts.length, 1);
    f.context.S.sound = true;
    f.respond({ ok: false, unavailable: true });
    await f.api.play({ zh: expectedTitles[0] }, button());
    assert.equal(f.toasts.length, 2, 'Unavailable native voice must not silently succeed');
    f.respond({ ok: true });
    f.context.RN = null;
    f.context.webVoice = () => null;
    await f.api.play({ zh: expectedTitles[0] }, button());
    assert.equal(f.messages.length, count + 1, 'Missing browser voice must not fall back to another language');
    assert.equal(f.toasts.length, 3);
    console.log(`PASS: ${ar ? 'ar' : 'en'} all 91 culture cards, tone-marked pinyin, matching dates, Mandarin payload, sound-off and unavailable-voice handling (fixtures).`);
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
