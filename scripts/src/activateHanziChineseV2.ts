import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  attachProductsToEntitlement, attachProductsToPackage, createOffering,
  createPackages, getProductStoreState, getProductStoreStateOperation,
  setProductStoreState, updateOffering, equalizeSubscriptionPrices,
  type App, type Product, type Entitlement, type Offering, type Package,
  type GetProductStoreStateOperationResponse,
} from "@replit/revenuecat-sdk";
import { getUncachableRevenueCatClient } from "./revenueCatClient";

// Approved Chinese-only migration. A new offering avoids modifying legacy
// packages or their stale app associations. Originals/renewal entitlements stay.
const plans = [
  { sku: "space.kinzhal.hanzipath.pro.monthly.v2", period: "ONE_MONTH", micros: 37_490_000, key: "$rc_monthly" },
  { sku: "space.kinzhal.hanzipath.pro.yearly.v2", period: "ONE_YEAR", micros: 339_000_000, key: "$rc_annual" },
] as const;
const project = process.env.REVENUECAT_PROJECT_ID;
assert(project, "RevenueCat project selection is required");
const client = await getUncachableRevenueCatClient();
const base = `/projects/${project}`;
const apply = process.argv.includes("--apply-approved-chinese");
const audit: unknown[] = [];
const dir = resolve(import.meta.dirname, "../../generated-artifacts/hanzi-chinese-apple-v2");
const output = resolve(dir, `activation-${Date.now()}.json`);
async function record(event: unknown) {
  audit.push(event);
  await mkdir(dir, { recursive: true });
  await writeFile(output, JSON.stringify(audit, null, 2));
  console.log(JSON.stringify(event, null, 2));
}
async function all<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let next: string | null = path + (path.includes("?") ? "&" : "?") + "limit=100";
  while (next) {
    const url: string = next.replace(/^\/v2(?=\/)/, "");
    const page = await client.get<{ 200: { items: T[]; next_page?: string | null } }>({ url });
    assert(page.data && !page.error, `Read failed: ${JSON.stringify(page.error)}`);
    items.push(...page.data.items);
    next = page.data.next_page ?? null;
  }
  return items;
}
async function readStore(product: Product, plan: typeof plans[number]) {
  const result = await getProductStoreState({ client, path: { project_id: project!, product_id: product.id } });
  assert(result.data && !result.error, `Cannot read Apple product: ${JSON.stringify(result.error)}`);
  const common = result.data.common as { duration?: string; pricing?: { territory_prices?: Record<string, { currency?: string; amount_micros?: number }> };
    availability?: { territories?: Record<string, boolean> } };
  const price = common.pricing?.territory_prices?.SA ?? common.pricing?.territory_prices?.SAU;
  assert.equal(price?.currency, "SAR");
  assert.equal(price?.amount_micros, plan.micros, `Unapproved actual Apple price for ${plan.sku}`);
  assert.equal(common.duration, plan.period);
  await record({ sku: plan.sku, store: result.data });
  return common;
}
async function waitForOperation(product: Product, operationId: string) {
  for (let attempt = 0; attempt < 30; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const op: { data?: GetProductStoreStateOperationResponse; error?: unknown } =
      await getProductStoreStateOperation({ client, path: {
        project_id: project!, product_id: product.id, operation_id: operationId,
      } });
    assert(op.data && !op.error, "Cannot confirm store operation");
    if (op.data.status === "pending" || op.data.status === "running") continue;
    assert.equal(op.data.status, "succeeded", op.data.error_message ?? "Store operation failed");
    return;
  }
  throw new Error("Store operation remains pending; inspect its result before retrying");
}
try {
  const apps = await all<App>(`${base}/apps`);
  const app = apps.find(a => a.type === "app_store" && a.app_store.bundle_id === "app.replit.hanzipath");
  assert(app?.type === "app_store", "Matching Apple app is required");
  const products = await all<Product>(`${base}/products`);
  const selected = plans.map(plan => {
    const found = products.filter(p => p.app_id === app.id && p.store_identifier === plan.sku);
    assert.equal(found.length, 1);
    return { plan, product: found[0] };
  });
  // Verify BOTH approved amounts before any external write.
  for (const { product, plan } of selected) await readStore(product, plan);
  const entitlements = await all<Entitlement>(`${base}/entitlements`);
  const pro = entitlements.find(e => e.lookup_key === "pro");
  assert(pro, "Keep the existing pro entitlement; never create a replacement");
  const originalGrants = await all<Product>(`${base}/entitlements/${pro.id}/products`);
  const offerings = await all<Offering>(`${base}/offerings`);
  await record({ mode: apply ? "approved-apply" : "read-only",
    originalEntitlementProducts: originalGrants.map(p => p.id),
    previousCurrent: offerings.find(o => o.is_current)?.lookup_key });
  if (apply) {
    const missing = selected.map(s => s.product.id).filter(id => !originalGrants.some(p => p.id === id));
    if (missing.length) {
      const r = await attachProductsToEntitlement({ client, path: { project_id: project, entitlement_id: pro.id },
        body: { product_ids: missing } });
      assert(!r.error, `Cannot attach replacement entitlement grants: ${JSON.stringify(r.error)}`);
    }
    const grants = await all<Product>(`${base}/entitlements/${pro.id}/products`);
    for (const id of [...originalGrants.map(p => p.id), ...selected.map(s => s.product.id)]) {
      assert(grants.some(p => p.id === id), "Legacy/new pro grant missing; do not switch checkout");
    }
    let offering: Offering | undefined = offerings.find(o => o.lookup_key === "hanzi_path_chinese_v2");
    if (!offering) {
      const r = await createOffering({ client, path: { project_id: project },
        body: { lookup_key: "hanzi_path_chinese_v2", display_name: "Hanzi Path Chinese Pro — verified Apple products" } });
      assert(r.data && !r.error, `Cannot create clean offering: ${JSON.stringify(r.error)}`);
      offering = r.data;
    }
    const packages = await all<Package>(`${base}/offerings/${offering.id}/packages?expand=items.product`);
    for (const [position, { plan, product }] of selected.entries()) {
      let pkg: Package | undefined = packages.find(p => p.lookup_key === plan.key);
      if (!pkg) {
        const r = await createPackages({ client, path: { project_id: project, offering_id: offering.id },
          body: { lookup_key: plan.key, display_name: position === 0 ? "Chinese Pro Monthly" : "Chinese Pro Yearly", position: position + 1 } });
        assert(r.data && !r.error, `Cannot create package: ${JSON.stringify(r.error)}`);
        pkg = r.data;
      }
      const associations = pkg.products?.items ?? [];
      assert(associations.every(i => i.product.id === product.id), "Unexpected association in replacement package");
      if (!associations.length) {
        const r = await attachProductsToPackage({ client, path: { project_id: project, package_id: pkg.id },
          body: { products: [{ product_id: product.id, eligibility_criteria: "all" }] } });
        assert(!r.error, `Cannot attach replacement package: ${JSON.stringify(r.error)}`);
      }
      // Enable only Saudi availability. No price change, global availability,
      // App Store submission or alteration of the original subscriptions.
      const path: { project_id: string; product_id: string } = { project_id: project, product_id: product.id };
      const r = await setProductStoreState({ client, path, body: {
        store: "app_store", common: { availability: { territories: { SAU: true }, available_in_new_territories: false } },
        store_state: { privacy_policy_url: "https://kinzhal.space/hanzipath/privacy.html",
          review_information: { notes: "Chinese Pro unlocks HSK 2–6 and advanced grammar. HSK 1 and core games remain free. No free trial. Use Restore purchases for existing subscribers. Arabic Pro is separate and is not offered by these products." } },
      } });
      assert(r.data && !r.error, `Cannot enable approved draft: ${JSON.stringify(r.error)}`);
      await waitForOperation(product, r.data.operation_id);
      const final = await readStore(product, plan);
      assert(final.availability?.territories?.SA ?? final.availability?.territories?.SAU, "Saudi availability not confirmed");
      if (Object.keys(final.pricing?.territory_prices ?? {}).length < 175) {
        // Apple requests price schedules for all territories even when the
        // product is sold only in Saudi Arabia. Fill missing schedule metadata
        // with Apple's own equalizations; do not enable any other territory.
        const equalized = await equalizeSubscriptionPrices({ client, path, body: {
          store: "app_store", base_territory: "SA",
        } });
        assert(equalized.data && !equalized.error, `Price metadata equalization failed: ${JSON.stringify(equalized.error)}`);
        await waitForOperation(product, equalized.data.operation_id);
        const complete = await readStore(product, plan);
        assert(Object.entries(complete.availability?.territories ?? {})
          .every(([territory, enabled]) => !enabled || territory === "SA" || territory === "SAU"),
        "Unexpected non-Saudi availability after metadata equalization");
      }
    }
    const verifiedPackages = await all<Package>(`${base}/offerings/${offering.id}/packages?expand=items.product`);
    assert.equal(verifiedPackages.length, 2, "The new offering must contain exactly the two approved packages");
    for (const { plan, product } of selected) {
      assert(verifiedPackages.find(p => p.lookup_key === plan.key)?.products?.items.some(i => i.product.id === product.id),
        "Package binding did not persist");
    }
    const current = await updateOffering({ client, path: { project_id: project, offering_id: offering.id }, body: { is_current: true } });
    assert(current.data?.is_current && !current.error, "Current-offering switch failed");
    await record({ currentOffering: current.data.lookup_key,
      legacyProductsPreserved: originalGrants.length, replacementProducts: selected.map(s => s.plan.sku) });
  }
} catch (error) {
  await record({ stopped: error instanceof Error ? error.message : String(error) });
  process.exitCode = 1;
}
