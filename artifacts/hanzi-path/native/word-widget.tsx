import { Text, VStack } from '@expo/ui/swift-ui';
import { background, font, foregroundStyle, padding } from '@expo/ui/swift-ui/modifiers';
import { createWidget } from 'expo-widgets';

export type WordWidgetProps = {
  lang: string; streak: number; xp: number; done: boolean;
  word: { h: string; p: string; m: string } | null;
  fest: { n: string; d: number } | null;
};
export const dailyWidget = createWidget<WordWidgetProps>('HanziDaily', (props, environment) => {
  'widget';
  const ar = props.lang === 'ar';
  return <VStack alignment={ar ? 'trailing' : 'leading'} spacing={3}
    modifiers={[padding({ all: 10 }), background('#17110e')]}>
    <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle('#e8b65c')]}>
      {ar ? `مسار هانزي · سلسلة ${props.streak}` : props.lang==='zh' ? `汉字之路 · 连续 ${props.streak} 天` : `Hanzi Path · ${props.streak}-day streak`}
    </Text>
    <Text modifiers={[font({ size: 28, weight: 'bold' }), foregroundStyle('#f8eedb')]}>{props.word?.h ?? '汉字之路'}</Text>
    <Text modifiers={[font({ size: 13 }), foregroundStyle('#e8b65c')]}>{props.word?.p ?? ''}</Text>
    <Text modifiers={[font({ size: 13 }), foregroundStyle('#f8eedb')]}>{props.word?.m ?? (ar ? 'افتح التطبيق لتحديث أداتك' : props.lang==='zh' ? '打开应用以更新小组件' : 'Open the app to update your widget')}</Text>
    {environment.widgetFamily === 'systemMedium' && props.fest
      ? <Text modifiers={[font({ size: 12 }), foregroundStyle('#e8b65c')]}>{`${props.fest.n} · ${props.fest.d} ${ar ? 'يوم' : props.lang==='zh' ? '天' : 'days'}`}</Text>
      : <Text modifiers={[font({ size: 12 }), foregroundStyle('#f8eedb')]}>{props.done ? (ar ? 'درست اليوم' : props.lang==='zh' ? '今日已学习' : 'Studied today') : (ar ? 'درس قصير عندما تكون مستعدًا' : props.lang==='zh' ? '方便时来学一小课吧' : 'A short lesson when you’re ready')}</Text>}
  </VStack>;
}, { lang: 'en', streak: 0, xp: 0, done: false, word: null, fest: null });
