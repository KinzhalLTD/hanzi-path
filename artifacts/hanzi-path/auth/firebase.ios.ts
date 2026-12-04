import { networkRequest, checkNetworkSignal } from '../native/network';
import { getApps, initializeApp } from '@firebase/app';
import {
  deleteUser, GoogleAuthProvider, initializeAuth, OAuthProvider,
  reauthenticateWithCredential, signInWithCredential, type Auth, type User,
} from '@firebase/auth';
// Metro resolves the React Native export. The SDK's top-level types describe web.
// @ts-expect-error getReactNativePersistence is only declared in dist/rn/index.rn.d.ts.
import { getReactNativePersistence } from '@firebase/auth';
import * as Apple from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as Crypto from 'expo-crypto';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { keychain } from './keychain';
import { cleanupCloudAccount } from '../native/cloud';

// Populated by the static app's config plugin from the validated public client
// plist. Do not use a second environment-driven identity at runtime: it could
// differ from the client whose native redirect scheme was built into the app.
const publicClient = Constants.expoConfig?.extra?.hanziAuth as {
  bundleId?: string;
  firebase?: { apiKey?: string; projectId?: string; appId?: string };
  googleIosClientId?: string;
} | undefined;
const text = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const firebaseConfig = {
  apiKey: text(publicClient?.firebase?.apiKey),
  projectId: text(publicClient?.firebase?.projectId),
  appId: text(publicClient?.firebase?.appId),
};
const googleClient = text(publicClient?.googleIosClientId);
export const authAvailable = process.env.EXPO_PUBLIC_HANZI_AUTH_ENABLED === 'true'
  && !!publicClient?.bundleId
  && publicClient.bundleId === Constants.expoConfig?.ios?.bundleIdentifier
  && Object.values(firebaseConfig).every(Boolean)
  && /^\d+-[a-z0-9-]+\.apps\.googleusercontent\.com$/.test(googleClient)
  && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;
const googleDiscovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
};

const appName = 'hanzi-path-account';
let auth: Promise<Auth> | undefined;
// Shared by the startup integrations and the account sheet. Two callers racing
// through the async availability check would otherwise both call initializeAuth,
// and the second fails with auth/already-initialized.
export function getAccountAuth(): Promise<Auth> {
  if (!auth) {
    const starting = (async () => {
      if (!authAvailable || !await SecureStore.isAvailableAsync()) throw new AccountIssue('unavailable');
      const app = getApps().find(app => app.name === appName) ?? initializeApp(firebaseConfig, appName);
      return initializeAuth(app, { persistence: getReactNativePersistence(keychain) });
    })();
    auth = starting;
    // A failed start (for example Keychain briefly unavailable) may be retried.
    starting.catch(() => { if (auth === starting) auth = undefined; });
  }
  return auth;
}

export class AccountIssue extends Error {
  constructor(readonly code: 'unavailable' | 'cancelled' | 'provider' | 'apple-revoke' | 'unsupported' | 'oauth-configuration') {
    super(code);
  }
}

async function appleCredential() {
  if (!await Apple.isAvailableAsync()) throw new AccountIssue('unavailable');
  const rawNonce = `${Crypto.randomUUID()}${Crypto.randomUUID()}`;
  const nonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  const state = Crypto.randomUUID();
  // Ask for no extra Apple profile fields. The existing Firebase provider keeps the account identifier.
  const result = await Apple.signInAsync({ nonce, state });
  if (result.state !== state || !result.identityToken) throw new AccountIssue('provider');
  return {
    credential: new OAuthProvider('apple.com').credential({ idToken: result.identityToken, rawNonce }),
    authorizationCode: result.authorizationCode,
  };
}

async function googleCredential() {
  const scheme = googleClient.split('.').reverse().join('.');
  const redirectUri = `${scheme}:/oauth2redirect`;
  const request = await AuthSession.loadAsync({
    clientId: googleClient, redirectUri, responseType: AuthSession.ResponseType.Code,
    scopes: ['openid', 'email'], usePKCE: true,
    extraParams: { prompt: 'select_account' },
  }, googleDiscovery);
  const result = await request.promptAsync(googleDiscovery);
  if (result.type === 'cancel' || result.type === 'dismiss') throw new AccountIssue('cancelled');
  if (result.type === 'error') {
    const code = result.error?.code ?? result.params.error;
    if (['invalid_client', 'unauthorized_client', 'redirect_uri_mismatch', 'invalid_request'].includes(code ?? '')) {
      throw new AccountIssue('oauth-configuration');
    }
    throw new AccountIssue('provider');
  }
  if (result.type !== 'success' || !result.params.code || !request.codeVerifier || result.params.state !== request.state) throw new AccountIssue('provider');
  const token = await AuthSession.exchangeCodeAsync({
    clientId: googleClient, redirectUri, code: result.params.code,
    extraParams: { code_verifier: request.codeVerifier },
  }, googleDiscovery);
  if (!token.idToken) throw new AccountIssue('provider');
  return GoogleAuthProvider.credential(token.idToken);
}

export async function signInWithProvider(provider: 'apple' | 'google') {
  const auth = await getAccountAuth();
  const credential = provider === 'apple' ? (await appleCredential()).credential : await googleCredential();
  return signInWithCredential(auth, credential);
}

async function revokeApple(user: User, code: string) {
  const key = firebaseConfig.apiKey;
  if (!key) throw new AccountIssue('unavailable');
  // Mirrors Firebase's iOS Auth revokeToken(withAuthorizationCode:) request.
  // This is a native Apple code; it does not have a web OAuth redirectUri.
  await networkRequest(async signal => {
    const idToken = await user.getIdToken(true);
    checkNetworkSignal(signal);
    const response = await fetch(`https://identitytoolkit.googleapis.com/v2/accounts:revokeToken?key=${encodeURIComponent(key)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ providerId: 'apple.com', tokenType: '3', token: code, idToken, ...(user.tenantId ? { tenantId: user.tenantId } : {}) }),
      signal,
    });
    if (!response.ok) throw new AccountIssue('apple-revoke');
  });
}

export async function deleteAccount(user: User) {
  const providers = new Set(user.providerData.map(item => item.providerId));
  if (providers.has('apple.com')) {
    const { credential, authorizationCode } = await appleCredential();
    if (!authorizationCode) throw new AccountIssue('provider');
    await reauthenticateWithCredential(user, credential);
    await cleanupCloudAccount(user, firebaseConfig.projectId);
    await revokeApple(user, authorizationCode);
  } else if (providers.has('google.com')) {
    await reauthenticateWithCredential(user, await googleCredential());
    await cleanupCloudAccount(user, firebaseConfig.projectId);
  } else {
    throw new AccountIssue('unsupported');
  }
  await deleteUser(user);
}
