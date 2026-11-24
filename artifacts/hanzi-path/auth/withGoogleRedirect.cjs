const { withInfoPlist } = require('expo/config-plugins');

module.exports = config => withInfoPlist(config, config => {
  const client = process.env.EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID?.trim();
  if (process.env.EXPO_PUBLIC_HANZI_AUTH_ENABLED !== 'true') return config;
  if (!client || !/^\d+-[a-z0-9-]+\.apps\.googleusercontent\.com$/.test(client)) {
    throw new Error('Set EXPO_PUBLIC_HANZI_GOOGLE_IOS_CLIENT_ID to the Google iOS OAuth client for this bundle before enabling account sign-in.');
  }
  for (const key of ['EXPO_PUBLIC_HANZI_FIREBASE_API_KEY', 'EXPO_PUBLIC_HANZI_FIREBASE_PROJECT_ID', 'EXPO_PUBLIC_HANZI_FIREBASE_APP_ID']) {
    if (!process.env[key]?.trim()) throw new Error(`Set ${key} before enabling account sign-in.`);
  }
  const scheme = client.split('.').reverse().join('.');
  const existing = config.modResults.CFBundleURLTypes ?? [];
  if (!existing.some(entry => entry.CFBundleURLSchemes?.includes(scheme))) {
    config.modResults.CFBundleURLTypes = [...existing, { CFBundleURLSchemes: [scheme] }];
  }
  return config;
});
