// Test-only browser adapter. Use the system Chromium without downloading or
// shipping a browser binary. CI can omit CHROMIUM_PATH and install Chromium.
const playwright = require('playwright-core');
const fs = require('node:fs');
const path = require('node:path');
// Replit supplies Chromium on PATH; CI may supply an explicit binary or use
// Playwright's own installed browser. No downloads or runtime app dependency.
const systemChromium = (process.env.PATH || '').split(path.delimiter)
  .flatMap(dir => ['chromium','chromium-browser'].map(name => path.join(dir,name)))
  .find(file => { try { fs.accessSync(file,fs.constants.X_OK); return fs.statSync(file).isFile(); } catch { return false; } });
const executablePath = process.env.CHROMIUM_PATH || systemChromium;
const launch = playwright.chromium.launch.bind(playwright.chromium);
playwright.chromium.launch = options => launch({
  ...options,
  ...(executablePath ? { executablePath } : {}),
});
module.exports = playwright;
