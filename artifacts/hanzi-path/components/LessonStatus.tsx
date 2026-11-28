import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { palette, label, type Language } from './hanzi-ui';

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
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: palette.dark.background },
  note: { textAlign: 'center', color: palette.dark.foreground, fontSize: 16 },
  action: { backgroundColor: palette.dark.gold, borderRadius: 14, minHeight: 46, justifyContent: 'center', paddingVertical: 10, paddingHorizontal: 22 },
  actionText: { color: palette.light.foreground, fontWeight: '700', fontSize: 15 },
});
