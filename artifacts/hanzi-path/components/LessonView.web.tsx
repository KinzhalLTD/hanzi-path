import { createElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Loading } from './LessonStatus';
import { palette, type LessonViewProps } from './hanzi-ui';

export default function LessonView({ lang }: LessonViewProps) {
  const [loading, setLoading] = useState(true);
  return <View style={styles.frame}>
    {createElement('iframe', {
      title: 'Hanzi Path · مسار هانزي',
      src: './hanzi-path.html',
      onLoad: () => setLoading(false),
      style: { flex: 1, width: '100%', border: 0, backgroundColor: palette.dark.background },
      allow: "microphone 'none'; camera 'none'; geolocation 'none'",
    })}
    {loading && <Loading lang={lang} />}
  </View>;
}

const styles = StyleSheet.create({ frame: { flex: 1, backgroundColor: palette.dark.background } });
