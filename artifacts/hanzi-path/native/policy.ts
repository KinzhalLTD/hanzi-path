// Pure boundaries shared by native integrations and their offline regression tests.
import { hpNormalizeCourseState } from '../scripts/course-state';
// New checkout only. Legacy products keep the same verified `pro` entitlement.
export const MONTHLY_PRODUCT = 'space.kinzhal.hanzipath.pro.monthly.v2';
export const YEARLY_PRODUCT = 'space.kinzhal.hanzipath.pro.yearly.v2';
export const CLOUD_LIMIT = 750_000; // Below Firestore's 1 MiB document limit, including UTF-8.
const privateFields = ['pro', 'proAr', 'arabicPro', 'arabicBilling', 'user', 'org', 'kpi', 'reports', 'refCode', 'pushOk', 'syncedAt'];
const dangerous = new Set(['__proto__', 'constructor', 'prototype']);
export class IntegrationIssue extends Error {
  constructor(readonly code: string) { super(code); }
}
export function utf8Size(text: string) {
  let size = 0;
  for (const char of text) {
    const n = char.codePointAt(0) ?? 0;
    size += n < 128 ? 1 : n < 2048 ? 2 : n < 65536 ? 3 : 4;
  }
  return size;
}
export function progressForCloud(input: unknown): Record<string, unknown> {
  const json = typeof input === 'string' ? input : JSON.stringify(input);
  if (!json || utf8Size(json) > CLOUD_LIMIT) throw new IntegrationIssue('progress-size');
  const state = JSON.parse(json, (key, value: unknown) => {
    if (dangerous.has(key)) throw new IntegrationIssue('invalid-progress');
    return value;
  });
  if (!state || typeof state !== 'object' || Array.isArray(state)) throw new IntegrationIssue('invalid-progress');
  for (const key of ['xp', 'coins']) {
    if (!Number.isSafeInteger(state[key]) || state[key] < 0) throw new IntegrationIssue('invalid-progress');
  }
  for (const key of ['srs', 'units']) {
    if (!state[key] || typeof state[key] !== 'object' || Array.isArray(state[key])) throw new IntegrationIssue('invalid-progress');
  }
  if (state.hpCurriculum && !['legacy-v1', 'release-2026-11'].includes(state.hpCurriculum)) throw new IntegrationIssue('invalid-progress');
  for (const key of privateFields) delete state[key];
  // The older standalone release did not write a curriculum marker.
  state.hpCurriculum ??= 'release-2026-11';
  return hpNormalizeCourseState(state);
}
export type ReminderItem = {
  id: string; title: string; body: string; repeat?: 'daily'; hour?: number; minute?: number; at?: string;
};
export function reminderItems(input: unknown, now = Date.now()): ReminderItem[] {
  if (!Array.isArray(input) || input.length > 30) throw new IntegrationIssue('invalid-reminders');
  const ids = new Set<string>();
  return input.map(item => {
    if (!item || typeof item !== 'object' || !/^[a-z0-9:_-]{1,60}$/i.test(item.id) || ids.has(item.id)) throw new IntegrationIssue('invalid-reminders');
    ids.add(item.id);
    if (typeof item.title !== 'string' || item.title.length > 120 || typeof item.body !== 'string' || item.body.length > 500) throw new IntegrationIssue('invalid-reminders');
    const clean: ReminderItem = { id: item.id, title: item.title, body: item.body };
    if (item.repeat === 'daily') {
      if (!Number.isInteger(item.hour) || item.hour < 0 || item.hour > 23 || !Number.isInteger(item.minute) || item.minute < 0 || item.minute > 59) throw new IntegrationIssue('invalid-reminders');
      Object.assign(clean, { repeat: 'daily', hour: item.hour, minute: item.minute });
    } else {
      const at = Date.parse(item.at);
      if (!Number.isFinite(at) || at > now + 370 * 86400_000) throw new IntegrationIssue('invalid-reminders');
      clean.at = new Date(at).toISOString();
    }
    return clean;
  }).filter(item => !item.at || Date.parse(item.at) > now);
}
export function teamSummary(input: unknown) {
  if (!input || typeof input !== 'object') throw new IntegrationIssue('invalid-summary');
  const raw = input as Record<string, unknown>, out: Record<string, number | string> = {};
  for (const key of ['xp', 'streak', 'level', 'words', 'certs', 'talk']) {
    const value = raw[key];
    if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 && value <= 1e9) out[key] = value;
  }
  if (typeof raw.last === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.last)) out.last = raw.last;
  return out;
}
