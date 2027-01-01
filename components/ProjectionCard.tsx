/**
 * ProjectionCard — owned by Role 4.
 *
 * REDESIGNED 2026-08-23: colors moved from the retired dark/amber theme
 * to the ledger-paper/stamp-ink palette; the hardcoded dark panel
 * background is gone in favour of the normal paper card surface. Kept
 * the timeline structure (a track connecting three related points)
 * rather than a plain label/value list, and normal system type rather
 * than a monospace numeral effect.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, space, type as typography } from '@/constants/theme';
import Eyebrow from './Eyebrow';

interface ProjectionCardProps {
  currentWaitMin: number;
  currentWaitMax: number;
  projection30Min: number;
  projection60Min: number;
}

const Point: React.FC<{ eyebrow: string; value: string; live?: boolean }> = ({
  eyebrow,
  value,
  live,
}) => (
  <View style={styles.point}>
    <Eyebrow tone={live ? 'stamp' : 'muted'}>{eyebrow}</Eyebrow>
    <Text style={[styles.value, live && styles.valueLive]}>{value}</Text>
  </View>
);

export default function ProjectionCard({
  currentWaitMin,
  currentWaitMax,
  projection30Min,
  projection60Min,
}: ProjectionCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Point eyebrow="Right now" value={`${currentWaitMin}\u2013${currentWaitMax}`} live />
        <Point eyebrow="In 30 min" value={`~${projection30Min}`} />
        <Point eyebrow="In 60 min" value={`~${projection60Min}`} />
      </View>
      <View style={styles.trackRow}>
        <View style={styles.dotLive} />
        <View style={styles.track} />
        <View style={styles.dot} />
        <View style={styles.track} />
        <View style={styles.dot} />
      </View>
      <Text style={styles.unit}>minutes to be served</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.sm,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  point: { alignItems: 'flex-start', gap: space.xs, flex: 1 },
  value: { ...typography.numeral, fontSize: 24, color: colors.text },
  valueLive: { color: colors.stamp },
  trackRow: { flexDirection: 'row', alignItems: 'center', height: 8 },
  track: { flex: 1, height: 1, backgroundColor: colors.border },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotLive: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.stamp },
  unit: { ...typography.small, color: colors.textFaint, textAlign: 'right' },
});
