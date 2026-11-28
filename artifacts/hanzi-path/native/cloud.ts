import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from '@firebase/auth';
import { IntegrationIssue, progressForCloud, teamSummary } from './policy';

// Firebase's documented REST API uses the existing Firebase ID token and rules.
// No admin credential, anonymous fallback, or user-supplied UID/endpoint is accepted.
// Avoids adding the Firestore Node dependency's vulnerable grpc transitive package.
const usedKey = 'hanzi-path:cloud-accounts:v1';
type Owner = { user: User; projectId: string };
type Value = { stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean;
  timestampValue?: string; nullValue?: null; mapValue?: { fields?: Record<string, Value> }; arrayValue?: { values?: Value[] } };
type Document = { fields?: Record<string, Value>; updateTime?: string };
export function decodeField(value: Value): unknown {
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('arrayValue' in value) return (value.arrayValue?.values ?? []).map(decodeField);
  if ('mapValue' in value) return Object.fromEntries(Object.entries(value.mapValue?.fields ?? {}).map(([k, v]) => [k, decodeField(v)]));
  return null;
}
function base(owner: Owner) {
  if (!/^[a-z][a-z0-9-]{4,40}$/.test(owner.projectId) || !/^[a-z0-9_-]{1,128}$/i.test(owner.user.uid)) throw new IntegrationIssue('cloud-configuration');
  return `https://firestore.googleapis.com/v1/projects/${owner.projectId}/databases/(default)/documents`;
}
async function request(owner: Owner, url: string, method = 'GET', body?: unknown): Promise<Document | null> {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const token = await owner.user.getIdToken();
    const response = await fetch(url, {
      method, signal: controller.signal,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (response.status === 404 && (method === 'GET' || method === 'DELETE')) return null;
    if (!response.ok) throw new IntegrationIssue(response.status === 409 || response.status === 412 ? 'cloud-conflict' : response.status === 403 ? 'cloud-permission' : 'cloud-unavailable');
    return method === 'DELETE' ? null : await response.json();
  } catch (error) {
    if (error instanceof IntegrationIssue) throw error;
    throw new IntegrationIssue('cloud-unavailable');
  } finally { clearTimeout(timer); }
}
let usageQueue: Promise<unknown> = Promise.resolve();
async function markUsed(uid: string) {
  const next = usageQueue.then(async () => {
    const used = JSON.parse(await AsyncStorage.getItem(usedKey) ?? '{}');
    await AsyncStorage.setItem(usedKey, JSON.stringify({ ...used, [uid]: true }));
  });
  usageQueue = next.catch(() => {});
  await next; // Must succeed BEFORE any remote write, so deletion cannot forget it.
}
export async function readCloud(owner: Owner) {
  const doc = await request(owner, `${base(owner)}/users/${owner.user.uid}`);
  if (!doc?.fields?.progress) return { state: null, version: doc?.updateTime ?? null };
  const state = progressForCloud(decodeField(doc.fields.progress));
  await markUsed(owner.user.uid);
  return { state, version: doc.updateTime ?? null };
}
export async function writeCloud(owner: Owner, input: unknown, expected: unknown) {
  const state = progressForCloud(input);
  if (expected !== null && (typeof expected !== 'string' || !/^\d{4}-/.test(expected))) throw new IntegrationIssue('cloud-conflict');
  await markUsed(owner.user.uid);
  const condition = expected === null ? 'currentDocument.exists=false' : `currentDocument.updateTime=${encodeURIComponent(String(expected))}`;
  await request(owner, `${base(owner)}/users/${owner.user.uid}?updateMask.fieldPaths=progress&updateMask.fieldPaths=updatedAt&${condition}`, 'PATCH', {
    fields: { progress: { stringValue: JSON.stringify(state) }, updatedAt: { integerValue: String(Date.now()) } },
  });
  return { ok: true };
}
export async function readTeam(owner: Owner) {
  const doc = await request(owner, `${base(owner)}/org_members/${owner.user.uid}`);
  if (!doc?.fields) return null;
  const f = Object.fromEntries(Object.entries(doc.fields).map(([k, v]) => [k, decodeField(v)]));
  const active = f.active === true && ['hp', 'both'].includes(String(f.app))
    && (!f.until || (typeof f.until === 'string' && Date.parse(f.until) > Date.now()));
  if (typeof f.orgId !== 'string' || !/^[a-z0-9_-]{1,128}$/i.test(f.orgId)) return null;
  await markUsed(owner.user.uid);
  return { id: f.orgId, name: String(f.orgName ?? '').slice(0, 80), active };
}
export async function callTeam(owner: Owner, action: unknown, payload: unknown) {
  base(owner);
  if (!['join', 'leave'].includes(String(action))) throw new IntegrationIssue('team-action');
  const data = payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
  const code = typeof data.code === 'string' ? data.code.trim().toUpperCase() : '';
  if (action === 'join' && !/^[A-Z0-9]{6,10}$/.test(code)) throw new IntegrationIssue('team-code');
  await markUsed(owner.user.uid);
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(`https://us-central1-${owner.projectId}.cloudfunctions.net/org`, {
      method: 'POST', signal: controller.signal,
      headers: { Authorization: `Bearer ${await owner.user.getIdToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, app: 'hp', ...(action === 'join' ? { code } : {}) }),
    });
    if (!response.ok) throw new IntegrationIssue('team-unavailable');
    const result = await response.json();
    if (!result || result.ok !== true) throw new IntegrationIssue(['code', 'full', 'expired', 'signin'].includes(result?.error) ? `team-${result.error}` : 'team-unavailable');
    return { ok: true, team: await readTeam(owner) };
  } catch (error) {
    if (error instanceof IntegrationIssue) throw error;
    throw new IntegrationIssue('team-unavailable');
  } finally { clearTimeout(timer); }
}
export async function pushTeamSummary(owner: Owner, input: unknown) {
  const team = await readTeam(owner);
  if (!team?.active) throw new IntegrationIssue('team-inactive');
  const summary = teamSummary(input);
  const fields = Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, typeof v === 'string' ? { stringValue: v } : { integerValue: String(v) }]));
  await request(owner, `${base(owner)}/orgs/${team.id}/members/${owner.user.uid}?updateMask.fieldPaths=shp&updateMask.fieldPaths=seen`, 'PATCH', {
    fields: { shp: { mapValue: { fields } }, seen: { timestampValue: new Date().toISOString() } },
  });
}
export async function cleanupCloudAccount(user: User, projectId: string | undefined) {
  await usageQueue;
  const used = JSON.parse(await AsyncStorage.getItem(usedKey) ?? '{}');
  if (!used[user.uid]) return; // Existing auth-only users have no new cloud writes to purge.
  try {
    if (!projectId) throw new IntegrationIssue('cloud-configuration');
    const owner = { user, projectId };
    // Server rules make this irreversible flag block delayed progress writes;
    // the org transaction checks the SAME flag before it can create a seat.
    // A client-only delete cannot prevent an already-authorized late request.
    const marker = `${base(owner)}/hanzi_account_deletions/${user.uid}`;
    if (!await request(owner, marker)) {
      try {
        await request(owner, `${marker}?currentDocument.exists=false`, 'PATCH', { fields: { closed: { booleanValue: true } } });
      } catch (error) {
        if (!(error instanceof IntegrationIssue) || error.code !== 'cloud-conflict' || !await request(owner, marker)) throw error;
      }
    }
    if (await readTeam(owner)) await callTeam(owner, 'leave', {});
    await request(owner, `${base(owner)}/users/${user.uid}`, 'DELETE');
    const forget = usageQueue.then(async () => {
      const latest = JSON.parse(await AsyncStorage.getItem(usedKey) ?? '{}');
      delete latest[user.uid];
      await AsyncStorage.setItem(usedKey, JSON.stringify(latest));
    });
    usageQueue = forget.catch(() => {});
    await forget;
  } catch { throw new IntegrationIssue('cloud-cleanup'); }
}
