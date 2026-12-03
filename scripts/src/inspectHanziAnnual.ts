import { getUncachableRevenueCatClient } from "./revenueCatClient";

// Read-only catalogue verification. Never logs credentials or customer data.
const projectId = process.env.REVENUECAT_PROJECT_ID;
const iosId = process.env.REVENUECAT_APPLE_APP_STORE_APP_ID;
if (!projectId || !iosId) throw new Error("RevenueCat project and Apple app selection are required");
const client = await getUncachableRevenueCatClient();
type Page = { error?: unknown; data?: { items: Record<string, any>[]; next_page?: string | null }; response?: { status?: number } };
async function all(url: string): Promise<Record<string, any>[]> {
  const items: Record<string, any>[] = [];
  let next: string | null = `${url}?limit=100`;
  while (next) {
    const pageUrl: string = next;
    const r: Page = await client.get<{ 200: { items: Record<string, any>[]; next_page?: string | null } }>({
      url: pageUrl.replace(/^\/v2(?=\/)/, ""),
    });
    if (r.error || !r.data) throw new Error(`Catalogue unavailable: HTTP ${r.response?.status ?? "unknown"}`);
    items.push(...r.data.items);
    next = r.data.next_page || null;
  }
  return items;
}
const base = `/projects/${encodeURIComponent(projectId)}`;
const products = await all(`${base}/products`);
const offerings = await all(`${base}/offerings`);
const current = offerings.find(o => o.is_current);
const packages = current ? await all(`${base}/offerings/${current.id}/packages`) : [];
const links = [];
for (const pkg of packages.filter(p => ["$rc_monthly", "$rc_annual"].includes(p.lookup_key))) {
  const attached = await all(`${base}/packages/${pkg.id}/products`);
  links.push({ package: pkg.lookup_key, products: attached.filter(p => p.product?.app_id === iosId)
    .map(p => p.product.store_identifier) });
}
const entitlements = await all(`${base}/entitlements`);
const pro = entitlements.find(e => e.lookup_key === "pro");
const grants = pro ? await all(`${base}/entitlements/${pro.id}/products`) : [];
console.log(JSON.stringify({
  projectId, currentOffering: current?.lookup_key ?? null,
  appleSubscriptions: products.filter(p => p.app_id === iosId && p.type === "subscription")
    .map(p => ({ storeIdentifier: p.store_identifier, type: p.type })),
  links,
  proGrants: grants.filter(p => p.app_id === iosId).map(p => p.store_identifier),
  note: "Apple storefront prices and receipt behavior still require a signed device.",
}, null, 2));
