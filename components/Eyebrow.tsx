/** Micro-label above a value. Encodes what the number is, never decoration. */
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { colors, type as typography } from '@/constants/theme';

const Eyebrow: React.FC<{ children: string; tone?: 'muted' | 'stamp' }> = ({
  children,
  tone = 'muted',
}) => (
  <Text style={[styles.text, tone === 'stamp' && styles.stamp]}>{children.toUpperCase()}</Text>
);

const styles = StyleSheet.create({
  text: { ...typography.eyebrow, color: colors.textFaint },
  stamp: { color: colors.stamp },
});

export default Eyebrow;
