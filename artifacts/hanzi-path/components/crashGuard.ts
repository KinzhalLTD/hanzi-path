// Release-build safety net for JavaScript errors thrown outside React rendering
// (event handlers, timers, native callbacks). React Native's default handler
// turns such an error into a fatal native abort, which closes the app and shows
// the iOS "app crashed" notice. Here the error is kept inside the app and the
// root layout shows the recovery screen instead, so a learner never loses the
// session to a single faulty callback. Render errors are still handled by
// ErrorBoundary; native (Swift/Objective-C) faults cannot be caught from JS.
import { breadcrumb } from './diagnostics';

type Listener = (error: Error) => void;
type GlobalHandler = (error: unknown, isFatal?: boolean) => void;
type ErrorUtilsShape = { getGlobalHandler(): GlobalHandler; setGlobalHandler(handler: GlobalHandler): void };

const listeners = new Set<Listener>();
let installed = false;
let pending: Error | null = null;

function asError(value: unknown) {
  return value instanceof Error ? value : new Error(typeof value === 'string' ? value : 'Unexpected error');
}

export function installCrashGuard() {
  if (installed) return;
  const utils = (globalThis as { ErrorUtils?: ErrorUtilsShape }).ErrorUtils;
  if (!utils || typeof utils.getGlobalHandler !== 'function' || typeof utils.setGlobalHandler !== 'function') return;
  installed = true;
  const previous = utils.getGlobalHandler();
  utils.setGlobalHandler((value, isFatal) => {
    // Development keeps the standard red-box so defects remain visible.
    if (__DEV__) { previous(value, isFatal); return; }
    const error = asError(value);
    breadcrumb(`${isFatal ? 'fatal' : 'non-fatal'} JS error: ${error.message}`);
    if (!isFatal) return;
    if (listeners.size === 0) { pending = error; return; }
    for (const listener of listeners) {
      try { listener(error); } catch { /* A listener must never re-throw into the handler. */ }
    }
  });
}

export function onCaughtCrash(listener: Listener) {
  listeners.add(listener);
  if (pending) { const error = pending; pending = null; listener(error); }
  return () => { listeners.delete(listener); };
}
