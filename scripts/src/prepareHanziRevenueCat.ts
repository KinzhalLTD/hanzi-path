import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import {
  createEntitlement, createOffering, createPackages, createProduct,
  attachProductsToEntitlement, attachProductsToPackage, updateOffering,
  type App, type Product, type Entitlement, type Offering, type Package,
} from "@replit/revenuecat-sdk";
import { getUncachableRevenueCatClient } from "./revenueCatClient";
import { hanziReleaseCatalog, hanziReleaseOffering, hanziIosBundleId, hanziProductPrefix } from "./hanziReleaseCatalog";

// This script never creates a project, deletes a record, buys a product or writes to Apple.
const projectId = process.env.REVENUECAT_PROJECT_ID;
const sourceDir = process.env.HANZI_RELEASE_DIR;
if (!projectId || !/^proj[a-z0-9]+$/.test(projectId) || !sourceDir) {
  throw new Error("REVENUECAT_PROJECT_ID and HANZI_RELEASE_DIR are required");
}
const mobile = resolve(sourceDir, "mobile");
// Keep each project's first snapshot and preparation report separate.
const reportDir = resolve(sourceDir, "..", "revenuecat", projectId);
const appConfig = JSON.parse(await readFile(join(mobile, "app.json"), "utf8"));
const bundleId: string = appConfig.expo.ios.bundleIdentifier;
if (bundleId !== hanziIosBundleId) throw new Error("Release bundle ID must match the owner-confirmed Apple record");
const purchaseSource = await readFile(join(mobile, "src/purchases.js"), "utf8");
for (const entry of hanziReleaseCatalog) {
  if (!purchaseSource.includes(`${entry.key}: '${hanziProductPrefix}.${entry.suffix}'`)) {
    throw new Error(`Release product ID differs for ${entry.key}; refusing changes`);
  }
}
const client = await getUncachableRevenueCatClient();
const base = `/projects/${encodeURIComponent(projectId)}`;
function requireData<T>(result: { data?: T; error?: unknown; response?: Response }, operation: string): T {
  if (result.error || result.data === undefined) {
    const problem = result.error as { type?: string; message?: string } | undefined;
    const detail = [problem?.type, problem?.message].filter(Boolean).join(":")
      .replace(/(?:sk_|appl_|test_)[A-Za-z0-9_-]{16,}/g, "[redacted]").slice(0, 400);
    throw new Error(`${operation} failed (HTTP ${result.response?.status ?? "unavailable"}) ${detail}`);
  }
  return result.data;
}
async function listAll<T>(url: string): Promise<T[]> {
  const items: T[] = [];
  let next: string | null = url + (url.includes("?") ? "&" : "?") + "limit=100";
  while (next) {
    // RevenueCat next_page paths may contain /v2; the client base already does.
    const pageUrl: string = next.replace(/^\/v2(?=\/)/, "");
    const result = requireData(await client.get<{ 200: { items: T[]; next_page?: string } }>({ url: pageUrl }), "List catalog");
    items.push(...result.items);
    next = result.next_page || null;
  }
  return items;
}
const projects = await listAll<{ id: string; name: string }>("/projects");
if (!projects.some((p) => p.id === projectId && p.name === "Hanzi Path")) {
  throw new Error("Selected project is not an accessible Hanzi Path project");
}
const apps = await listAll<App>(`${base}/apps`);
const products = await listAll<Product>(`${base}/products`);
const entitlements = await listAll<Entitlement>(`${base}/entitlements`);
const offerings = await listAll<Offering>(`${base}/offerings`);
await mkdir(reportDir, { recursive: true });
const snapshot = join(reportDir, `catalog-before-${bundleId}.json`);
// Retain the first snapshot across retries; public keys are never included.
try {
  await writeFile(snapshot, JSON.stringify({ projectId, apps, products, entitlements, offerings }, null, 2), { flag: "wx" });
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
}
const testApp = apps.find((a) => a.type === "test_store");
if (!testApp) throw new Error("Existing Test Store is missing; refusing to create a project");
const matches = apps.filter((a) => a.type === "app_store" && a.app_store.bundle_id === bundleId);
if (matches.length !== 1) throw new Error("Expected one existing iOS app matching Apple's bundle ID; no new app or credentials will be created");
const iosApp = matches[0];
console.log("Using existing project; iOS record:", iosApp.id);
const pro = entitlements.find((e) => e.lookup_key === "pro") || requireData(await createEntitlement({
  client, path: { project_id: projectId }, body: { lookup_key: "pro", display_name: "Hanzi Path Pro — Release" },
}), "Create release entitlement");
const offering = offerings.find((o) => o.lookup_key === hanziReleaseOffering) || requireData(await createOffering({
  client, path: { project_id: projectId },
  body: { lookup_key: hanziReleaseOffering, display_name: "Hanzi Path Release — No Lifetime" },
}), "Create release offering");
const packages = await listAll<Package>(`${base}/offerings/${offering.id}/packages`);
const releaseProducts: Product[] = [];
for (const [position, entry] of hanziReleaseCatalog.entries()) {
  const storeId = `${hanziProductPrefix}.${entry.suffix}`;
  const pair: Product[] = [];
  // Do not invent USD conversions for this SAR release: Test Store supports USD only.
  // Native iOS sandbox testing uses these App Store products after Apple setup.
  for (const [app, label] of [[iosApp, "iOS"]] as const) {
    let product = products.find((p) => p.app_id === app.id && p.store_identifier === storeId);
    if (!product) {
      product = requireData(await createProduct({
        client, path: { project_id: projectId },
        body: {
          app_id: app.id, store_identifier: storeId, type: entry.type,
          display_name: `${entry.title} — ${label} Release`,
        },
      }), `Create ${entry.key} ${label}`);
      products.push(product);
    }
    if (product.type !== entry.type) throw new Error(`Unexpected type for ${entry.key}; no record was replaced`);
    pair.push(product);
    releaseProducts.push(product);
  }
  const pkg = packages.find((p) => p.lookup_key === entry.packageKey) || requireData(await createPackages({
    client, path: { project_id: projectId, offering_id: offering.id },
    body: { lookup_key: entry.packageKey, display_name: entry.title, position: position + 1 },
  }), `Create ${entry.key} package`);
  if (!packages.some((p) => p.id === pkg.id)) packages.push(pkg);
  const associations = await listAll<{ product?: Product; product_id?: string }>(`${base}/packages/${pkg.id}/products`);
  const attached = new Set(associations.map((p) => p.product?.id || p.product_id));
  const missing = pair.filter((p) => !attached.has(p.id));
  if (missing.length) requireData(await attachProductsToPackage({
    client, path: { project_id: projectId, package_id: pkg.id },
    body: { products: missing.map((p) => ({ product_id: p.id, eligibility_criteria: "all" })) },
  }), `Attach ${entry.key} package`);
  console.log("Prepared:", entry.key);
}
const currentGrants = await listAll<Product>(`${base}/entitlements/${pro.id}/products`);
const desiredGrants = releaseProducts.filter((p) => p.type === "subscription");
const missingGrants = desiredGrants.filter((p) => !currentGrants.some((g) => g.id === p.id));
if (missingGrants.length) requireData(await attachProductsToEntitlement({
  client, path: { project_id: projectId, entitlement_id: pro.id },
  body: { product_ids: missingGrants.map((p) => p.id) },
}), "Attach Pro subscriptions");
// Activate only after all packages and subscription entitlements are complete.
requireData(await updateOffering({
  client, path: { project_id: projectId, offering_id: offering.id }, body: { is_current: true },
}), "Set release offering current");
const manifest = {
  projectId, bundleId, iosAppId: iosApp.id, testAppId: testApp.id, entitlement: pro.lookup_key,
  offeringId: offering.id, offeringLookupKey: offering.lookup_key,
  products: releaseProducts.map((p) => ({ id: p.id, appId: p.app_id, storeIdentifier: p.store_identifier, type: p.type })),
  previousCurrentOfferingId: offerings.find((o) => o.is_current)?.id || null,
  appleCredentialsWrittenByThisScript: false, appleProductsCreatedByThisScript: false,
};
await writeFile(join(reportDir, "prepared.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("RevenueCat product links prepared. Existing Apple credentials were untouched; Apple product availability, pricing and native sandbox purchases still require verification.");
console.log(JSON.stringify({ projectId, iosAppId: iosApp.id, testAppId: testApp.id, offeringId: offering.id, products: releaseProducts.length }));
