const { withInfoPlist } = require('expo/config-plugins');
const fs = require('node:fs');
const path = require('node:path');
const plist = require('@expo/plist').default;

function readClientConfiguration(config) {
  let info;
  try {
    const body = fs.readFileSync(path.join(__dirname, 'GoogleService-Info.plist'), 'utf8');
    if (body.includes('PRIVATE KEY')) throw new Error('private material');
    info = plist.parse(body);
  } catch {
    throw new Error('Provide the public Firebase iOS GoogleService-Info.plist in auth/. Do not include private provider credentials.');
  }
  if (!info || typeof info !== 'object' || Array.isArray(info)
      || Object.keys(info).some(key => /private|secret|password|token/i.test(key))) {
    throw new Error('Firebase client plist must contain only public mobile-client configuration, never private credentials.');
  }
  const required = {
    API_KEY: /^AIza[A-Za-z0-9_-]{35}$/,
    PROJECT_ID: /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/,
    GOOGLE_APP_ID: /^1:\d+:ios:[a-fA-F0-9]+$/,
    CLIENT_ID: /^\d+-[a-z0-9-]+\.apps\.googleusercontent\.com$/,
    GCM_SENDER_ID: /^\d+$/,
  };
  for (const [key, pattern] of Object.entries(required)) {
    if (typeof info?.[key] !== 'string' || !pattern.test(info[key])) {
      throw new Error(`Firebase public iOS configuration has an invalid ${key}; download the matching client plist. Values are not logged.`);
    }
  }
  if (!config.ios?.bundleIdentifier || info.BUNDLE_ID !== config.ios.bundleIdentifier) {
    throw new Error('Firebase client plist BUNDLE_ID must match the existing iOS bundleIdentifier. Do not change the App Store identity to bypass this check.');
  }
  if (info.GCM_SENDER_ID !== info.GOOGLE_APP_ID.split(':')[1]
      || info.GCM_SENDER_ID !== info.CLIENT_ID.split('-')[0]) {
    throw new Error('Firebase iOS app and Google client must belong to the same project.');
  }
  const scheme = info.CLIENT_ID.split('.').reverse().join('.');
  if (info.REVERSED_CLIENT_ID !== scheme) throw new Error('Firebase Google reverse client scheme does not match CLIENT_ID.');
  // These are public mobile-client identifiers, not Admin SDK/signing secrets.
  // Both the native redirect and runtime use this same validated source asset.
  return {
    bundleId: info.BUNDLE_ID,
    firebase: { apiKey: info.API_KEY, appId: info.GOOGLE_APP_ID, projectId: info.PROJECT_ID },
    googleIosClientId: info.CLIENT_ID,
    googleRedirectScheme: scheme,
  };
}

module.exports = config => {
  const client = readClientConfiguration(config);
  config = { ...config, extra: { ...config.extra, hanziAuth: client } };
  return withInfoPlist(config, config => {
    if (process.env.EXPO_PUBLIC_HANZI_AUTH_ENABLED !== 'true') return config;
    const existing = config.modResults.CFBundleURLTypes ?? [];
    if (!existing.some(entry => entry.CFBundleURLSchemes?.includes(client.googleRedirectScheme))) {
      config.modResults.CFBundleURLTypes = [...existing, { CFBundleURLSchemes: [client.googleRedirectScheme] }];
    }
    return config;
  });
};
module.exports.readClientConfiguration = readClientConfiguration;
