const { getDefaultConfig } = require('expo/metro-config');
const { prepare } = require('./scripts/prepare-hanzi.cjs');

// Regenerate from the untouched uploaded source for both Metro and remote iOS builds.
prepare();
const config = getDefaultConfig(__dirname);
if (!config.resolver.assetExts.includes('html')) config.resolver.assetExts.push('html');
module.exports = config;
