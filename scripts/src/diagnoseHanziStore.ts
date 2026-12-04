import { getUncachableRevenueCatClient } from "./revenueCatClient";

// Read-only inspection of provider configuration, separate from provisioning.
const project = process.env.REVENUECAT_PROJECT_ID;
if (!project) throw new Error("RevenueCat project is not configured");
const client = await getUncachableRevenueCatClient();
async function get(url: string) {
  const r = await client.get<{ 200: Record<string, any> }>({ url });
  if (r.error || !r.data) throw new Error(`RevenueCat read failed: ${r.response?.status ?? 'unavailable'} ${JSON.stringify(r.error)}`);
  return r.data;
}
const base = `/projects/${encodeURIComponent(project)}`;
const apps = await get(`${base}/apps?limit=100`);
const products = await get(`${base}/products?limit=100`);
const offerings = await get(`${base}/offerings?limit=100`);
console.log(JSON.stringify({
  apps: apps.items?.map((a: any) => ({ id: a.id, name: a.name, type: a.type, app_store: a.app_store })),
  products: products.items,
  offerings: offerings.items,
}, null, 2));
for (const offering of offerings.items ?? []) {
  const packages = await get(`${base}/offerings/${offering.id}/packages?limit=100&expand=items.product`);
  console.log(JSON.stringify({ offering: offering.lookup_key, packages }, null, 2));
}
for (const p of products.items ?? []) {
  if (p.store_identifier === 'space.kinzhal.hanzipath.pro.monthly' || p.store_identifier === 'space.kinzhal.hanzipath.pro.yearly') {
    console.log(JSON.stringify({ product: p.store_identifier, store: await get(`${base}/products/${p.id}/store_state`) }, null, 2));
  }
}
