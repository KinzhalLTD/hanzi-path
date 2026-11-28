// Test-only browser adapter. Use the system Chromium without downloading or
// shipping a browser binary. CI can omit CHROMIUM_PATH and install Chromium.
const playwright = require('playwright-core');
const launch = playwright.chromium.launch.bind(playwright.chromium);
playwright.chromium.launch = options => launch({
  ...options,
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
});
module.exports = playwright;
