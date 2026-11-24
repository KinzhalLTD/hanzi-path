import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import LessonView from './LessonView';
import { palette, label, type Language } from './hanzi-ui';

export default function Experience() {
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  return (
    <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={[styles.page, { backgroundColor: palette[theme].background }]}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <LessonView lang={lang} onLanguage={setLang} onTheme={setTheme} />
    </SafeAreaView>
  );
}

export function Loading({ lang }: { lang: Language }) {
  return <View style={styles.center} accessibilityRole="progressbar">
    <ActivityIndicator color={palette.dark.gold} size="large" />
    <Text style={styles.note}>{label(lang, 'Opening Hanzi Path…', 'جارٍ فتح مسار هانزي…')}</Text>
  </View>;
}

export function LoadError({ lang, retry }: { lang: Language; retry: () => void }) {
  return <View style={styles.center}>
    <Text style={styles.note}>{label(lang, 'Hanzi Path couldn’t open. Your saved progress was not erased.', 'تعذّر فتح مسار هانزي. لم يُحذف تقدمك المحفوظ.')}</Text>
    <Pressable testID="retry-hanzi" accessibilityRole="button" onPress={retry} style={styles.action}>
      <Text style={styles.actionText}>{label(lang, 'Try again', 'حاول مجددًا')}</Text>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32, backgroundColor: palette.dark.background },
  note: { textAlign: 'center', color: palette.dark.foreground, fontSize: 16 },
  action: { backgroundColor: palette.dark.gold, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 24 },
  actionText: { color: palette.light.foreground, fontWeight: '700', fontSize: 15 },
});
