import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

type AdOutcome = 'earned' | 'dismissed' | 'unavailable';
type PrivacyOutcome = 'opened' | 'not-required' | 'unavailable';
type PrepareOutcome = 'ready' | 'unavailable';
type RewardedModule = {
  testOnly: boolean;
  prepareRewarded(): Promise<PrepareOutcome>;
  showRewarded(): Promise<AdOutcome>;
  openPrivacyOptions(): Promise<PrivacyOutcome>;
};

// An opt-in signed build can supply the separate test-only adapter. Stock Expo
// Go, Android, and the web preview must not make requests or show an offer.
const adapter = Platform.OS === 'ios' && process.env.EXPO_PUBLIC_HANZI_REWARDED_TEST_MODE === 'true'
  ? requireOptionalNativeModule<RewardedModule>('HanziRewardedAds')
  : null;
export const canOfferRewardedAds = adapter?.testOnly === true
  && typeof adapter.prepareRewarded === 'function' && typeof adapter.showRewarded === 'function'
  && typeof adapter.openPrivacyOptions === 'function';
let busy = false;

async function withAdapter<T extends string>(action: (module: RewardedModule) => Promise<T>): Promise<T | 'unavailable'> {
  if (!canOfferRewardedAds || !adapter || busy) return 'unavailable';
  busy = true;
  try {
    return await action(adapter);
  } catch {
    return 'unavailable';
  } finally {
    busy = false;
  }
}

export async function showRewardedAd(): Promise<AdOutcome> {
  const result = await withAdapter(module => module.showRewarded());
  return result === 'earned' || result === 'dismissed' ? result : 'unavailable';
}

export async function prepareRewardedAd(): Promise<PrepareOutcome> {
  return await withAdapter(module => module.prepareRewarded()) === 'ready' ? 'ready' : 'unavailable';
}

export async function openAdPrivacyOptions(): Promise<PrivacyOutcome> {
  const result = await withAdapter(module => module.openPrivacyOptions());
  return result === 'opened' || result === 'not-required' ? result : 'unavailable';
}
