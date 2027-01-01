/**
 * Shared error state. OWNER: Role 3. Roles 1 and 4 use this one.
 * Turns an ApiError code into the copy held in constants/errorMessages.ts.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ApiError } from '@/api/client';
import { messageForCode } from '@/constants/errorMessages';
import { colors, radius, space, type as typography } from '@/constants/theme';
import Button from './Button';

interface Props {
  error: unknown;
  onRetry?: () => void;
  retryLabel?: string;
}

const ErrorView: React.FC<Props> = ({ error, onRetry, retryLabel = 'Try again' }) => {
  const code = error instanceof ApiError ? String(error.code) : 'INTERNAL_ERROR';
  const fallback = error instanceof Error ? error.message : undefined;
  const { title, detail } = messageForCode(code, fallback);

  return (
    <View style={styles.wrap}>
      <Text style={styles.code}>{code}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.detail}>{detail}</Text>
      {onRetry ? <Button label={retryLabel} onPress={onRetry} variant="secondary" /> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.sm,
  },
  code: { ...typography.eyebrow, color: colors.danger },
  title: { ...typography.heading, color: colors.text },
  detail: { ...typography.body, color: colors.textMuted, marginBottom: space.xs },
});

export default ErrorView;
