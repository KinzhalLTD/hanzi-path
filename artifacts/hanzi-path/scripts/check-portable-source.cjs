const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

// Reproduce the failed remote build's missing workspace attachment directory.
// No existing files, saves or original uploads are renamed or removed.
const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), 'hanzi-portable-'));
try {
  const root = path.resolve(__dirname, '..');
  const app = path.join(sandbox, 'artifacts/hanzi-path');
  fs.mkdirSync(path.join(app, 'public'), { recursive: true });
  // Everything the preparation reads lives inside the app folder: scripts, the course source,
  // the Arabic content, bundled fonts/photos and the app configuration.
  for (const name of ['scripts', 'source', 'content', 'assets', 'localization', 'store', 'app.json', 'package.json']) {
    if (!fs.existsSync(path.join(root, name))) continue;
    fs.cpSync(path.join(root, name), path.join(app, name), { recursive: true });
  }
  assert(!fs.existsSync(path.join(sandbox, 'attached_assets')));
  execFileSync(process.execPath, [path.join(app, 'scripts/prepare-hanzi.cjs')], { stdio:'pipe' });
  const actual = fs.readFileSync(path.join(app, 'public/hanzi-path.html'));
  const expected = fs.readFileSync(require('./prepare-hanzi.cjs').prepare());
  assert(actual.equals(expected), 'Isolated preparation must produce the same playable app');
  assert(fs.existsSync(path.join(app, 'public/legal/privacy.html')));
  assert(fs.existsSync(path.join(app, 'public/legal/terms.html')));
  console.log('PASS: app-owned source builds without attached_assets and produces identical offline content.');
} finally {
  fs.rmSync(sandbox, { recursive:true, force:true });
}
