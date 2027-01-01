/**
 * RecommendationBanner — owned by Role 4.
 *
 * REDESIGNED 2026-08-23: the original was a box with a colored left
 * border, a bold title, and a body sentence underneath — one of the
 * most common generic/templated card patterns there is. Q-Sense's own
 * visual direction (see constants/theme.ts) is "a stamped government
 * form" — a recommendation fits that world as a stamp, not a card:
 * a short, bold verdict set large, with the reasoning underneath it as
 * a caption rather than a paragraph competing with it for attention.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, space, type as typography } from '@/constants/theme';
import Eyebrow from './Eyebrow';
import type { Recommendation } from '@/types';

interface RecommendationBannerProps {
  recommendation: Recommendation;
}

const COPY: Record<Recommendation, { verdict: string; reason: string; color: string }> = {
  GO_NOW: {
    verdict: 'Go now',
    reason: 'The wait is short and steady at this centre right now.',
    color: colors.success,
  },
  WAIT_AND_GO_LATER: {
    verdict: 'Wait a bit',
    reason: 'The queue is easing — leaving a little later should mean a shorter wait.',
    color: colors.stable,
  },
  CONSIDER_ANOTHER_CENTRE: {
    verdict: 'Try another centre',
    reason: 'A nearby centre is currently moving faster for this service.',
    color: colors.stamp,
  },
  HIGH_WAIT_WARNING: {
    verdict: 'Long wait ahead',
    reason: 'This centre is running slow right now — plan extra time, or come back later.',
    color: colors.danger,
  },
  INSUFFICIENT_DATA: {
    verdict: 'Not enough reports yet',
    reason: 'Nobody has reported the queue here recently, so this can\u2019t be called with confidence.',
    color: colors.unknown,
  },
};

export default function RecommendationBanner({ recommendation }: RecommendationBannerProps) {
  const copy = COPY[recommendation];
  return (
    <View style={styles.container}>
      <Eyebrow tone="muted">Q-Sense recommends</Eyebrow>
      <Text style={[styles.verdict, { color: copy.color }]}>{copy.verdict}</Text>
      <Text style={styles.reason}>{copy.reason}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space.xs, paddingVertical: space.sm },
  verdict: { ...typography.title, fontSize: 30 },
  reason: { ...typography.body, color: colors.textMuted },
});
