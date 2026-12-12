import { useEffect, useRef, useState, type ComponentType, type RefAttributes } from 'react';
import { Alert, AppState, Linking, Platform, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Asset } from 'expo-asset';
import { File, Paths } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { AndroidWebViewProps, IOSWebViewProps } from 'react-native-webview/lib/WebViewTypes';
import { LoadError, Loading } from './LessonStatus';
import AccountSheet from './AccountSheet';
import { StudyProgress, type Progress } from './StudyProgress';
import { canOfferRewardedAds, openAdPrivacyOptions, prepareRewardedAd, showRewardedAd } from './rewardedAds';
import { label, palette, type Appearance, type Language, type LessonViewProps } from './hanzi-ui';
import { createIntegrations } from '../native/integrations';
import { IntegrationIssue } from '../native/policy';
import { clearReminders } from '../native/reminders';
import { clearWidget } from '../native/widget';
import { runDeviceCheck } from '../native/deviceCheck';
import { isAllowedLink } from '../native/links';
import { breadcrumb } from './diagnostics';

const bundle = require('../public/hanzi-path.html') as number;
// The library's exported all-platform intersection collapses to never on RN 0.88.
// This is the real component with the iOS props and the one Android-only prop used below.
const LocalWebView = WebView as unknown as ComponentType<IOSWebViewProps & Pick<AndroidWebViewProps, 'setSupportMultipleWindows' | 'allowFileAccess'> & RefAttributes<WebView>>;
const storageKey = 'hanzi-path:offline-state:v1';
const maxStateSize = 1_500_000;
const speakLanguages = new Set(['zh-CN', 'ar', 'ar-SA', 'en', 'en-US']);
const accountEnabled = Platform.OS === 'ios' && process.env.EXPO_PUBLIC_HANZI_AUTH_ENABLED === 'true';
type BundleState = { uri: string; saved: string };
function isBundleUrl(url: unknown, uri: string) {
  if (typeof url !== 'string') return false;
  if (url === uri) return true;
  try { return url === decodeURI(uri); } catch { return false; }
}

export default function LessonView({ lang, onLanguage, onTheme }: LessonViewProps) {
  const web = useRef<WebView>(null);
  const speechRequest = useRef(0);
  const { fontScale } = useWindowDimensions();
  const textScale = Math.min(2, Math.max(1, fontScale || 1));
  const writeQueue = useRef(Promise.resolve());
  const saveWarning = useRef(false);
  const lastMessage = useRef('');
  const integrations = useRef<ReturnType<typeof createIntegrations> | null>(null);
  const [loaded, setLoaded] = useState<BundleState>();
  const [progress, setProgress] = useState<Progress>();
  const [account, setAccount] = useState<{ lang: Language; theme: Appearance }>();
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        await writeQueue.current;
        const [asset, raw] = await Promise.all([Asset.fromModule(bundle).downloadAsync(), AsyncStorage.getItem(storageKey)]);
        if (!asset.localUri?.startsWith('file://')) throw new Error('No bundled lesson file');
        const saved: unknown = raw ? JSON.parse(raw) : null;
        if (saved !== null && (typeof saved !== 'object' || Array.isArray(saved))) throw new Error('Invalid saved state');
        if (saved && ['__proto__', 'constructor', 'prototype'].some(key => Object.prototype.hasOwnProperty.call(saved, key))) throw new Error('Invalid saved field');
        if (saved && 'hpCurriculum' in saved && !['legacy-v1', 'release-2026-11'].includes(String(saved.hpCurriculum))) throw new Error('Invalid saved curriculum');
        if (raw && saved && !('hpCurriculum' in saved)) {
          const backupKey = `${storageKey}:before-release-merge`;
          if (await AsyncStorage.getItem(backupKey) === null) await AsyncStorage.setItem(backupKey, raw);
        }
        if (live) {
          const restoredLang = saved && 'lang' in saved ? saved.lang : null;
          if (restoredLang === 'en' || restoredLang === 'ar' || restoredLang === 'zh') onLanguage(restoredLang);
          breadcrumb('lesson file ready');
          setLoaded({ uri: asset.localUri, saved: JSON.stringify(saved) });
        }
      } catch (error) {
        breadcrumb(`lesson file failed: ${error instanceof Error ? error.message : 'unknown'}`);
        if (live) setFailed(true);
      }
    })();
    return () => { live = false; speechRequest.current++; void stopSpeech(); };
  }, [attempt]);

  useEffect(() => {
    if (ready) web.current?.injectJavaScript(`document.documentElement.style.setProperty('--hp-font-scale', '${textScale}'); true;`);
  }, [textScale, ready]);

  useEffect(() => {
    if (!ready) return;
    const subscription = AppState.addEventListener('change', state => {
      try {
        web.current?.injectJavaScript(`window.__fromNative&&window.__fromNative(${JSON.stringify({ type: 'hp:app-state', state })});true;`);
      } catch { /* The page may be reloading; audio will unlock on next load. */ }
    });
    return () => subscription.remove();
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    breadcrumb('integrations starting');
    let service: ReturnType<typeof createIntegrations>;
    try {
      service = createIntegrations(snapshot => {
        try {
          web.current?.injectJavaScript(`window.__fromNative&&window.__fromNative(${JSON.stringify({ type: 'hp:integrations', ...snapshot })});true;`);
        } catch { /* The page may be reloading; the next snapshot will be delivered. */ }
      });
    } catch (error) {
      // Sign-in and purchases stay unavailable; the lessons keep working.
      breadcrumb(`integrations failed: ${error instanceof Error ? error.message : 'unknown'}`);
      return;
    }
    integrations.current = service;
    return () => { service.stop(); if (integrations.current === service) integrations.current = null; };
  }, [ready]);

  function reply(id: unknown, value: object) {
    try { sendReply(id, value); } catch { /* The page may be unloading; nothing to deliver. */ }
  }

  function sendReply(id: unknown, value: object) {
    if (typeof id !== 'string' || !/^[a-z0-9]{1,24}$/.test(id)) return;
    web.current?.injectJavaScript(`window.__fromNative(${JSON.stringify({ id, ...value })}); true;`);
  }

  function retry() {
    setReady(false);
    setFailed(false);
    setLoaded(undefined);
    setAttempt(value => value + 1);
  }

  // Native event callbacks run outside React's error boundary. Contain any
  // unexpected exception so one malformed lesson message cannot close the app.
  function receive(event: WebViewMessageEvent) {
    try {
      const type = /"type":"([a-zA-Z:]{1,30})"/.exec(String(event.nativeEvent.data).slice(0, 200))?.[1] ?? '?';
      if (type !== lastMessage.current && type !== 'haptic') { lastMessage.current = type; breadcrumb(`lesson asked: ${type}`); }
      handleMessage(event);
    } catch (error) {
      breadcrumb(`message failed: ${error instanceof Error ? error.message : 'unknown'}`);
    }
  }

  function handleMessage(event: WebViewMessageEvent) {
    // Accept only the locally bundled document; reject arbitrary page messages and URLs.
    if (!loaded || !isBundleUrl(event.nativeEvent.url, loaded.uri) || typeof event.nativeEvent.data !== 'string' || event.nativeEvent.data.length > maxStateSize * 2) return;
    let message: Record<string, unknown>;
    try {
      message = JSON.parse(event.nativeEvent.data);
      if (!message || typeof message !== 'object' || Array.isArray(message)) return;
    } catch { return; }
    const { type, id, text } = message;
    switch (type) {
      case 'save': {
        const state = message.state;
        if (state === null || typeof state !== 'object' || Array.isArray(state)) { reply(id, { ok: false }); return; }
        const serialized = JSON.stringify(state);
        if (serialized.length > maxStateSize) { reply(id, { ok: false }); return; }
        const stateLang = (state as Record<string, unknown>).lang;
        if (stateLang === 'ar' || stateLang === 'en' || stateLang === 'zh') onLanguage(stateLang);
        const write = writeQueue.current.then(async () => {
          if (message.resetNative === true) {
            await clearReminders();
            await clearWidget();
          }
          await AsyncStorage.setItem(storageKey, serialized);
          if (message.clearBackup === true) await AsyncStorage.removeItem(`${storageKey}:before-release-merge`);
        });
        writeQueue.current = write.then(() => {
          saveWarning.current = false;
          reply(id, { ok: true });
        }, () => {
          // A completed attempt has its own retry screen. Only ordinary saves need the alert.
          reply(id, { ok: false });
          if (typeof id === 'string' || saveWarning.current) return;
          saveWarning.current = true;
          Alert.alert(label(lang, 'Progress could not be saved', 'تعذّر حفظ التقدم'), label(lang, 'Check the free space on your device.', 'تحقق من مساحة التخزين المتاحة على جهازك.'));
        });
        return;
      }
      case 'progress': {
        const n = (key: string) => typeof message[key] === 'number' && Number.isFinite(message[key]) ? Math.max(0, Math.trunc(Number(message[key]))) : 0;
        setProgress({
          lang: message.lang === 'ar' ? 'ar' : message.lang === 'zh' ? 'zh' : 'en', theme: message.theme === 'light' ? 'light' : 'dark',
          goal: n('goal'), todayXP: n('todayXP'), xp: n('xp'), streak: n('streak'), learned: n('learned'),
        });
        return;
      }
      case 'account': {
        if (ready) setAccount({
          lang: message.lang === 'ar' ? 'ar' : message.lang === 'zh' ? 'zh' : 'en',
          theme: message.theme === 'light' ? 'light' : 'dark',
        });
        return;
      }
      case 'prepareRewardedBonus':
      case 'rewardedBonus':
      case 'adPrivacy': {
        if (!ready || typeof id !== 'string' || !/^[a-z0-9]{1,24}$/.test(id)) return;
        const request = type === 'prepareRewardedBonus' ? prepareRewardedAd()
          : type === 'rewardedBonus' ? showRewardedAd() : openAdPrivacyOptions();
        void request.then(result => reply(id, { result }));
        return;
      }
      case 'theme': if (message.theme === 'light' || message.theme === 'dark') onTheme(message.theme); return;
      case 'integrations:status':
      case 'store:refresh':
      case 'purchase':
      case 'restore':
      case 'notify:status':
      case 'notify:permission':
      case 'notify:configure':
      case 'notify:schedule':
      case 'widget':
      case 'cloud:inspect':
      case 'cloud:backup':
      case 'cloud:restore':
      case 'org:call':
      case 'org:push': {
        const automatic = ['notify:schedule', 'widget', 'org:push'].includes(type);
        if (!ready || (!automatic && (typeof id !== 'string' || !/^[a-z0-9]{1,24}$/.test(id)))) return;
        const service = integrations.current;
        if (!service) { reply(id, { ok: false, error: 'integration-starting' }); return; }
        void service.handle(message).then(result => reply(id, result), error => {
          reply(id, { ok: false, error: error instanceof IntegrationIssue ? error.code : 'integration-unavailable' });
        });
        return;
      }
      case 'device:settings': {
        if (ready && typeof id === 'string') void Linking.openSettings().then(() => reply(id, { ok: true }), () => reply(id, { ok: false, error: 'settings-unavailable' }));
        return;
      }
      case 'haptic':
        void (message.kind === 'error' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
          : message.kind === 'success' ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
            : message.kind === 'medium' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
              : message.kind === 'light' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                : Haptics.selectionAsync()).catch(() => {});
        return;
      case 'openUrl': {
        if (isAllowedLink(message.url)) {
          void Linking.openURL(message.url).catch(() => Alert.alert(label(lang, 'Can’t open the link', 'تعذّر فتح الرابط'), label(lang, 'Contact it@kinbss.org for support.', 'راسل it@kinbss.org للحصول على الدعم.')));
        }
        return;
      }
      case 'voiceInfo': reply(id, { ok: true, clips: 0 }); return;
      case 'deviceCheck':
        void runDeviceCheck().then(report => reply(id, { ...report, fontScale: textScale }), () => reply(id, { ok: false }));
        return;
      case 'speakStop':
        speechRequest.current++;
        void stopSpeech().then(ok => reply(id, { ok }));
        return;
      case 'speak': {
        if (typeof text !== 'string' || text.length > 12_000) { reply(id, { ok: false }); return; }
        const language = typeof message.lang === 'string' && speakLanguages.has(message.lang) ? message.lang : 'zh-CN';
        const rate = typeof message.rate === 'number' ? Math.max(0.35, Math.min(1.4, message.rate)) : 0.8;
        const request = ++speechRequest.current;
        const trackingToken = typeof message.trackingToken === 'string' && /^ar-follow-\d{1,12}$/.test(message.trackingToken) ? message.trackingToken : null;
        void Speech.stop().then(() => playSpeech(text, language, rate, message.voice === 'p', () => request === speechRequest.current, result => reply(id, result), charIndex => {
          if (!trackingToken || request !== speechRequest.current) return;
          web.current?.injectJavaScript(`window.__fromNative&&window.__fromNative(${JSON.stringify({ type: 'hp:speech-boundary', token: trackingToken, charIndex })});true;`);
        })).catch(() => reply(id, { ok: false, unavailable: true }));
        return;
      }
      case 'share': {
        if (typeof text !== 'string' || text.length > 2_000) { reply(id, { ok: false }); return; }
        void shareCertificate(text, message.image).then(() => reply(id, { ok: true }), () => {
          reply(id, { ok: false });
          Alert.alert(label(lang, 'Could not share the certificate', 'تعذّرت مشاركة الشهادة'));
        });
        return;
      }
      default: reply(id, { ok: false, unsupported: true }); // Never pass account, ad SDK, payment or microphone data to the lesson.
    }
  }

  return <View style={styles.container}>
    {loaded && !failed && <LocalWebView
      key={attempt}
      ref={web}
      style={styles.container}
      containerStyle={styles.container}
      source={{ uri: loaded.uri }}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={request => isBundleUrl(request.url, loaded.uri)}
      allowingReadAccessToURL={loaded.uri}
      allowFileAccess
      allowFileAccessFromFileURLs={false}
      allowUniversalAccessFromFileURLs={false}
      javaScriptCanOpenWindowsAutomatically={false}
      setSupportMultipleWindows={false}
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      dataDetectorTypes="none"
      contentInsetAdjustmentBehavior="never"
      onMessage={receive}
      onError={() => { breadcrumb('lesson page error'); setFailed(true); }}
      onContentProcessDidTerminate={() => { breadcrumb('lesson page process ended'); setFailed(true); }}
      onLoad={() => {
        try {
          const data = loaded.saved.replaceAll('\u2028', '\\u2028').replaceAll('\u2029', '\\u2029');
          web.current?.injectJavaScript(`document.documentElement.style.setProperty('--hp-font-scale', '${textScale}'); window.__hanziAccountAvailable = ${accountEnabled}; window.__hanziRewardedAvailable = ${canOfferRewardedAds}; window.__restoreHanziState(${data}); true;`);
          breadcrumb('lesson page loaded');
          setReady(true);
        } catch { breadcrumb('lesson restore failed'); setFailed(true); }
      }}
    />}
    {!ready && !failed && <Loading lang={lang} />}
    {failed && <LoadError lang={lang} retry={retry} />}
    {progress && <StudyProgress value={progress} close={() => setProgress(undefined)} />}
    {account && <AccountSheet {...account} close={() => setAccount(undefined)} />}
  </View>;
}

// SDK cancellation can reject during teardown. Always settle the bridge request
// and never leave an unhandled rejection while the WebView is being removed.
async function stopSpeech(): Promise<boolean> {
  try {
    await Speech.stop();
    return true;
  } catch {
    return false;
  }
}

async function playSpeech(text: string, language: string, rate: number, partner: boolean, isCurrent: () => boolean, done: (result: object) => void, boundary?: (charIndex: number) => void) {
  try {
    const arabic = /^ar(?:[-_]|$)/i.test(language);
    // Expo's iOS adapter maps AVSpeechSynthesisVoiceQuality.premium to "Default".
    // Inspect the native identifier too, or Enhanced beats an installed Premium
    // voice. Do not infer Apple's Spoken Content selection: no public API exposes
    // that preference to expo-speech.
    const quality = (voice: Speech.Voice) => {
      const label = `${voice.quality} ${voice.identifier} ${voice.name}`;
      return /premium/i.test(label) ? 2 : /enhanced/i.test(label) ? 1 : 0;
    };
    let installed = await Speech.getAvailableVoicesAsync();
    if (!installed.length && isCurrent()) {
      // On a cold start iOS may not have finished exposing downloaded voices.
      await new Promise(resolve => setTimeout(resolve, 250));
      installed = await Speech.getAvailableVoicesAsync();
    }
    const voices = language === 'zh-CN'
      ? installed.filter(item => /^(?:zh(?:[-_](?:CN|Hans|TW)(?:[-_]|$)|$)|cmn(?:[-_]|$))/i.test(item.language))
        .sort((a, b) => quality(b) - quality(a)
          || Number(/(?:CN|Hans)/i.test(b.language)) - Number(/(?:CN|Hans)/i.test(a.language)))
      : arabic ? installed.filter(item => /^ar(?:[-_]|$)/i.test(item.language))
        .sort((a, b) => Number(/^ar[-_]SA$/i.test(b.language)) - Number(/^ar[-_]SA$/i.test(a.language))
          || quality(b) - quality(a)) : [];
    const voice = partner && voices.length > 1 ? voices[1] : voices[0];
    if (!isCurrent()) { done({ ok: false }); return; }
    if ((language === 'zh-CN' || arabic) && !voice) { done({ ok: false, unavailable: true }); return; }
    Speech.speak(text, {
      language: voice?.language ?? language, voice: voice?.identifier, rate,
      // The WebView's game sounds must not control the native speech session.
      // Let AVSpeechSynthesizer manage its audio route, interruptions and ducking.
      useApplicationAudioSession: false,
      onBoundary: (event?: { charIndex?: number }) => {
        const index = event?.charIndex;
        if (isCurrent() && typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < text.length) boundary?.(index);
      },
      onDone: () => done({ ok: true }), onStopped: () => done({ ok: false }),
      onError: () => done({ ok: false, unavailable: true }),
    });
  } catch {
    done({ ok: false, unavailable: true });
  }
}

async function shareCertificate(text: string, image: unknown) {
  const prefix = 'data:image/png;base64,';
  if (typeof image !== 'string' || !image.startsWith(prefix) || !/^[A-Za-z0-9+/=]+$/.test(image.slice(prefix.length))) {
    return Share.share({ message: text });
  }
  const file = new File(Paths.cache, 'hanzi-path-certificate.png');
  try {
    file.write(image.slice(prefix.length), { encoding: 'base64' });
    return await Share.share({ message: text, url: file.uri });
  } finally {
    if (file.exists) file.delete();
  }
}

const styles = StyleSheet.create({ container: { flex: 1, backgroundColor: palette.dark.background } });
