/**
 * THE SIGNATURE ELEMENT.
 * OWNER: Role 3.
 *
 * REDESIGNED 2026-08-23: previously a black LED-panel look-alike — the
 * most literal version of the "dark app, one bright accent" default.
 * Q-Sense's world is a paper token slip, not a digital display, so this
 * is now a ticket stub: paper-toned, dashed like a tear-off perforation,
 * with the two numbers set apart by a dashed divider rather than a glowing
 * track. Normal system type throughout, set bold where the number is the
 * point — no monospace or display-face effect.
 *
 * It reads tokens and nothing else. It does not compute a wait.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, space, type as typography } from '@/constants/theme';
import Eyebrow from './Eyebrow';

interface Props {
  currentToken: number;
  userToken: number;
}

const TokenBoard: React.FC<Props> = ({ currentToken, userToken }) => {
  const ahead = Math.max(0, userToken - currentToken);
  return (
    <View style={styles.board}>
      <View style={styles.row}>
        <View style={styles.cell}>
          <Eyebrow tone="stamp">Now serving</Eyebrow>
          <Text style={styles.numberLive}>{currentToken}</Text>
        </View>
        <View style={styles.divider} />
        <View style={[styles.cell, styles.cellRight]}>
          <Eyebrow>Your token</Eyebrow>
          <Text style={styles.numberYours}>{userToken}</Text>
        </View>
      </View>
      <Text style={styles.gapLabel}>{ahead === 0 ? 'You are next' : `${ahead} ahead of you`}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  board: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    padding: space.lg,
    gap: space.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  cell: { flex: 1, gap: space.xs },
  cellRight: { alignItems: 'flex-end' },
  divider: {
    width: 1,
    alignSelf: 'stretch',
    marginHorizontal: space.lg,
    borderStyle: 'dashed',
    borderLeftWidth: 1,
    borderColor: colors.border,
  },
  numberLive: { ...typography.numeralLarge, color: colors.stamp },
  numberYours: { ...typography.numeralLarge, color: colors.text },
  gapLabel: { ...typography.small, color: colors.textFaint, textAlign: 'center' },
});

export default TokenBoard;
