import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Apple from 'expo-apple-authentication';
import { onAuthStateChanged, signOut, type User } from '@firebase/auth';
import { authAvailable, deleteAccount, getAccountAuth, signInWithProvider } from '../auth/firebase.ios';
import { accountError } from '../auth/account-errors';
import { label, palette } from './hanzi-ui';
import type { AccountSheetProps } from './AccountSheet';

type Task = 'apple' | 'google' | 'signout' | 'delete';
const googleMark = require('../assets/images/google-g.png') as number;

export default function AccountSheet({ lang, theme, close }: AccountSheetProps) {
  const colors = palette[theme];
  const ar = lang === 'ar';
  const t = (en: string, arabic: string) => label(lang, en, arabic);
  const direction = { textAlign: ar ? 'right' as const : 'left' as const, writingDirection: ar ? 'rtl' as const : 'ltr' as const };
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed' | 'unavailable'>(authAvailable ? 'loading' : 'unavailable');
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState<Task | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string }>();
  const running = useRef(false);

  useEffect(() => {
    if (!authAvailable) return;
    let live = true;
    let unsubscribe: (() => void) | undefined;
    void Promise.all([getAccountAuth(), Apple.isAvailableAsync()]).then(([auth, supported]) => {
      if (!live) return;
      // On iOS, offer Apple alongside Google rather than enabling Google alone.
      if (!supported) { setState('unavailable'); return; }
      unsubscribe = onAuthStateChanged(auth, current => {
        if (!live) return;
        setUser(current);
        setState('ready');
      }, error => {
        if (live) {
          setState('failed');
          const issue = accountError(error, ar, lang === 'zh');
          if (issue) setFeedback({ type: 'error', message: `${issue.message}\n${issue.reference}` });
        }
      });
    }).catch(error => {
      if (live) {
        setState('failed');
        const issue = accountError(error, ar, lang === 'zh');
        if (issue) setFeedback({ type: 'error', message: `${issue.message}\n${issue.reference}` });
      }
    });
    return () => { live = false; unsubscribe?.(); };
  }, [reload]);

  async function run(task: Task) {
    if (running.current) return;
    running.current = true;
    setBusy(task);
    setFeedback(undefined);
    try {
      if (task === 'apple' || task === 'google') {
        await signInWithProvider(task);
      } else if (task === 'signout') {
        await signOut(await getAccountAuth());
      } else if (user) {
        await deleteAccount(user);
        setFeedback({ type: 'success', message: t('Account deleted. Your study progress is still on this device.', 'تم حذف الحساب. لا يزال تقدمك الدراسي محفوظًا على هذا الجهاز.') });
      }
    } catch (error: unknown) {
      const code = error && typeof error === 'object' && 'code' in error ? error.code : null;
      if (code === 'ERR_REQUEST_CANCELED' || code === 'cancelled') {
        if (task === 'delete') setFeedback({ type: 'error', message: t('Deletion cancelled. Your account was not deleted.', 'أُلغي الحذف. لم يُحذف حسابك.') });
        return;
      }
      const issue = accountError(error, ar, lang === 'zh');
      if (issue) setFeedback({ type: 'error', message: `${task === 'google' && lang === 'zh'
        ? 'Google 登录暂时无法使用，请选择 Apple 或访客。' : issue.message}\n${issue.reference}` });
    } finally {
      running.current = false;
      setBusy(null);
    }
  }

  function confirmDelete() {
    Alert.alert(
      t('Delete your account?', 'هل تريد حذف حسابك؟'),
      t('This permanently deletes your app account, its cloud backup and shared organisation seat. You’ll verify your identity first. Your local study progress stays on this device. Apple subscriptions are NOT cancelled: manage them in iPhone Settings → your name → Subscriptions. A shared account or seat may also affect access in other Kinzhal apps.',
        'يُحذف حساب التطبيق ونسخته السحابية ومقعد الجهة المشترك نهائيًا بعد التحقق من هويتك. يبقى تقدمك المحلي على الجهاز. لا تُلغى اشتراكات Apple: أدرها من إعدادات الآيفون ← اسمك ← الاشتراكات. قد يتأثر الوصول في تطبيقات Kinzhal الأخرى إذا كان الحساب أو المقعد مشتركًا.'),
      [
        { text: t('Cancel', 'إلغاء'), style: 'cancel' },
        { text: t('Delete account', 'احذف الحساب'), style: 'destructive', onPress: () => { void run('delete'); } },
      ],
    );
  }

  const closeIfIdle = () => { if (!running.current) close(); };
  const closeLabel = user ? t('Done', 'تم') : t('Continue as guest', 'تابع كضيف');
  return <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={closeIfIdle}>
    <SafeAreaView style={[styles.page, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.title, direction, { color: colors.foreground }]}>{t('Your account', 'حسابك')}</Text>
        <Text style={[styles.copy, direction, { color: colors.muted }]}>
          {t('Sign-in is optional. Your lessons, games and study progress stay on this device.', 'تسجيل الدخول اختياري. تبقى دروسك وألعابك وتقدمك الدراسي على هذا الجهاز.')}
        </Text>
        {state === 'loading' && <ActivityIndicator color={colors.gold} accessibilityLabel={t('Loading account', 'جارٍ تحميل الحساب')} />}
        {state === 'unavailable' && <Text style={[styles.copy, direction, { color: colors.muted }]}>
          {t('Apple and Google sign-in needs an enabled, signed iOS build. It is unavailable in Expo Go. If you are using an older build, install the updated TestFlight version. You can continue as a guest.', 'يتطلب تسجيل الدخول باستخدام Apple وGoogle نسخة iOS موقّعة ومفعّلًا فيها تسجيل الدخول، ولا يتوفر في Expo Go. إذا كنت تستخدم نسخة قديمة، ثبّت النسخة المحدّثة من TestFlight. يمكنك المتابعة كضيف.')}
        </Text>}
        {state === 'failed' && <>
          <Text accessibilityRole="alert" style={[styles.copy, direction, { color: colors.muted }]}>{t('Could not load your account.', 'تعذّر تحميل حسابك.')}</Text>
          <Pressable testID="retry-account" accessibilityRole="button" style={[styles.outline, { borderColor: colors.gold }]} onPress={() => { setState('loading'); setReload(count => count + 1); }}>
            <Text style={[styles.buttonLabel, { color: colors.gold }]}>{t('Try again', 'حاول مجددًا')}</Text>
          </Pressable>
        </>}
        {state === 'ready' && !user && <View style={styles.actions} pointerEvents={busy ? 'none' : 'auto'} accessibilityState={{ busy: !!busy }}>
          <Apple.AppleAuthenticationButton
            testID="sign-in-apple"
            buttonType={Apple.AppleAuthenticationButtonType.SIGN_IN}
            buttonStyle={Apple.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={12}
            style={styles.apple}
            onPress={() => { void run('apple'); }}
          />
          <Pressable testID="sign-in-google" accessibilityRole="button" disabled={!!busy}
            onPress={() => { void run('google'); }} style={[styles.google, ar && styles.reverse]}>
            <Image source={googleMark} style={styles.mark} accessible={false} />
            <Text style={[styles.buttonLabel, styles.googleText]}>{lang === 'zh' ? '通过 Google 登录' : t('Sign in with Google', 'تسجيل الدخول باستخدام Google')}</Text>
          </Pressable>
        </View>}
        {state === 'ready' && user && <>
          <View style={[styles.profile, { backgroundColor: colors.surface }]}>
            <Text style={[styles.buttonLabel, direction, { color: colors.foreground }]}>{t('Signed in', 'تم تسجيل الدخول')}</Text>
            {!!(user.displayName || user.email) && <Text selectable style={[styles.copy, direction, { color: colors.muted }]}>{user.displayName || user.email}</Text>}
            {user.providerData.length > 0 && <Text style={[styles.copy, direction, { color: colors.muted }]}>
              {user.providerData.map(item => item.providerId === 'apple.com' ? 'Apple' : item.providerId === 'google.com' ? 'Google' : '').filter(Boolean).join(' · ')}
            </Text>}
          </View>
          <Pressable testID="sign-out" accessibilityRole="button" disabled={!!busy} onPress={() => { void run('signout'); }} style={[styles.outline, { borderColor: colors.gold }]}>
            <Text style={[styles.buttonLabel, { color: colors.gold }]}>{t('Sign out', 'سجّل الخروج')}</Text>
          </Pressable>
          <Pressable testID="delete-account" accessibilityRole="button" disabled={!!busy} onPress={confirmDelete} style={styles.outline}>
            <Text style={[styles.buttonLabel, { color: theme === 'dark' ? '#ffaaa4' : '#922b23' }]}>{t('Delete account', 'احذف الحساب')}</Text>
          </Pressable>
          <Pressable testID="manage-subscriptions" accessibilityRole="link" disabled={!!busy}
            onPress={() => { void Linking.openURL('https://apps.apple.com/account/subscriptions').catch(() => {
              setFeedback({type:'error',message:t('Could not open Apple subscriptions. Manage them in iPhone Settings → your name → Subscriptions.',
                'تعذّر فتح اشتراكات Apple. أدرها من إعدادات الآيفون ← اسمك ← الاشتراكات.')});
            }); }} style={[styles.outline,{borderColor:colors.gold}]}>
            <Text style={[styles.buttonLabel,{color:colors.gold}]}>{t('Manage Apple subscriptions','إدارة اشتراكات Apple')}</Text>
          </Pressable>
        </>}
        {busy && <ActivityIndicator color={colors.gold} accessibilityLabel={t('Please wait', 'يُرجى الانتظار')} />}
        {feedback && <Text accessibilityRole={feedback.type === 'error' ? 'alert' : 'text'} accessibilityLiveRegion="polite" style={[styles.copy, direction, { color: colors.foreground }]}>{feedback.message}</Text>}
        <Pressable testID="close-account" accessibilityRole="button" disabled={!!busy} onPress={closeIfIdle} style={[styles.outline, { borderColor: colors.muted }]}>
          <Text style={[styles.buttonLabel, { color: colors.foreground }]}>{closeLabel}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { paddingHorizontal: 20, paddingVertical: 16, gap: 12 },
  title: { fontSize: 26, fontWeight: '800' },
  copy: { fontSize: 15, lineHeight: 22 },
  actions: { gap: 10 },
  apple: { width: '100%', height: 48 },
  google: { minHeight: 48, backgroundColor: '#fff', borderColor: '#747775', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 12 },
  googleText: { color: '#1f1f1f', flexShrink: 1 },
  reverse: { flexDirection: 'row-reverse' },
  mark: { width: 20, height: 20 },
  profile: { borderRadius: 14, padding: 12, gap: 4 },
  outline: { minHeight: 46, paddingVertical: 10, paddingHorizontal: 12, borderWidth: 1, borderColor: 'transparent', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buttonLabel: { fontSize: 16, fontWeight: '600' },
});
