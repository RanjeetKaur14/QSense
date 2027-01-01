/** Grouping surface. OWNER: Role 3. */
import React from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors, radius, space } from '@/constants/theme';

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  raised?: boolean;
}

const Card: React.FC<Props> = ({ children, onPress, style, raised }) => {
  const content = (
    <View style={[styles.card, raised && styles.raised, style]}>{children}</View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.sm,
  },
  raised: { backgroundColor: colors.surfaceRaised, borderColor: colors.borderStrong },
  pressed: { opacity: 0.72 },
});

export default Card;
