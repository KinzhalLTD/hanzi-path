import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  createProduct, getProductStoreState, setProductStoreState, getProductStoreStateOperation,
  type App, type Product, type GetProductStoreStateResponse,
  type SetProductStoreStateData,
} from "@replit/revenuecat-sdk";
import { getUncachableRevenueCatClient } from "./revenueCatClient";

// Publisher approved these new identifiers after Apple rejected the originals.
// Preserve original products/entitlements. Do not switch checkout until BOTH
// exact Apple prices are verified. No Arabic, sale, coin or submission changes.
const approved = [
  { sku: "space.kinzhal.hanzipath.pro.monthly.v2", title: "Hanzi Path Pro Monthly v2",
    duration: "ONE_MONTH", micros: 37_490_000, ar: "مسار هانزي Pro شهري", zh: "汉字之路 Pro 月度订阅" },
  { sku: "space.kinzhal.hanzipath.pro.yearly.v2", title: "Hanzi Path Pro Yearly v2",
    duration: "ONE_YEAR", micros: 337_050_000, ar: "مسار هانزي Pro سنوي", zh: "汉字之路 Pro 年度订阅" },
] as const;
const project = process.env.REVENUECAT_PROJECT_ID;
assert(project, "Selected RevenueCat project is required");
const client = await getUncachableRevenueCatClient();
const base = `/projects/${encodeURIComponent(project)}`;
const apply = process.argv.includes("--apply-approved-chinese");
const audit: unknown[] = [];
const auditDir = resolve(import.meta.dirname, "../../generated-artifacts/hanzi-chinese-apple-v2");
const auditFile = resolve(auditDir, `${apply ? "apply" : "inspect"}-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
async function record(event: unknown) {
  audit.push(event);
  await mkdir(auditDir, { recursive: true });
  await writeFile(auditFile, JSON.stringify(audit, null, 2));
  console.log(JSON.stringify(event, null, 2));
}
async function all<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let next: string | null = path + "?limit=100";
  while (next) {
    const url: string = next.replace(/^\/v2(?=\/)/, "");
    const page = await client.get<{ 200: { items: T[]; next_page?: string | null } }>({
      url,
    });
    assert(page.data && !page.error, `Read failed: ${page.response?.status ?? "unavailable"}`);
    items.push(...page.data.items);
    next = page.data.next_page ?? null;
  }
  return items;
}
async function state(product: Product) {
  const r = await getProductStoreState({ client, path: { project_id: project!, product_id: product.id } });
  assert(r.data && !r.error, `Store read failed: ${JSON.stringify(r.error)}`);
  return r.data;
}
async function update(product: Product, body: SetProductStoreStateData["body"]) {
  const path = { project_id: project!, product_id: product.id };
  const r = await setProductStoreState({ client, path, body });
  await record({ sku: product.store_identifier, request: body, accepted: r.data, error: r.error });
  assert(r.data && !r.error, "Apple setup request failed; no alternate price will be used");
  const operation = r.data.operation_id;
  for (let attempt = 0; attempt < 30; attempt++) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const result = await getProductStoreStateOperation({ client, path: { ...path, operation_id: operation } });
    assert(result.data && !result.error, "Cannot read operation result; inspect the recorded operation before retrying");
    if (result.data.status === "pending" || result.data.status === "running") continue;
    await record({ sku: product.store_identifier, result: result.data });
    assert.equal(result.data.status, "succeeded", `Apple setup stopped: ${result.data.error_message ?? "operation failed"}`);
    return;
  }
  throw new Error("Apple setup still pending; inspect the recorded operation before retrying");
}
function exactPrice(snapshot: GetProductStoreStateResponse, micros: number) {
  const common = snapshot.common as {
    pricing?: { territory_prices?: Record<string, { amount_micros?: number; currency?: string }> };
  };
  // The desired-state API accepts Apple's SAU code but normalizes readback to SA.
  const prices = common?.pricing?.territory_prices;
  const price = prices?.SA ?? prices?.SAU;
  return price?.currency === "SAR" && price.amount_micros === micros;
}
function unpricedDraft(snapshot: GetProductStoreStateResponse, title: string) {
  const common = snapshot.common as {
    title?: string; pricing?: { territory_prices?: Record<string, unknown> };
  };
  return snapshot.store_status?.raw_store_status === "MISSING_METADATA"
    && common.title === title && !Object.keys(common.pricing?.territory_prices ?? {}).length;
}

try {
  const apps = await all<App>(`${base}/apps`);
  const apple = apps.find(app => app.type === "app_store" && app.app_store.bundle_id === "app.replit.hanzipath");
  assert(apple?.type === "app_store", "Matching Hanzi Path Apple app is required");
  assert(apple.app_store.app_store_connect_api_key_configured, "Apple connection is not configured");
  const products = await all<Product>(`${base}/products`);
  const selected: { plan: typeof approved[number]; product: Product }[] = [];
  for (const plan of approved) {
    const matches: Product[] = products.filter(p => p.app_id === apple.id && p.store_identifier === plan.sku);
    assert(matches.length <= 1, `Duplicate products found for ${plan.sku}`);
    let product: Product | undefined = matches[0];
    if (!product) {
      if (!apply) { await record({ sku: plan.sku, action: "would-create-new-subscription" }); continue; }
      const created: { data?: Product; error?: unknown } = await createProduct({ client, path: { project_id: project }, body: {
        app_id: apple.id, store_identifier: plan.sku, type: "subscription",
        display_name: `${plan.title} — Chinese iOS`, title: plan.title,
      } });
      assert(created.data && !created.error, `New RevenueCat product creation failed: ${JSON.stringify(created.error)}`);
      product = created.data;
      await record({ createdProduct: { id: product.id, sku: product.store_identifier, appId: product.app_id } });
    }
    assert(product, `No product resolved for ${plan.sku}`);
    assert.equal(product.type, "subscription");
    assert.equal(product.app_id, apple.id);
    assert.equal(product.store_identifier, plan.sku);
    selected.push({ plan, product });
  }
  await record({ mode: apply ? "approved-apply" : "read-only", bundleId: apple.app_store.bundle_id,
    scope: approved.map(p => ({ sku: p.sku, micros: p.micros, currency: "SAR", duration: p.duration })) });

  for (const { plan, product } of selected) {
    const before = await state(product);
    await record({ sku: plan.sku, before });
    if (!apply) continue;
    if (before.store_status?.status !== "not_found" && !unpricedDraft(before, plan.title)) {
      // Do not overwrite an existing price or schedule price changes.
      assert(exactPrice(before, plan.micros), `Existing Apple price differs or cannot be verified for ${plan.sku}; approval required`);
      continue;
    }
    await update(product, {
      store: "app_store",
      common: {
        title: plan.title, duration: plan.duration,
        localizations: {
          "en-US": { name: plan.title.replace(/ v2$/, ""), description: "HSK 2–6 lessons and advanced grammar." },
          "ar-SA": { name: plan.ar, description: "دروس HSK 2–6 والقواعد المتقدمة" },
          "zh-Hans": { name: plan.zh, description: "HSK 2–6课程及进阶语法" },
        },
        pricing: { territory_prices: { SAU: { amount_micros: plan.micros, currency: "SAR" } } },
        // Apple refuses pricing without a selected storefront. These are
        // unsubmitted drafts and are NOT wired into the current offering/app.
        // No checkout switch is allowed before BOTH prices are read back.
        availability: { territories: { SAU: true }, available_in_new_territories: false },
      },
      store_state: { subscription_group_name: "Hanzi Path Pro" },
    });
    const after = await state(product);
    await record({ sku: plan.sku, after });
    if (!exactPrice(after, plan.micros)) {
      await update(product, { store: "app_store", common: {
        availability: { territories: { SAU: false }, available_in_new_territories: false },
      } });
      throw new Error(`Apple did not return the approved exact price for ${plan.sku}; storefront disabled and checkout unchanged`);
    }
  }
  if (apply) {
    // These checks only verify preparation; this script never switches packages
    // or client checkout, and never submits a subscription for Apple review.
    for (const { plan, product } of selected) {
      const final = await state(product);
      assert(exactPrice(final, plan.micros), `Price verification failed for ${plan.sku}`);
      await record({ sku: plan.sku, final });
    }
  }
} catch (error) {
  await record({ stopped: error instanceof Error ? error.message : String(error) });
  process.exitCode = 1;
}
