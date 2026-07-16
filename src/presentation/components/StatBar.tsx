import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

const MAX_STAT_VALUE = 200;

const STAT_LABELS: Record<string, string> = {
  hp: 'HP',
  attack: 'Ataque',
  defense: 'Defensa',
  'special-attack': 'At. Especial',
  'special-defense': 'Def. Especial',
  speed: 'Velocidad',
};

export function StatBar({ name, value, delay = 0 }: { name: string; value: number; delay?: number }) {
  const label = STAT_LABELS[name] ?? name;
  const widthPercent = Math.min(100, (value / MAX_STAT_VALUE) * 100);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: widthPercent,
      duration: 600,
      delay,
      useNativeDriver: false,
    }).start();
  }, [progress, widthPercent, delay]);

  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            { width: progress.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) },
          ]}
        />
      </View>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 4 },
  label: { width: 90, fontSize: 12, color: theme.colors.textMuted },
  track: { flex: 1, height: 8, backgroundColor: theme.colors.border, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: theme.colors.primary, borderRadius: 4 },
  value: { width: 32, fontSize: 12, textAlign: 'right', color: theme.colors.text },
});
