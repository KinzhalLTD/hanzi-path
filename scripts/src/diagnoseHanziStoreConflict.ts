import assert from "node:assert/strict";
import { getUncachableRevenueCatClient } from "./revenueCatClient";

const project = process.env.REVENUECAT_PROJECT_ID;
assert(project, "RevenueCat project is required");
const client = await getUncachableRevenueCatClient();
async function get(url: string) {
  const result = await client.get<{ 200: Record<string, any> }>({ url });
  if (result.response?.status === 404) return { missing: true };
  assert(result.data && !result.error, `Read failed: ${result.response?.status} ${JSON.stringify(result.error)}`);
  return result.data;
}
const base = `/projects/${project}`;
const { items: offerings } = await get(`${base}/offerings?limit=100`);
const current = offerings.find((o: any) => o.is_current);
assert(current, "Current offering is required");
const { items: packages } = await get(`${base}/offerings/${current.id}/packages?limit=100&expand=items.product`);
const products = packages.flatMap((p: any) => p.products?.items?.map((i: any) => i.product) ?? [])
  .filter((p: any) => /^space\.kinzhal\.hanzipath\.pro\.(monthly|yearly)(\.v2)?$/.test(p.store_identifier));
for (const appId of new Set(products.map((p: any) => p.app_id))) {
  const app = await get(`${base}/apps/${appId}`);
  console.log(JSON.stringify({ app: { id: appId, missing: app.missing, name: app.name, type: app.type,
    bundle: app.app_store?.bundle_id,
    appStoreFieldNames: Object.keys(app.app_store ?? {}),
    appleApiConfigured: app.app_store?.app_store_connect_api_key_configured,
    subscriptionKeyConfigured: app.app_store?.subscription_key_configured } }, null, 2));
}
for (const p of products) {
  const store = await get(`${base}/products/${p.id}/store_state`);
  console.log(JSON.stringify({ id: p.id, appId: p.app_id, sku: p.store_identifier,
    state: {
      group: store.store_state?.subscription_group_name,
      status: store.store_status,
      saudiPrice: store.common?.pricing?.territory_prices?.SA ?? store.common?.pricing?.territory_prices?.SAU,
      storeStateFieldNames: Object.keys(store.store_state ?? {}),
    } }, null, 2));
}
