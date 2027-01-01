/** Shared loading state. OWNER: Role 3. Roles 1 and 4 use this one. */
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, space, type as typography } from '@/constants/theme';

const LoadingView: React.FC<{ message?: string }> = ({ message = 'Reading the queue\u2026' }) => (
  <View style={styles.wrap} accessibilityRole="progressbar">
    <ActivityIndicator color={colors.stamp} size="large" />
    <Text style={styles.text}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  wrap: { paddingVertical: space.xxl, alignItems: 'center', gap: space.md },
  text: { ...typography.small, color: colors.textMuted },
});

export default LoadingView;
