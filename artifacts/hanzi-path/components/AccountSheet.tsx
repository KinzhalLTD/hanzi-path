import type { Appearance, Language } from './hanzi-ui';
import { Modal, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { label, palette } from './hanzi-ui';

export type AccountSheetProps = { lang: Language; theme: Appearance; close: () => void };
// No provider emulation on unsupported platforms.
export default function AccountSheet({ lang, theme, close }: AccountSheetProps) {
  const colors = palette[theme];
  const direction = { textAlign: lang==='ar'?'right' as const:'left' as const };
  return <Modal visible animationType="slide" onRequestClose={close}>
    <SafeAreaView style={[styles.page,{backgroundColor:colors.background}]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text accessibilityRole="header" style={[styles.title,direction,{color:colors.foreground}]}>{label(lang,'Your account','حسابك')}</Text>
        <Text style={[styles.copy,direction,{color:colors.muted}]}>{label(lang,
          'Apple and Google sign-in is available in the enabled, signed iOS app. This preview supports guest study only. Your progress stays on this device.',
          'يتوفر تسجيل الدخول باستخدام Apple وGoogle في نسخة iOS الموقّعة والمفعّل فيها تسجيل الدخول. تتيح هذه المعاينة الدراسة كضيف فقط. يبقى تقدمك محفوظًا على هذا الجهاز.')}</Text>
        <Pressable accessibilityRole="button" onPress={close} style={[styles.close,{borderColor:colors.gold}]}>
          <Text style={[styles.copy,{color:colors.gold}]}>{label(lang,'Continue as guest','تابع كضيف')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  </Modal>;
}
const styles = StyleSheet.create({
  page:{flex:1},content:{paddingHorizontal:20,paddingVertical:16,gap:12},title:{fontSize:24,fontWeight:'700'},
  copy:{fontSize:15,lineHeight:22},close:{minHeight:46,justifyContent:'center',borderWidth:1,borderRadius:12,padding:10,alignItems:'center'},
});
