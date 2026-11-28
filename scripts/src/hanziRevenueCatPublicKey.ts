import { listAppPublicApiKeys } from "@replit/revenuecat-sdk";
import { getUncachableRevenueCatClient } from "./revenueCatClient";

// Used only by the secure setup operation. This is the public, client-shippable
// iOS SDK key, NOT a RevenueCat secret management API key.
const projectId = process.env.REVENUECAT_PROJECT_ID;
const appId = process.env.REVENUECAT_APPLE_APP_STORE_APP_ID;
if (!projectId || !appId) throw new Error("Selected project and iOS app IDs are required");
const client = await getUncachableRevenueCatClient();
const result = await listAppPublicApiKeys({ client, path: { project_id: projectId, app_id: appId } });
if (result.error || !result.data) throw new Error("Unable to obtain the iOS public SDK key");
const keys = result.data.items.filter((item) => /^appl_[A-Za-z0-9]+$/.test(item.key));
if (keys.length !== 1) throw new Error("Expected one iOS public SDK key");
process.stdout.write(JSON.stringify({ iosPublicKey: keys[0].key }));
