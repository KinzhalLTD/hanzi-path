import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import type PurchasesSDK from 'react-native-purchases';
import type { CustomerInfo, PurchasesPackage, PurchasesStoreProduct } from 'react-native-purchases';
import { IntegrationIssue, MONTHLY_PRODUCT, YEARLY_PRODUCT } from './policy';
import { breadcrumb } from '../components/diagnostics';
import { ARABIC_TERMS, arabicSeparationReady, courseEntitlements, type ProCourse } from './course-billing';

export type ProPlan = 'monthly' | 'yearly';
type StorePlan = { status: 'ready' | 'unavailable'; price?: string; amount?: number; currency?: string; reason?: string };
type CourseBilling = { status: 'loading' | 'ready' | 'unavailable'; active: boolean; price?: string; reason?: string; diagnostic?: string; plans?: Record<ProPlan, StorePlan> };
export type Billing = CourseBilling & { arabic?: CourseBilling & { source?: string; checkoutEnabled?: boolean } };
type OwnedBilling = Billing & { owner: string | null };
let state: OwnedBilling = { status: 'loading', active: false, owner: null,
  arabic: { status: 'loading', active: false, checkoutEnabled: false } };
const listeners = new Set<(value: OwnedBilling) => void>();
let configured = false, start: Promise<void> | undefined;
let Purchases: typeof PurchasesSDK;
let paymentPendingCode: string | number | undefined;
const packages: Partial<Record<ProPlan, PurchasesPackage>> = {};
const storeProducts: Partial<Record<ProPlan, PurchasesStoreProduct>> = {};
const arabicPackages: Partial<Record<ProPlan, PurchasesPackage>> = {};

function describeError(stage: string, error: unknown): string {
  const code = error && typeof error === 'object' && 'code' in error && (typeof error.code === 'string' || typeof error.code === 'number')
    ? `[${error.code}] ` : '';
  const msg = error instanceof Error ? error.message
    : error && typeof error === 'object' && 'message' in error && typeof error.message === 'string' ? error.message
    : String(error ?? 'unknown');
  return `${stage}: ${code}${msg.replace(/\s+/g, ' ').trim().slice(0, 140)}`;
}
// Product identifiers and expected billing periods. Display prices and checkout
// amounts always come as-is from the current Apple/RevenueCat offering.
const terms = {
  monthly: { product: MONTHLY_PRODUCT, period: 'P1M' },
  yearly: { product: YEARLY_PRODUCT, period: 'P1Y' },
} as const;
let customerKnown = false;
let linkedOwner: string | null | undefined;
let identityReady = false;
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(task: () => Promise<T>) {
  const next = queue.then(task);
  queue = next.catch(() => {});
  return next;
}
function publish(patch: Partial<OwnedBilling>) {
  state = { ...state, ...patch };
  for (const listener of listeners) {
    try { listener(state); } catch { /* One listener must not stop billing updates. */ }
  }
}
function applyCustomer(info: CustomerInfo) {
  // Honor existing verified Pro entitlements, including legacy subscriptions.
  // Both approved terms grant the same entitlement; never infer access from SKU.
  customerKnown = true;
  const access = courseEntitlements(info);
  publish({ active: access.chinese, arabic: { ...state.arabic,
    status: state.arabic?.status ?? 'loading', active: access.arabic,
    source: access.source, checkoutEnabled: access.separated } });
}
async function prices() {
  if (!customerKnown) throw new IntegrationIssue('store-unavailable');
  let offerings: Awaited<ReturnType<typeof Purchases.getOfferings>> | undefined;
  let offeringsError: unknown;
  try {
    offerings = await Purchases.getOfferings();
  } catch (error) {
    offeringsError = error;
    breadcrumb(describeError('offerings', error));
  }
  const offering = offerings?.current;
  const namedChinese = offerings?.all?.hanzi_path_chinese_v2;
  const allPackages = [
    ...(offering?.availablePackages ?? []),
    ...(namedChinese?.availablePackages ?? []),
    ...Object.values(offerings?.all ?? {}).flatMap(o => o?.availablePackages ?? []),
  ];
  // Direct StoreKit fallback if RevenueCat offerings failed or omitted either SKU.
  let directProducts: PurchasesStoreProduct[] = [];
  const needDirect = (['monthly', 'yearly'] as const).some(key => !allPackages.some(p => p.product.identifier === terms[key].product));
  if (needDirect && typeof Purchases.getProducts === 'function') {
    try {
      directProducts = await Purchases.getProducts([MONTHLY_PRODUCT, YEARLY_PRODUCT]);
    } catch (error) {
      breadcrumb(describeError('products', error));
    }
  }
  if (offeringsError && !directProducts.length) throw offeringsError;
  delete packages.monthly; delete packages.yearly;
  delete storeProducts.monthly; delete storeProducts.yearly;
  const plans = {} as Record<ProPlan, StorePlan>;
  for (const key of ['monthly', 'yearly'] as const) {
    const term = terms[key];
    const pkg = offering?.availablePackages.find(p => p.product.identifier === term.product)
      ?? namedChinese?.availablePackages.find(p => p.product.identifier === term.product)
      ?? allPackages.find(p => p.product.identifier === term.product);
    const direct = !pkg ? directProducts.find(p => p.identifier === term.product) : undefined;
    const product = pkg?.product ?? direct;
    const hasPrice = typeof product?.priceString === 'string' && product.priceString.trim().length > 0;
    const periodMismatch = !!product?.subscriptionPeriod && product.subscriptionPeriod !== term.period;
    const reason = !product || !hasPrice || periodMismatch ? 'product-unavailable'
      : product.introPrice ? 'trial-configuration'
      : undefined;
    const display = product && hasPrice && !periodMismatch
      ? { price: product.priceString, amount: product.price, currency: product.currencyCode } : {};
    if (!product || reason) plans[key] = { ...display, status: 'unavailable', reason: reason ?? 'product-unavailable' };
    else {
      plans[key] = { status: 'ready', price: product.priceString, amount: product.price, currency: product.currencyCode };
      if (pkg) packages[key] = pkg;
      else if (direct) storeProducts[key] = direct;
    }
  }
  const ready = Object.values(plans).some(plan => plan.status === 'ready');
  const diagnostic = ready ? undefined
    : offeringsError ? describeError('offerings', offeringsError)
    : `catalog: 0 matching SKUs (pkgs=${allPackages.length}, direct=${directProducts.length})`;
  publish({ status: ready ? 'ready' : 'unavailable', plans, price: plans.monthly.price,
    reason: ready ? undefined : plans.monthly.reason, diagnostic });
  delete arabicPackages.monthly; delete arabicPackages.yearly;
  const arabicPlans = {} as Record<ProPlan, StorePlan>;
  const enabled = arabicSeparationReady();
  // Arabic inventory is resolved by its named offering, never the Chinese
  // default/current offering or a package that happens to have a similar price.
  for (const key of ['monthly', 'yearly'] as const) {
    const term = ARABIC_TERMS[key];
    const pkg = enabled ? offerings?.all?.arabic?.availablePackages.find(p => p.product.identifier === term.product) : undefined;
    const hasPrice = typeof pkg?.product.priceString === 'string' && pkg.product.priceString.trim().length > 0;
    const periodMismatch = !!pkg?.product.subscriptionPeriod && pkg.product.subscriptionPeriod !== term.period;
    const reason = !enabled ? 'arabic-release-hold'
      : !pkg || !hasPrice || periodMismatch ? 'product-unavailable'
      : pkg.product.introPrice ? 'trial-configuration' : undefined;
    const display = pkg && hasPrice && !periodMismatch
      ? { price: pkg.product.priceString, amount: pkg.product.price, currency: pkg.product.currencyCode } : {};
    arabicPlans[key] = { ...display, status: reason ? 'unavailable' : 'ready', reason };
    if (pkg && !reason) arabicPackages[key] = pkg;
  }
  const arabicReady = Object.values(arabicPlans).some(plan => plan.status === 'ready');
  publish({ arabic: { ...state.arabic, active: state.arabic?.active === true,
    status: arabicReady ? 'ready' : 'unavailable', checkoutEnabled: enabled,
    plans: arabicPlans, reason: arabicReady ? undefined : arabicPlans.monthly.reason } });
}
export function subscribeBilling(listener: (value: OwnedBilling) => void) {
  listeners.add(listener); listener(state);
  return () => { listeners.delete(listener); };
}
export function billingSnapshot() { return state; }
export function startPurchases() {
  start ??= (async () => {
    const configKey = typeof Constants.expoConfig?.extra?.revenueCatIosApiKey === 'string'
      ? Constants.expoConfig.extra.revenueCatIosApiKey : '';
    const key = (process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?.trim() || configKey.trim());
    if (Platform.OS !== 'ios' || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
      publish({ status: 'unavailable', active: false, reason: 'signed-ios-required',
        arabic: { status: 'unavailable', active: false, checkoutEnabled: false, reason: 'signed-ios-required' } }); return;
    }
    if (!/^appl_[a-z0-9]{10,}$/i.test(key)) {
      publish({ status: 'unavailable', active: false, reason: 'purchase-configuration',
        arabic: { status: 'unavailable', active: false, checkoutEnabled: false, reason: 'purchase-configuration' } }); return;
    }
    try {
      // The SDK registers native event listeners during import. Keep that work
      // out of the game's eager module graph and inside this failure boundary.
      // Preview/unsupported builds must not load it, even in mock API mode.
      const sdk = await import('react-native-purchases');
      Purchases = sdk.default;
      paymentPendingCode = sdk.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR;
      // This API returns a Promise. A synchronous try/catch cannot contain a
      // rejected promise unless it is awaited.
      await Purchases.setLogLevel(sdk.LOG_LEVEL.ERROR);
      Purchases.configure({ apiKey: key });
      // configure() queues native work and returns void. Do not advertise a
      // configured controller until the native SDK acknowledges initialization.
      if (!await Purchases.isConfigured()) throw new IntegrationIssue('purchase-configuration');
      // Runs from a native StoreKit event; an exception here would close the app.
      Purchases.addCustomerInfoUpdateListener(info => {
        try { if (identityReady) applyCustomer(info); } catch { breadcrumb('purchase update ignored'); }
      });
      configured = true;
      breadcrumb('purchases ready');
      // The SDK can remember a DIFFERENT identified customer from a previous
      // session. Wait for Firebase (or an explicit guest) before reading access.
    } catch (error) {
      configured = false;
      start = undefined;
      const diagnostic = describeError('init', error);
      breadcrumb(`purchases unavailable: ${diagnostic}`);
      const reason = error instanceof IntegrationIssue ? error.code : 'store-unavailable';
      publish({ status: 'unavailable', active: false, reason, diagnostic,
        arabic: { status: 'unavailable', active: false, checkoutEnabled: false, reason } });
    }
  })();
  return start;
}
export async function linkPurchases(uid: string | null) {
  await startPurchases();
  if (!configured) {
    publish({ owner: uid });
    return;
  }
  return serial(async () => {
    if (linkedOwner !== uid || !identityReady) {
      identityReady = false;
      customerKnown = false;
      publish({ status: 'loading', active: false, price: undefined, plans: undefined,
        arabic: { status: 'loading', active: false, checkoutEnabled: false } });
      try {
        // Reopening offline as the already-linked owner must not require a new
        // network login before the SDK can return its cached CustomerInfo.
        if (uid) {
          if (await Purchases.getAppUserID() !== uid) await Purchases.logIn(uid);
        }
        else if (!await Purchases.isAnonymous()) await Purchases.logOut();
        state = { ...state, owner: uid };
        linkedOwner = uid;
        identityReady = true;
      } catch {
        publish({ owner: uid, status: 'unavailable', active: false, reason: 'purchase-identity',
          arabic: { status: 'unavailable', active: false, checkoutEnabled: false, reason: 'purchase-identity' } });
        return;
      }
    }
    // getCustomerInfo uses RevenueCat's supported native cache. Never persist a
    // home-grown active flag or turn a catalogue/network failure into revocation.
    try {
      applyCustomer(await Purchases.getCustomerInfo());
      await prices();
    } catch (error) {
      const diagnostic = describeError('refresh', error);
      breadcrumb(`store refresh failed: ${diagnostic}`);
      const reason = error instanceof IntegrationIssue ? error.code : 'store-unavailable';
      const keepLoadedPlans = state.status === 'ready' && !!state.plans && (!!packages.monthly || !!packages.yearly || !!storeProducts.monthly || !!storeProducts.yearly);
      publish({
        ...(keepLoadedPlans ? {} : { status: 'unavailable', reason, diagnostic }),
        arabic: { ...state.arabic, status: 'unavailable', active: state.arabic?.active === true, reason },
      });
    }
  });
}
export async function purchasePlan(plan: ProPlan, course: ProCourse = 'zh') {
  if (plan !== 'monthly' && plan !== 'yearly') throw new IntegrationIssue('product-unavailable');
  if (course !== 'zh' && course !== 'ar') throw new IntegrationIssue('product-unavailable');
  await startPurchases();
  return serial(async () => {
    if (!configured) throw new IntegrationIssue(state.reason ?? 'store-unavailable');
    if (!identityReady) throw new IntegrationIssue('purchase-identity');
    const active = () => course === 'ar' ? state.arabic?.active === true : state.active;
    if (active()) return { ok: true, active: true, alreadyActive: true };
    if (course === 'ar' && !arabicSeparationReady()) throw new IntegrationIssue('arabic-release-hold');
    await prices();
    const pkg = (course === 'ar' ? arabicPackages : packages)[plan];
    const direct = course === 'zh' ? storeProducts[plan] : undefined;
    const selectedBilling = course === 'ar' ? state.arabic : state;
    if (!pkg && !direct) throw new IntegrationIssue(selectedBilling?.plans?.[plan].reason ?? 'product-unavailable');
    try {
      const result = pkg ? await Purchases.purchasePackage(pkg) : await Purchases.purchaseStoreProduct(direct!);
      applyCustomer(result.customerInfo);
      return { ok: true, active: active() };
    } catch (error) {
      if (error && typeof error === 'object' && 'userCancelled' in error && error.userCancelled) return { ok: false, cancelled: true };
      if (error && typeof error === 'object' && 'code' in error && error.code === paymentPendingCode) {
        return { ok: false, pending: true, active: active() };
      }
      throw new IntegrationIssue('purchase-failed');
    }
  });
}
export const monthlyPurchase = () => purchasePlan('monthly');
export async function restorePurchases(course: ProCourse = 'zh') {
  if (course !== 'zh' && course !== 'ar') throw new IntegrationIssue('product-unavailable');
  await startPurchases();
  return serial(async () => {
    if (!configured) throw new IntegrationIssue(state.reason ?? 'store-unavailable');
    if (!identityReady) throw new IntegrationIssue('purchase-identity');
    try {
      applyCustomer(await Purchases.restorePurchases());
      return { ok: true, active: course === 'ar' ? state.arabic?.active === true : state.active,
        chineseActive: state.active, arabicActive: state.arabic?.active === true };
    } catch { throw new IntegrationIssue('restore-failed'); }
  });
}
