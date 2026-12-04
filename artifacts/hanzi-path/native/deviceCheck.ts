// User-started device check. Reads only local capability facts (voices, free
// space, app version) and one anonymous request to the publisher website.
// Nothing here is uploaded or stored; the report stays on the device unless
// the person chooses to share or email it.
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Paths } from 'expo-file-system';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

export const WEBSITE_PROBE = 'https://kinzhal.space/hanzi-path/';
const probeKey = 'hanzi-path:device-check';
const enhanced = /enhanced|premium/i;

export type VoiceSummary = { count: number; enhanced: number; saudi: boolean; regions: string[] };
export type DeviceReport = {
  ok: true;
  platform: string;
  os: string;
  appVersion: string;
  build: string;
  arabic: VoiceSummary | null;
  mandarin: VoiceSummary | null;
  storage: boolean;
  freeMB: number | null;
  network: { state: 'online' | 'offline'; status?: number };
};
type Voice = { language: string; quality?: string };

export function summarizeVoices(voices: Voice[], match: RegExp): VoiceSummary {
  const list = voices.filter(voice => typeof voice.language === 'string' && match.test(voice.language));
  const regions = [...new Set(list.map(voice => voice.language.replace('_', '-')))].sort().slice(0, 8);
  return {
    count: list.length,
    enhanced: list.filter(voice => enhanced.test(String(voice.quality ?? ''))).length,
    saudi: list.some(voice => /^ar[-_]SA$/i.test(voice.language)),
    regions,
  };
}

async function storageRoundTrip() {
  const value = String(Date.now());
  try {
    await AsyncStorage.setItem(probeKey, value);
    const read = await AsyncStorage.getItem(probeKey);
    await AsyncStorage.removeItem(probeKey);
    return read === value;
  } catch {
    return false;
  }
}

async function probeWebsite(fetchPage: typeof fetch = fetch): Promise<DeviceReport['network']> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetchPage(WEBSITE_PROBE, { method: 'HEAD', cache: 'no-store', signal: controller.signal });
    return { state: 'online', status: response.status };
  } catch {
    return { state: 'offline' };
  } finally {
    clearTimeout(timer);
  }
}

export async function runDeviceCheck(): Promise<DeviceReport> {
  const [voices, storage, network] = await Promise.all([
    Speech.getAvailableVoicesAsync().then(list => list as Voice[], () => null),
    storageRoundTrip(),
    probeWebsite(),
  ]);
  let freeMB: number | null = null;
  try {
    const bytes = Paths.availableDiskSpace;
    freeMB = Number.isFinite(bytes) && bytes >= 0 ? Math.floor(bytes / 1_048_576) : null;
  } catch {
    freeMB = null;
  }
  return {
    ok: true,
    platform: Platform.OS,
    os: String(Platform.Version ?? ''),
    appVersion: Constants.expoConfig?.version ?? '',
    build: Constants.expoConfig?.ios?.buildNumber ?? '',
    arabic: voices ? summarizeVoices(voices, /^ar(?:[-_]|$)/i) : null,
    mandarin: voices ? summarizeVoices(voices, /^(?:zh[-_]?(?:CN|Hans|TW)|cmn(?:-|$))/i) : null,
    storage,
    freeMB,
    network,
  };
}
