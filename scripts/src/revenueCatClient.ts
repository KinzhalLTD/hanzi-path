import { ReplitConnectors } from "@replit/connectors-sdk";
import { createClient } from "@replit/revenuecat-sdk/client";

/** Auth remains in Replit's connector proxy; never request or cache its token. */
export async function getUncachableRevenueCatClient() {
  const connectors = new ReplitConnectors();
  let readyAt = 0;
  const proxyFetch: typeof fetch = async (input, init) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (url.origin !== "https://api.revenuecat.com") {
      throw new Error("Refusing a request outside RevenueCat");
    }
    const delay = Math.max(0, readyAt - Date.now());
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    readyAt = Date.now() + 1100;
    const body = ["GET", "HEAD"].includes(request.method)
      ? undefined
      : await request.text();
    return connectors.proxy("revenuecat", url.pathname + url.search, {
      method: request.method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body,
      signal: request.signal,
    });
  };
  return createClient({
    baseUrl: "https://api.revenuecat.com/v2",
    fetch: proxyFetch,
  });
}
