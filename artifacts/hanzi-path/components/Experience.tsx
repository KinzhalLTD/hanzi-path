import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import LessonView from './LessonView';
import { palette, type Language } from './hanzi-ui';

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

const styles = StyleSheet.create({ page: { flex: 1 } });
