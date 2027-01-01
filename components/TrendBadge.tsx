/**
 * Renders a §20 trend value. OWNER: Role 3, used by Role 4 too.
 * The four API values are the only four this component knows.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type as typography } from '@/constants/theme';
import type { Trend } from '@/types';

const PRESENTATION: Record<Trend, { label: string; color: string; arrow: string }> = {
  INCREASING: { label: 'Queue growing', color: colors.increasing, arrow: '\u2191' },
  DECREASING: { label: 'Queue shrinking', color: colors.decreasing, arrow: '\u2193' },
  STABLE: { label: 'Queue steady', color: colors.stable, arrow: '\u2192' },
  UNKNOWN: { label: 'Not enough readings', color: colors.unknown, arrow: '\u2014' },
};

const TrendBadge: React.FC<{ trend: Trend }> = ({ trend }) => {
  const { label, color, arrow } = PRESENTATION[trend];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.arrow, { color }]}>{arrow}</Text>
      <Text style={[styles.label, { color }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.sm,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: space.xs + 2,
    paddingHorizontal: space.md,
  },
  arrow: { fontSize: 15, fontWeight: '700' },
  label: { ...typography.small, fontWeight: '600' },
});

export default TrendBadge;
