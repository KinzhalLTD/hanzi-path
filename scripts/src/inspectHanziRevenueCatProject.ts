import { getUncachableRevenueCatClient } from "./revenueCatClient";
import type { App, Entitlement, Offering, Product } from "@replit/revenuecat-sdk";

// Read-only inspection before changing a selected project's configuration.
const projectId = process.env.REVENUECAT_PROJECT_ID;
if (!projectId || !/^proj[a-z0-9]+$/.test(projectId)) {
  throw new Error("A RevenueCat project selection is required");
}
const client = await getUncachableRevenueCatClient();
async function all<T>(path: string): Promise<T[]> {
  const items: T[] = [];
  let next: string | null = path + "?limit=100";
  while (next) {
    const url: string = next.replace(/^\/v2(?=\/)/, "");
    const result = await client.get<{ 200: { items: T[]; next_page?: string | null } }>({ url });
    if (result.error || !result.data) {
      throw new Error(`RevenueCat inspection failed: HTTP ${result.response?.status ?? "unavailable"}`);
    }
    items.push(...result.data.items);
    next = result.data.next_page || null;
  }
  return items;
}
const projects = await all<{ id: string; name: string }>("/projects");
const project = projects.find((p) => p.id === projectId);
if (!project || project.name !== "Hanzi Path") throw new Error("Selected project is not Hanzi Path");
const base = `/projects/${encodeURIComponent(projectId)}`;
const apps = await all<App>(`${base}/apps`);
const products = await all<Product>(`${base}/products`);
const entitlements = await all<Entitlement>(`${base}/entitlements`);
const offerings = await all<Offering>(`${base}/offerings`);
const pro = entitlements.find((e) => e.lookup_key === "pro");
const proGrants = pro ? await all<Product>(`${base}/entitlements/${pro.id}/products`) : [];
console.log(JSON.stringify({
  project: { id: project.id, name: project.name },
  apps: apps.map((a) => ({
    id: a.id, name: a.name, type: a.type,
    ...(a.type === "app_store" ? {
      bundleId: a.app_store.bundle_id,
      appStoreConnectKeyConfigured: a.app_store.app_store_connect_api_key_configured,
      inAppPurchaseKeyConfigured: a.app_store.subscription_key_configured,
    } : {}),
  })),
  products: products.map((p) => ({ id: p.id, appId: p.app_id, storeIdentifier: p.store_identifier, type: p.type })),
  entitlements: entitlements.map((e) => ({ id: e.id, lookupKey: e.lookup_key })),
  proGrants: proGrants.map((p) => ({ id: p.id, appId: p.app_id, storeIdentifier: p.store_identifier, type: p.type })),
  offerings: offerings.map((o) => ({ id: o.id, lookupKey: o.lookup_key, isCurrent: o.is_current })),
}, null, 2));
