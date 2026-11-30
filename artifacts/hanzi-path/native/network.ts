// Bound app-owned transports, including a token refresh before fetch. SDK-owned
// transactions and interactive Apple/Google/StoreKit prompts are not cancelled
// by this helper: a timeout must never pretend a purchase/deletion was undone.
export const REQUEST_TIMEOUT_MS = 8_000;
export async function networkRequest<T>(run: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(new Error('network-timeout'));
    }, REQUEST_TIMEOUT_MS);
  });
  try { return await Promise.race([run(controller.signal), deadline]); }
  finally { clearTimeout(timer); }
}
export function checkNetworkSignal(signal: AbortSignal) {
  if (signal.aborted) throw new Error('network-timeout');
}
