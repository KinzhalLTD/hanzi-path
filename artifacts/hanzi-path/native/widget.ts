import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { requireOptionalNativeModule } from 'expo';
import { IntegrationIssue } from './policy';
import type { WordWidgetProps } from './word-widget';
export async function updateWidget(input: unknown) {
  if (Platform.OS !== 'ios' || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) throw new IntegrationIssue('widget-native-build');
  if (!input || typeof input !== 'object') throw new IntegrationIssue('widget-data');
  const value = input as Record<string, unknown>;
  const integer = (n: unknown) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 ? Math.min(n, 1e9) : 0;
  const text = (n: unknown, limit: number) => typeof n === 'string' ? n.slice(0, limit) : '';
  const word = value.word && typeof value.word === 'object' ? value.word as Record<string, unknown> : null;
  const fest = value.fest && typeof value.fest === 'object' ? value.fest as Record<string, unknown> : null;
  if (!requireOptionalNativeModule('ExpoWidgets')) throw new IntegrationIssue('widget-native-build');
  // Keys are left out rather than set to null: the native bridge rejects null.
  const props: WordWidgetProps = {
    lang: value.lang === 'ar' ? 'ar' : value.lang === 'zh' ? 'zh' : 'en', streak: integer(value.streak), xp: integer(value.xp), done: value.done === true,
    ...(word ? { word: { h: text(word.h, 20), p: text(word.p, 100), m: text(word.m, 100) } } : {}),
    ...(fest ? { fest: { n: text(fest.n, 60), d: integer(fest.d) } } : {}),
  };
  try {
    const { getDailyWidget } = await import('./word-widget');
    getDailyWidget().updateSnapshot(props);
    return { ok: true };
  } catch { throw new IntegrationIssue('widget-native-build'); }
}
export async function clearWidget() {
  // A missing widget module in Expo Go has no shared widget data to erase.
  if (Platform.OS !== 'ios' || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return;
  if (!requireOptionalNativeModule('ExpoWidgets')) return;
  try {
    const { getDailyWidget } = await import('./word-widget');
    getDailyWidget().updateSnapshot({ lang: 'en', streak: 0, xp: 0, done: false });
  } catch { throw new IntegrationIssue('widget-native-build'); }
}
