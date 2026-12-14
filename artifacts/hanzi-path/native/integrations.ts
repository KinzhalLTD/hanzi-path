import { onAuthStateChanged, type Auth } from '@firebase/auth';
import { AppState } from 'react-native';
import { getAccountAuth } from '../auth/firebase.ios';
import { billingSnapshot, linkPurchases, purchasePlan, restorePurchases, startPurchases, subscribeBilling, type Billing } from './purchases';
import { callTeam, pushTeamSummary, readCloud, readTeam, writeCloud } from './cloud';
import { configureReminders, reminderPermission, reminderStatus } from './reminders';
import { IntegrationIssue } from './policy';
import { updateWidget } from './widget';
import { breadcrumb } from '../components/diagnostics';

const cloudReady = process.env.EXPO_PUBLIC_HANZI_CLOUD_ENABLED === 'true';
type Snapshot = { signedIn: boolean; epoch: number; cloudReady: boolean; billing: Billing; team: { name: string; active: boolean } | null };
export function createIntegrations(push: (snapshot: Snapshot) => void) {
  let auth: Auth | undefined, epoch = 0, live = true, stopAuth: (() => void) | undefined;
  let accountResolved = false;
  let resolveAccount: () => void = () => {};
  const accountReady = new Promise<void>(resolve => { resolveAccount = resolve; });
  let team: Snapshot['team'] = null;
  let cloudBusy = false;
  let prepared: { state: Record<string, unknown> | null; version: string | null; uid: string; epoch: number } | undefined;
  const snapshot = (): Snapshot => {
    const billing = billingSnapshot(), uid = auth?.currentUser?.uid ?? null;
    return { signedIn: !!uid, epoch, cloudReady,
      billing: accountResolved && billing.owner === uid ? { status: billing.status, active: billing.active, price: billing.price, plans: billing.plans, reason: billing.reason, diagnostic: billing.diagnostic, arabic: billing.arabic }
        : { status: 'loading', active: false, arabic: { status: 'loading', active: false, checkoutEnabled: false } }, team };
  };
  // Called from SDK listeners (auth, StoreKit, app state). An exception there is
  // fatal on iOS, so delivery failures are contained here.
  const send = () => {
    if (!live) return;
    try { push(snapshot()); } catch (error) { breadcrumb(`status update failed: ${error instanceof Error ? error.message : 'unknown'}`); }
  };
  const stopBilling = subscribeBilling(send);
  const owner = () => {
    if (!auth?.currentUser) throw new IntegrationIssue('signin');
    const projectId = auth.app.options.projectId;
    if (!projectId) throw new IntegrationIssue('cloud-configuration');
    return { user: auth.currentUser, projectId };
  };
  const refreshTeam = async () => {
    const original = epoch;
    try {
      const member = await readTeam(owner());
      if (epoch === original) { team = member ? { name: member.name, active: member.active } : null; send(); }
    } catch {
      // Do not grant a seat from cached/imported data after a failed server check.
      if (epoch === original) { team = null; send(); }
    }
  };
  void startPurchases().then(send);
  void getAccountAuth().then(account => {
    if (!live) return;
    auth = account;
    breadcrumb('account service ready');
    stopAuth = onAuthStateChanged(account, () => {
      breadcrumb(`account: ${account.currentUser ? 'signed in' : 'guest'}`);
      accountResolved = true; resolveAccount();
      epoch++; prepared = undefined; team = null; send();
      void linkPurchases(account.currentUser?.uid ?? null).then(send);
      if (cloudReady && account.currentUser) void refreshTeam();
    });
  }).catch(error => {
    breadcrumb(`account service unavailable: ${error instanceof Error ? error.message : 'unknown'}`);
    if (!live) return;
    accountResolved = true; resolveAccount();
    void linkPurchases(null).then(send);
  });
  let appState = AppState.currentState;
  const foreground = AppState.addEventListener('change', next => {
    const resumed = next === 'active' && appState !== 'active'; appState = next;
    if (resumed && live && accountResolved) {
      // Let the SDK refresh its own receipt/cache policy, never a local Pro flag.
      void linkPurchases(auth?.currentUser?.uid ?? null).then(send);
    }
  });

  return {
    snapshot,
    stop: () => { live = false; resolveAccount(); foreground.remove(); stopAuth?.(); stopBilling(); prepared = undefined; },
    async handle(message: Record<string, unknown>): Promise<Record<string, unknown>> {
      const original = epoch;
      const type = message.type;
      if (type === 'integrations:status') return { ok: true, snapshot: snapshot() };
      if (type === 'purchase' || type === 'restore' || type === 'store:refresh') {
        if (message.course !== undefined && message.course !== 'zh' && message.course !== 'ar') throw new IntegrationIssue('product-unavailable');
        const course = message.course === 'ar' ? 'ar' : 'zh';
        if (type === 'purchase' && message.sku !== undefined && message.sku !== 'pro_monthly' && message.sku !== 'pro_yearly') throw new IntegrationIssue('product-unavailable');
        // Resolve Firebase's persisted identity before linking an anonymous
        // receipt or starting checkout. Cold-start timing must not pick an owner.
        await accountReady;
        if (!live) throw new IntegrationIssue('store-unavailable');
        const billingEpoch = epoch;
        await linkPurchases(auth?.currentUser?.uid ?? null);
        if (epoch !== billingEpoch) throw new IntegrationIssue('account-changed');
        const result = type === 'purchase'
          ? await purchasePlan(message.sku === 'pro_yearly' ? 'yearly' : 'monthly', course) : type === 'restore' ? await restorePurchases(course) : { ok: true };
        if (epoch !== billingEpoch) throw new IntegrationIssue('account-changed');
        send(); return { ...result, snapshot: snapshot() };
      }
      if (type === 'notify:status') return { ok: true, ...await reminderStatus() };
      if (type === 'notify:permission') return reminderPermission();
      if (type === 'notify:configure' || type === 'notify:schedule') return configureReminders(message.enabled !== false, message.items, type === 'notify:configure');
      if (type === 'widget') return updateWidget(message.data);
      if (!['cloud:inspect', 'cloud:backup', 'cloud:restore', 'org:call', 'org:push'].includes(String(type))) throw new IntegrationIssue('unsupported');
      if (!cloudReady) throw new IntegrationIssue('cloud-disabled');
      if (cloudBusy) throw new IntegrationIssue('integration-busy');
      cloudBusy = true;
      try {
        const account = owner();
        const current = () => { if (epoch !== original || auth?.currentUser?.uid !== account.user.uid) throw new IntegrationIssue('account-changed'); };
        if (type === 'cloud:inspect') {
          const result = await readCloud(account); current();
          prepared = { ...result, uid: account.user.uid, epoch };
          return { ok: true, exists: !!result.state, xp: result.state?.xp ?? 0, version: result.version, epoch };
        }
        if (type === 'cloud:backup') {
          if (!prepared || prepared.uid !== account.user.uid || prepared.epoch !== epoch) throw new IntegrationIssue('cloud-conflict');
          const result = await writeCloud(account, message.state, prepared.version); current();
          prepared = undefined;
          return result;
        }
        if (type === 'cloud:restore') {
          if (!prepared?.state || prepared.uid !== account.user.uid || prepared.epoch !== epoch) throw new IntegrationIssue('cloud-conflict');
          // Keep this inspected copy for a retry if local disk acknowledgement
          // fails. Changing accounts/inspecting again still invalidates it.
          current(); const state = prepared.state;
          return { ok: true, state, epoch };
        }
        if (type === 'org:call') {
          const result = await callTeam(account, message.action, message.payload); current();
          await refreshTeam(); return { ...result, snapshot: snapshot() };
        }
        await pushTeamSummary(account, message.summary); current();
        return { ok: true };
      } finally { cloudBusy = false; }
    },
  };
}
