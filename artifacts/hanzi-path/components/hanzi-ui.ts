import chinese from '../localization/zh-common.json';
export type Language = 'en' | 'ar' | 'zh';
export type Appearance = 'dark' | 'light';
export type LessonViewProps = {
  lang: Language;
  onLanguage: (lang: Language) => void;
  onTheme: (theme: Appearance) => void;
};
export const label = (lang: Language, en: string, ar: string) => lang === 'ar' ? ar : lang === 'zh' ? chinese[en as keyof typeof chinese] ?? en : en;
export const palette = {
  dark: { background: '#0d0908', surface: '#231915', foreground: '#f6efe6', muted: '#bcaa9b', gold: '#e8b65c' },
  light: { background: '#f3eadb', surface: '#fffaf1', foreground: '#241a14', muted: '#655445', gold: '#84560a' },
};
