// Guard executable feature code, not Chinese vocabulary, pinyin or game tutorials.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { prepare, upload } = require('./prepare-hanzi.cjs');

const forbidden = [
  /\b(?:tutorAsk|tutorExplain|tutorErr|tutText|TAPP|TNAME)\b/,
  /\bSCREENS(?:\.tutor|\[['"]tutor['"]\])/,
  /\b(?:native|go|paywall)\(\s*['"]tutor['"]/,
  /\bexports(?:\.tutor|\[['"]tutor['"]\])/,
  /\bid\s*=\s*["']tutb["']|\btutwhy\b/,
  /Ask Bao why|Ask Longbao anything|AI tutor|المعلّم الذكي/,
  /https?:\/\/(?:api\.openai\.com|api\.anthropic\.com|generativelanguage\.googleapis\.com)\b/,
  /(?:from\s*|require\(\s*|import\(\s*)['"](?:openai|@anthropic-ai\/sdk|@google\/(?:generative-ai|genai))['"]/,
];
function assertNoAiFeatures(text, name) {
  for (const pattern of forbidden) assert(!pattern.test(text), `${name} contains a removed AI feature (${pattern})`);
}
function codeFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(dir, entry.name);
    return entry.isDirectory() ? codeFiles(file) : /\.(?:js|jsx|ts|tsx)$/.test(entry.name) ? [file] : [];
  });
}
function check(releaseDir) {
  // Prove the guard catches a hidden route, generator call and resurrected button.
  for (const fixture of ['SCREENS.tutor = () => {}', "native('tutor', {})", '<button id="tutb">chat</button>']) {
    assert.throws(() => assertNoAiFeatures(fixture, 'fixture'), /contains a removed AI feature/);
  }
  assertNoAiFeatures('Artificial intelligence · 人工智能 · ai · tutorial · computer opponent', 'educational content');
  // An old optional lookup creates no control or functionality; some archive
  // wrappers retain it before falling back to an existing certificate card.
  assertNoAiFeatures("$('#tutb', m) || $('#certb', m)", 'legacy fallback lookup');
  const root = path.resolve(__dirname, '..');
  const files = new Set([
    upload, prepare(),
    ...['course-compatibility.js', 'release-runtime.js', 'study-design.js', 'study-flow.js', 'rewarded-ad.js', 'progress-transfer.js', 'help-runtime.js', 'native-integrations.js'].map(f => path.join(__dirname, f)),
    ...codeFiles(path.join(root, 'native')),
    ...codeFiles(path.join(root, 'app')), ...codeFiles(path.join(root, 'components')),
    ...codeFiles(path.join(root, 'lib')), ...codeFiles(path.join(root, 'server')),
    ...codeFiles(path.resolve(root, '../api-server/src')),
  ]);
  if (releaseDir) {
    assert(fs.existsSync(releaseDir), 'Release directory must exist');
    for (const subdir of ['hp/src', 'mobile/src', 'server/functions']) {
      for (const file of codeFiles(path.join(releaseDir, subdir))) files.add(file);
    }
    for (const file of ['hp/dist/hanzi-path.html', 'mobile/assets/web/hanzi-path.html']) {
      const target = path.join(releaseDir, file);
      assert(fs.existsSync(target), `Missing release HTML: ${file}`);
      files.add(target);
    }
  }
  for (const file of files) assertNoAiFeatures(fs.readFileSync(file, 'utf8'), path.relative(root, file));
  assert(/Artificial intelligence/.test(fs.readFileSync(upload, 'utf8')), 'Do not remove the curriculum topic');
  console.log(`PASS: ${files.size} source/bundle files have no removed AI features; educational content is retained.`);
}
if (require.main === module) check(process.argv[2]);
module.exports = { check, assertNoAiFeatures };
