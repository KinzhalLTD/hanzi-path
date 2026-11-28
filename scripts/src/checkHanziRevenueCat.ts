import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { getUncachableRevenueCatClient } from "./revenueCatClient";
import { hanziReleaseCatalog, hanziReleaseOffering } from "./hanziReleaseCatalog";
import type { App, Entitlement, Offering, Package, Product } from "@replit/revenuecat-sdk";

// Read-only verification, deliberately separate from the preparation script.
const projectId = process.env.REVENUECAT_PROJECT_ID;
const sourceDir = process.env.HANZI_RELEASE_DIR;
if (!projectId || !sourceDir) throw new Error("Selected project and isolated release directory are required");
const client = await getUncachableRevenueCatClient();
async function all<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let next: string | null = path + "?limit=100";
  while (next) {
    const pageUrl: string = next.replace(/^\/v2(?=\/)/, "");
    const response = await client.get<{ 200: { items: T[]; next_page?: string | null } }>({
      url: pageUrl,
    });
    if (response.error || !response.data) throw new Error(`Catalog read failed: HTTP ${response.response?.status ?? "unavailable"}`);
    items.push(...response.data.items);
    next = response.data.next_page || null;
  }
  return items;
}
const base = `/projects/${encodeURIComponent(projectId)}`;
const apps = await all<App>(`${base}/apps`);
const ios = apps.find((a) => a.id === process.env.REVENUECAT_APPLE_APP_STORE_APP_ID);
assert(ios?.type === "app_store", "Selected iOS app exists");
assert.equal(ios.app_store.bundle_id, "space.kinzhal.hanzipath");
const iosId: string = ios.id;
const bundleId: string = ios.app_store.bundle_id;
const offerings = await all<Offering>(`${base}/offerings`);
const offering = offerings.find((o) => o.lookup_key === hanziReleaseOffering);
assert(offering?.is_current, "Release offering is current");
const packages = await all<Package>(`${base}/offerings/${offering.id}/packages`);
assert.equal(packages.length, hanziReleaseCatalog.length, "Exactly six release packages");
const products = await all<Product>(`${base}/products`);
const entitlements = await all<Entitlement>(`${base}/entitlements`);
const pro = entitlements.find((e) => e.lookup_key === "pro");
assert(pro, "Exact pro entitlement exists");
const grants = await all<Product>(`${base}/entitlements/${pro.id}/products`);
assert.equal(grants.length, 3, "Only three subscriptions grant Pro");
for (const entry of hanziReleaseCatalog) {
  const storeId: string = `${bundleId}.${entry.suffix}`;
  const product: Product | undefined = products.find((p: Product): boolean => p.app_id === iosId && p.store_identifier === storeId);
  assert(product, `iOS product exists: ${entry.key}`);
  assert.equal(product.type, entry.type);
  const pkg = packages.find((p) => p.lookup_key === entry.packageKey);
  assert(pkg, `Package exists: ${entry.key}`);
  const attached = await all<{ product: Product }>(`${base}/packages/${pkg.id}/products`);
  assert.equal(attached.length, 1, "Only the release iOS product is attached");
  assert.equal(attached[0].product.id, product.id);
  assert.equal(grants.some((p) => p.id === product.id), entry.type === "subscription");
}
assert(grants.every((p) => !p.store_identifier.includes("lifetime") && p.type === "subscription"));
const publicKeys = await all<{ key: string }>(`${base}/apps/${ios.id}/public_api_keys`);
assert(publicKeys.some((p) => p.key === process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY), "Public SDK key belongs to selected iOS app");
const native = await readFile(resolve(sourceDir, "mobile/src/purchases.js"), "utf8");
assert(native.includes("process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY"));
assert(native.includes("Purchases.getOfferings()") && native.includes("Purchases.purchasePackage("));
const report = {
  verifiedAt: new Date().toISOString(), projectId, iosAppId: ios.id,
  bundleId: ios.app_store.bundle_id, entitlement: pro.lookup_key,
  currentOffering: offering.lookup_key, packagesVerified: packages.length,
  proSubscriptionsVerified: grants.length, noLifetimeInReleaseOffering: true,
  consumablesGrantPro: false, publicSdkKeyMatchesIosApp: true,
  appStoreConnectKeyConfigured: ios.app_store.app_store_connect_api_key_configured,
  inAppPurchaseKeyConfigured: ios.app_store.subscription_key_configured,
  appleProductsOrPricesWritten: false, actualPurchaseTested: false,
  note: "Legacy Test Store records are preserved and are not sold by the iOS release offering. No customers were transferred between projects.",
};
await writeFile(resolve(sourceDir, "../revenuecat", projectId, "verification.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
