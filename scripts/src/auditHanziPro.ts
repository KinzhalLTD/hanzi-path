import { getUncachableRevenueCatClient } from "./revenueCatClient";

// Read-only audit of the selected project. No credentials or customer records are logged.
const project = process.env.REVENUECAT_PROJECT_ID;
const ios = process.env.REVENUECAT_APPLE_APP_STORE_APP_ID;
if (!project || !ios) throw new Error("Select the existing RevenueCat project and Apple app first");
const client = await getUncachableRevenueCatClient();
type Page = { error?: unknown; data?: { items: Record<string, any>[]; next_page?: string | null }; response?: { status?: number } };
async function list(route: string) {
  const rows: Record<string, any>[] = [];
  let next: string | null = `${route}?limit=100`;
  while (next) {
    const pageUrl: string = next;
    const result: Page = await client.get<{200:{items:Record<string,any>[];next_page?:string|null}}>({
      url: pageUrl.replace(/^\/v2(?=\/)/,""),
    });
    if (result.error || !result.data) throw new Error(`Read-only audit failed: HTTP ${result.response?.status}`);
    rows.push(...result.data.items); next=result.data.next_page||null;
  }
  return rows;
}
const base=`/projects/${encodeURIComponent(project)}`;
const apps=await list(`${base}/apps`);
const app=apps.find(a=>a.id===ios);
if(!app)throw new Error("Selected Apple app was not found in the selected RevenueCat project");
const products=await list(`${base}/products`);
const current=(await list(`${base}/offerings`)).find(o=>o.is_current);
const packages=current?await list(`${base}/offerings/${current.id}/packages`):[];
const links=[];
for(const pkg of packages.filter(p=>["$rc_monthly","$rc_annual"].includes(p.lookup_key))){
  const attached=await list(`${base}/packages/${pkg.id}/products`);
  links.push({package:pkg.lookup_key,appleProducts:attached.filter(p=>p.product?.app_id===ios).map(p=>p.product.store_identifier)});
}
const pro=(await list(`${base}/entitlements`)).find(e=>e.lookup_key==="pro");
const grants=pro?await list(`${base}/entitlements/${pro.id}/products`):[];
console.log(JSON.stringify({
  project, app:{name:app.name,type:app.type,bundle:app.app_store?.bundle_id??app.bundle_id??null},
  currentOffering:current?.lookup_key??null,
  appleProducts:products.filter(p=>p.app_id===ios).map(p=>({id:p.store_identifier,type:p.type})),
  packages:links,proGrants:grants.filter(p=>p.app_id===ios).map(p=>p.store_identifier),
  note:"Read-only provider evidence only. Apple Saudi prices and signed receipts are NOT verified.",
},null,2));
