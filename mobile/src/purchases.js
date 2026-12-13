// Hanzi Path – in-app purchases via RevenueCat (StoreKit on iOS).
// Pro is granted ONLY by the RevenueCat entitlement "pro", which RevenueCat verifies with Apple
// (purchases, renewals, cancellations, refunds, family sharing). Nothing on the device can fake it.
import Purchases, { LOG_LEVEL, PRODUCT_CATEGORY, INTRO_ELIGIBILITY_STATUS } from 'react-native-purchases';
import { AppState } from 'react-native';

// RevenueCat → Project → API keys → "App Store" public SDK key (starts with appl_). Safe to ship in the app.
export const RC_IOS_KEY = 'appl_kQKaJfuHunhggZzFZKaaHmyHGiF';
export const ENTITLEMENT = 'pro';

// Web sku → App Store Connect product ID (must match exactly).
export const SKU = {
  pro_monthly: 'space.kinzhal.hanzipath.pro.monthly.v2',
  pro_yearly: 'space.kinzhal.hanzipath.pro.yearly.v2',
  pro_lifetime: 'space.kinzhal.hanzipath.pro.lifetime',
  // seasonal sale: a second yearly product in the same subscription group at a lower price (shown only during a sale)
  pro_yearly_sale: 'space.kinzhal.hanzipath.pro.yearly.sale',
  coins_c1: 'space.kinzhal.hanzipath.coins.600',
  coins_c2: 'space.kinzhal.hanzipath.coins.1500',
  coins_c3: 'space.kinzhal.hanzipath.coins.3500',
};
// Web price keys used by the paywall and shop.
const PRICE_KEY = { pro_monthly: 'monthly', pro_yearly: 'yearly', pro_lifetime: 'lifetime', pro_yearly_sale: 'yearlySale', coins_c1: 'c1', coins_c2: 'c2', coins_c3: 'c3' };

const products = {};     // App Store product id → StoreProduct
let configured = false;
let pricesCb = null;     // onPrices from initPurchases, reused by refreshPrices()
let loading = null;      // in-flight price load (no duplicate StoreKit calls)
export let lastPriceError = null;   // why prices are missing (shown in logs / sent to the page)

const keyOk = () => /^appl_[A-Za-z0-9]{10,}$/.test(RC_IOS_KEY);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const isPro = (info) => !!info?.entitlements?.active?.[ENTITLEMENT];

/** Call once at app start. onPro(active) fires now and whenever the entitlement changes. */
export async function initPurchases({ onPro, onPrices }) {
  if (configured) return;
  pricesCb = onPrices;
  // A placeholder key makes RevenueCat fail silently and the paywall shows "price unavailable". Never configure with it.
  if (!keyOk()) {
    lastPriceError = 'rc_key_missing';
    console.warn('[purchases] RC_IOS_KEY is not set – prices and purchases are disabled');
    onPrices({ prices: {}, trial: false, error: lastPriceError });
    return;
  }
  if (__DEV__) Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  Purchases.configure({ apiKey: RC_IOS_KEY });
  configured = true;
  Purchases.addCustomerInfoUpdateListener((info) => onPro(isPro(info)));
  try { onPro(isPro(await Purchases.getCustomerInfo())); } catch {}
  await refreshPrices();
  // Weak network at launch is common: reload prices each time the app returns to the foreground until they arrive.
  AppState.addEventListener('change', (st) => { if (st === 'active' && !Object.keys(products).length) refreshPrices(); });
}

/** Loads prices with retries (1s, 3s, 8s) and pushes them to the page. Safe to call any time. */
export async function refreshPrices() {
  if (!configured) return { ok: false, error: lastPriceError || 'not_configured' };
  if (loading) return loading;
  loading = (async () => {
    for (const wait of [0, 1000, 3000, 8000]) {
      if (wait) await sleep(wait);
      try {
        const r = await loadPrices();
        if (Object.keys(r.prices).length) { lastPriceError = null; pricesCb && pricesCb(r); return { ok: true }; }
        lastPriceError = 'no_products';   // StoreKit answered but returned none of our product IDs
      } catch (e) { lastPriceError = String(e?.code || e?.message || e); }
    }
    console.warn('[purchases] prices unavailable:', lastPriceError);
    pricesCb && pricesCb({ prices: {}, trial: false, error: lastPriceError });
    return { ok: false, error: lastPriceError };
  })();
  try { return await loading; } finally { loading = null; }
}

async function loadPrices() {
  const subs = await Purchases.getProducts([SKU.pro_monthly, SKU.pro_yearly, SKU.pro_yearly_sale], PRODUCT_CATEGORY.SUBSCRIPTION);
  const other = await Purchases.getProducts([SKU.coins_c1, SKU.coins_c2, SKU.coins_c3], PRODUCT_CATEGORY.NON_SUBSCRIPTION);
  const prices = {};
  for (const p of [...subs, ...other]) {
    products[p.identifier] = p;
    const web = Object.keys(SKU).find((k) => SKU[k] === p.identifier);
    if (web) prices[PRICE_KEY[web]] = p.priceString;          // localized, e.g. "179.99 ر.س"
    if (p.identifier === SKU.pro_yearly && p.pricePerMonthString) prices.yearlyPm = p.pricePerMonthString;
  }
  // Free trial only for people who never had one (Apple rule) – the paywall hides the trial text otherwise.
  let trial = true;
  try {
    const el = await Purchases.checkTrialOrIntroductoryPriceEligibility([SKU.pro_yearly]);
    trial = el[SKU.pro_yearly]?.status !== INTRO_ELIGIBILITY_STATUS.INTRO_ELIGIBILITY_STATUS_INELIGIBLE;
  } catch {}
  return { prices, trial };
}

/** sku is the web id, e.g. "pro_yearly" or "coins_c2". */
export async function buy(sku) {
  const id = SKU[sku];
  if (!id) return { ok: false, error: 'unknown_sku' };
  let product = products[id];
  if (!configured) return { ok: false, error: lastPriceError || 'not_configured' };
  if (!product) { await refreshPrices(); product = products[id]; }
  if (!product) return { ok: false, error: 'product_unavailable', reason: lastPriceError };
  try {
    const { customerInfo } = await Purchases.purchaseStoreProduct(product);
    return { ok: true, active: isPro(customerInfo), sku };
  } catch (e) {
    if (e.userCancelled) return { ok: false, cancelled: true };
    return { ok: false, error: String(e.message || e), code: e.code };
  }
}

export async function restore() {
  if (!configured) return { ok: false, error: lastPriceError || 'not_configured' };
  try { const info = await Purchases.restorePurchases(); return { ok: true, active: isPro(info) }; }
  catch (e) { return { ok: false, error: String(e.message || e) }; }
}

/** Ties purchases to the Firebase account so Pro follows the learner to a new phone. */
export async function linkUser(uid) {
  if (!configured) return;
  try {
    if (uid) await Purchases.logIn(uid);
    else if (!(await Purchases.isAnonymous())) await Purchases.logOut();
  } catch {}
}
