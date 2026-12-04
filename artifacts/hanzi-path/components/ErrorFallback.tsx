import React, { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import { reloadAppAsync } from 'expo';
import { recentSteps } from './diagnostics';
import { palette } from './hanzi-ui';

export type ErrorFallbackProps = {
  error: Error;
  resetError: () => void;
};

type Lang = 'en' | 'ar' | 'zh';
const copy = {
  en: {
    title: 'Something went wrong', body: 'Your saved progress is safe. Tap Try again to reopen Hanzi Path.',
    retry: 'Try again', show: 'Show error details', hide: 'Hide error details', share: 'Share details',
    email: 'Email support', hint: 'A screenshot of these details helps us fix the problem.',
  },
  ar: {
    title: 'حدث خطأ ما', body: 'تقدمك المحفوظ بأمان. اضغط «حاول مجددًا» لإعادة فتح مسار هانزي.',
    retry: 'حاول مجددًا', show: 'عرض تفاصيل الخطأ', hide: 'إخفاء تفاصيل الخطأ', share: 'مشاركة التفاصيل',
    email: 'راسل الدعم', hint: 'لقطة شاشة لهذه التفاصيل تساعدنا على إصلاح المشكلة.',
  },
  zh: {
    title: '出现了问题', body: '你保存的进度是安全的。点按“重试”重新打开汉字之路。',
    retry: '重试', show: '显示错误详情', hide: '隐藏错误详情', share: '分享详情',
    email: '联系支持', hint: '截图这些详情可以帮助我们修复问题。',
  },
} as const;

function deviceLanguage(): Lang {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
    return locale.startsWith('ar') ? 'ar' : locale.startsWith('zh') ? 'zh' : 'en';
  } catch {
    return 'en';
  }
}

function describe(error: Error) {
  const version = Constants.expoConfig?.version ?? '?';
  const build = Constants.expoConfig?.ios?.buildNumber ?? '?';
  const stack = (error.stack ?? '').split('\n').slice(0, 6).join('\n');
  return [
    `Hanzi Path ${version} (${build}) · ${Platform.OS} ${String(Platform.Version)}`,
    `${error.name || 'Error'}: ${String(error.message).slice(0, 400)}`,
    stack && `Stack:\n${stack}`,
    `Steps:\n${recentSteps().join('\n') || '-'}`,
  ].filter(Boolean).join('\n\n');
}

export function ErrorFallback({ error, resetError }: ErrorFallbackProps) {
  const [open, setOpen] = useState(false);
  const lang = deviceLanguage();
  const t = copy[lang];
  const rtl = lang === 'ar';
  const colors = palette.dark;
  const details = describe(error);

  const restart = async () => {
    try {
      await reloadAppAsync();
    } catch {
      resetError();
    }
  };

  const button = (label: string, onPress: () => void, primary = false, testID?: string) => (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, primary ? { backgroundColor: colors.gold } : { borderColor: colors.gold, borderWidth: 1 }, { opacity: pressed ? 0.85 : 1 }]}
    >
      <Text style={[styles.buttonText, { color: primary ? palette.light.foreground : colors.gold }]}>{label}</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={[styles.page, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.foreground }]}>{t.title}</Text>
        <Text style={[styles.body, { color: colors.muted, writingDirection: rtl ? 'rtl' : 'ltr' }]}>{t.body}</Text>
        {button(t.retry, () => { void restart(); }, true, 'error-retry')}
        {button(open ? t.hide : t.show, () => setOpen(value => !value), false, 'error-details')}
        {open && <>
          <Text style={[styles.body, { color: colors.muted, writingDirection: rtl ? 'rtl' : 'ltr' }]}>{t.hint}</Text>
          <View style={[styles.details, { backgroundColor: colors.surface }]}>
            <Text selectable style={[styles.mono, { color: colors.foreground }]}>{details}</Text>
          </View>
          {button(t.share, () => { void Share.share({ message: details }).catch(() => {}); })}
          {button(t.email, () => {
            const url = `mailto:it@kinbss.org?subject=${encodeURIComponent('Hanzi Path error')}&body=${encodeURIComponent(details)}`;
            void Linking.openURL(url).catch(() => {});
          })}
        </>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 14 },
  title: { fontSize: 26, fontWeight: '800', textAlign: 'center' },
  body: { fontSize: 16, lineHeight: 23, textAlign: 'center' },
  button: { minHeight: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  details: { borderRadius: 12, padding: 12 },
  mono: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: 12, lineHeight: 17 },
});
