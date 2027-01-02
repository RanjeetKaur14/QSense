/**
 * Shows the backend's confidence (0-1) as a filled track.
 * OWNER: Role 3. The value is displayed, never derived here.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type as typography } from '@/constants/theme';

const describe = (confidence: number) => {
  if (confidence >= 0.75) return 'Backed by plenty of recent reports';
  if (confidence >= 0.5) return 'Backed by a handful of recent reports';
  return 'Backed by very few reports so far';
};

const ConfidenceBar: React.FC<{ confidence: number }> = ({ confidence }) => {
  const clamped = Math.max(0, Math.min(1, confidence));
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={styles.label}>Confidence</Text>
        <Text style={styles.value}>{Math.round(clamped * 100)}%</Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${clamped * 100}%` }]} />
      </View>
      <Text style={styles.caption}>{describe(clamped)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: space.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  label: { ...typography.small, color: colors.textMuted },
  value: { ...typography.small, color: colors.text, fontWeight: '600' },
  track: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: { height: 6, borderRadius: radius.pill, backgroundColor: colors.stampDim },
  caption: { ...typography.small, color: colors.textFaint },
});

export default ConfidenceBar;
