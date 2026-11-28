import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { label, palette, type Appearance, type Language } from './hanzi-ui';

export type Progress = {
  lang: Language; theme: Appearance; goal: number; todayXP: number; xp: number; streak: number; learned: number;
};

export function StudyProgress({ value, close }: { value: Progress; close: () => void }) {
  const { lang, theme, goal, todayXP, xp, streak, learned } = value;
  const colors = palette[theme];
  const arabic = lang === 'ar';
  const format = new Intl.NumberFormat(arabic ? 'ar' : 'en');
  const ratio = goal > 0 ? Math.min(1, todayXP / goal) : 0;
  const title = label(lang, 'Study progress', 'تقدّم الدراسة');
  const closeLabel = label(lang, 'Done', 'تم');
  const contentDirection = { textAlign: arabic ? 'right' as const : 'left' as const };
  return <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={close}>
    <SafeAreaView style={[styles.page, { backgroundColor: colors.background }]}>
      <Text accessibilityRole="header" style={[styles.title, contentDirection, { color: colors.foreground }]}>{title}</Text>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <Text style={[styles.label, contentDirection, { color: colors.muted }]}>{label(lang, 'Daily XP goal', 'هدف الخبرة اليومي')}</Text>
        <Text style={[styles.number, contentDirection, { color: colors.foreground }]}>{format.format(todayXP)} / {format.format(goal)}</Text>
        <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }} style={[styles.track, arabic && { alignItems: 'flex-end' }]}>
          <View style={{ width: `${ratio * 100}%`, height: '100%', backgroundColor: colors.gold }} />
        </View>
      </View>
      {([
        [label(lang, 'Words learned', 'الكلمات التي تعلّمتها'), learned],
        [label(lang, 'Total XP', 'إجمالي نقاط الخبرة'), xp],
        [label(lang, 'Current streak', 'أيام الدراسة المتتالية'), streak],
      ] as const).map(([name, number]) => <View key={name} style={[styles.row, arabic && { flexDirection: 'row-reverse' }, { backgroundColor: colors.surface }]}>
        <Text style={[styles.label, { color: colors.foreground }]}>{name}</Text><Text style={[styles.count, { color: colors.gold }]}>{format.format(number)}</Text>
      </View>)}
      <Pressable testID="close-progress" accessibilityRole="button" onPress={close} style={[styles.done, { borderColor: colors.gold }]}>
        <Text style={[styles.label, { color: colors.gold }]}>{closeLabel}</Text>
      </Pressable>
    </SafeAreaView>
  </Modal>;
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 20, paddingVertical: 16, gap: 8 },
  title: { fontSize: 26, fontWeight: '800', marginBottom: 4 },
  card: { borderRadius: 16, padding: 14, gap: 8 },
  label: { fontSize: 16, fontWeight: '600' },
  number: { fontSize: 30, fontWeight: '800' },
  track: { height: 9, borderRadius: 5, overflow: 'hidden', backgroundColor: 'rgba(150,120,85,0.22)' },
  row: { minHeight: 48, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  count: { fontSize: 19, fontWeight: '800' },
  done: { marginTop: 4, minHeight: 46, justifyContent: 'center', borderRadius: 12, borderWidth: 1, padding: 11, alignItems: 'center' },
});
