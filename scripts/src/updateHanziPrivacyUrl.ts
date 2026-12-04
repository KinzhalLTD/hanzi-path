import assert from "node:assert/strict";
import {
  listApps, listProducts, getProductStoreState, setProductStoreState,
  getProductStoreStateOperation, type GetProductStoreStateOperationResponse,
} from "@replit/revenuecat-sdk";
import { getUncachableRevenueCatClient } from "./revenueCatClient";

// Standalone, read-only by default. This updates only the publisher-approved
// privacy URL on existing Chinese products, never prices, packages or review.
const privacy = "https://kinzhal.space/hanzi-path/privacy/";
const project = process.env.REVENUECAT_PROJECT_ID;
assert(project, "Selected RevenueCat project is required");
const client = await getUncachableRevenueCatClient();
const path = { project_id: project };
const apps = await listApps({ client, path, query: { limit: 100 } });
assert(apps.data && !apps.error && !apps.data.next_page, "Cannot safely resolve the Apple app");
const matches = apps.data.items.filter(a => a.type === "app_store" && a.app_store.bundle_id === "app.replit.hanzipath");
assert.equal(matches.length, 1, "One matching Apple app is required");
const products = await listProducts({ client, path, query: { limit: 100 } });
assert(products.data && !products.error && !products.data.next_page, "Cannot safely resolve existing products");
const skus = [
  "space.kinzhal.hanzipath.pro.monthly.v2",
  "space.kinzhal.hanzipath.pro.yearly.v2",
];
const selected = skus.map(sku => {
  const found = products.data!.items.filter(p => p.app_id === matches[0].id && p.store_identifier === sku);
  assert.equal(found.length, 1, `Existing product required: ${sku}`);
  return found[0];
});
for (const product of selected) {
  const productPath = { ...path, product_id: product.id };
  const before = await getProductStoreState({ client, path: productPath });
  assert(before.data && !before.error, "Cannot read existing Apple state");
  const beforeState = (before.data.store_state ?? {}) as Record<string, unknown>;
  if (process.argv.includes("--apply-approved-privacy") && beforeState.privacy_policy_url !== privacy) {
    const write = await setProductStoreState({ client, path: productPath, body: {
      store: "app_store", store_state: { privacy_policy_url: privacy },
    } });
    assert(write.data && !write.error, `Privacy update rejected: ${JSON.stringify(write.error)}`);
    let finished = false;
    for (let attempt = 0; attempt < 30; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const operation: { data?: GetProductStoreStateOperationResponse; error?: unknown } =
        await getProductStoreStateOperation({ client, path: { ...productPath, operation_id: write.data.operation_id } });
      assert(operation.data && !operation.error, "Cannot confirm privacy update");
      if (["pending", "running"].includes(operation.data.status)) continue;
      assert.equal(operation.data.status, "succeeded", operation.data.error_message ?? "Privacy update failed");
      finished = true; break;
    }
    assert(finished, "Privacy update remains pending; inspect before retrying");
    const after = await getProductStoreState({ client, path: productPath });
    assert(after.data && !after.error, "Cannot verify the privacy URL");
    const afterState = (after.data.store_state ?? {}) as Record<string, unknown>;
    assert.equal(afterState.privacy_policy_url, privacy);
    assert.deepEqual(after.data.common, before.data.common, "Product benefits, price or availability changed unexpectedly");
    const { privacy_policy_url: ignoredBefore, ...otherBefore } = beforeState;
    const { privacy_policy_url: ignoredAfter, ...otherAfter } = afterState;
    assert.deepEqual(otherAfter, otherBefore, "Unrelated review or group metadata changed unexpectedly");
    assert.equal(after.data.store_status?.raw_store_status, before.data.store_status?.raw_store_status);
    console.log(JSON.stringify({ sku: product.store_identifier, privacy,
      status: after.data.store_status?.raw_store_status, unrelatedMetadataPreserved: true }));
  } else {
    console.log(JSON.stringify({ sku: product.store_identifier,
      privacy: beforeState.privacy_policy_url, status: before.data.store_status?.raw_store_status }));
  }
}
