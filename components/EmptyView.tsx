/** Shared empty state — an invitation to act, not a dead end. OWNER: Role 3. */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space, type as typography } from '@/constants/theme';
import Button from './Button';

interface Props {
  title: string;
  detail: string;
  actionLabel?: string;
  onAction?: () => void;
}

const EmptyView: React.FC<Props> = ({ title, detail, actionLabel, onAction }) => (
  <View style={styles.wrap}>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.detail}>{detail}</Text>
    {actionLabel && onAction ? (
      <Button label={actionLabel} onPress={onAction} variant="secondary" />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: { paddingVertical: space.xl, gap: space.sm },
  title: { ...typography.heading, color: colors.text },
  detail: { ...typography.body, color: colors.textMuted, marginBottom: space.xs },
});

export default EmptyView;
