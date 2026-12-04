import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  getProductStoreState, setProductStoreState, getProductStoreStateOperation,
  type App, type Product, type GetProductStoreStateResponse,
  type SetProductStoreStateData,
} from "@replit/revenuecat-sdk";
import { getUncachableRevenueCatClient } from "./revenueCatClient";

// Explicitly approved scope: only these two existing RevenueCat products.
// No fallback price, Arabic product, sale SKU, coins, submission or purchase.
const approved = [
  { sku: "space.kinzhal.hanzipath.pro.monthly", title: "Hanzi Path Pro Monthly",
    duration: "ONE_MONTH", micros: 37_450_000, ar: "مسار هانزي Pro شهري", zh: "汉字之路 Pro 月度订阅" },
  { sku: "space.kinzhal.hanzipath.pro.yearly", title: "Hanzi Path Pro Yearly",
    duration: "ONE_YEAR", micros: 337_050_000, ar: "مسار هانزي Pro سنوي", zh: "汉字之路 Pro 年度订阅" },
] as const;
const project = process.env.REVENUECAT_PROJECT_ID;
assert(project, "Selected RevenueCat project is required");
const client = await getUncachableRevenueCatClient();
const base = `/projects/${encodeURIComponent(project)}`;
const apply = process.argv.includes("--apply-approved-chinese");
const audit: unknown[] = [];
const auditDir = resolve(import.meta.dirname, "../../generated-artifacts/hanzi-chinese-apple");
async function record(event: unknown) {
  audit.push(event);
  await mkdir(auditDir, { recursive: true });
  await writeFile(resolve(auditDir, "latest.json"), JSON.stringify(audit, null, 2));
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
  const price = common?.pricing?.territory_prices?.SAU;
  return price?.currency === "SAR" && price.amount_micros === micros;
}

try {
  const apps = await all<App>(`${base}/apps`);
  const apple = apps.find(app => app.type === "app_store" && app.app_store.bundle_id === "app.replit.hanzipath");
  assert(apple?.type === "app_store", "Matching Hanzi Path Apple app is required");
  assert(apple.app_store.app_store_connect_api_key_configured, "Apple connection is not configured");
  const products = await all<Product>(`${base}/products`);
  const selected = approved.map(plan => {
    const matches = products.filter(p => p.app_id === apple.id && p.store_identifier === plan.sku);
    assert.equal(matches.length, 1, `Expected exactly one existing product for ${plan.sku}`);
    assert.equal(matches[0].type, "subscription");
    return { plan, product: matches[0] };
  });
  await record({ mode: apply ? "approved-apply" : "read-only", bundleId: apple.app_store.bundle_id,
    scope: approved.map(p => ({ sku: p.sku, micros: p.micros, currency: "SAR", duration: p.duration })) });

  for (const { plan, product } of selected) {
    const before = await state(product);
    await record({ sku: plan.sku, before });
    if (!apply) continue;
    if (before.store_status?.status !== "not_found") {
      // Do not overwrite an existing price or schedule price changes.
      assert(exactPrice(before, plan.micros), `Existing Apple price differs or cannot be verified for ${plan.sku}; approval required`);
      continue;
    }
    await update(product, {
      store: "app_store",
      common: {
        title: plan.title, duration: plan.duration,
        localizations: {
          "en-US": { name: plan.title, description: "HSK 2–6 lessons and advanced grammar." },
          "ar-SA": { name: plan.ar, description: "دروس HSK 2–6 والقواعد المتقدمة" },
          "zh-Hans": { name: plan.zh, description: "HSK 2–6课程及进阶语法" },
        },
        pricing: { territory_prices: { SAU: { amount_micros: plan.micros, currency: "SAR" } } },
        // Keep unavailable until BOTH exact prices have been read back.
        availability: { territories: { SAU: false }, available_in_new_territories: false },
      },
      store_state: { subscription_group_name: "Hanzi Path Pro" },
    });
    const after = await state(product);
    await record({ sku: plan.sku, after });
    assert(exactPrice(after, plan.micros), `Apple did not return the approved exact price for ${plan.sku}; stopped before enabling availability`);
  }
  if (apply) {
    // Recheck both before changing availability. No worldwide price conversion.
    for (const { plan, product } of selected) {
      assert(exactPrice(await state(product), plan.micros), `Price verification failed for ${plan.sku}`);
    }
    for (const { plan, product } of selected) {
      await update(product, { store: "app_store", common: {
        availability: { territories: { SAU: true }, available_in_new_territories: false },
      } });
      await record({ sku: plan.sku, final: await state(product) });
    }
  }
} catch (error) {
  await record({ stopped: error instanceof Error ? error.message : String(error) });
  process.exitCode = 1;
}
