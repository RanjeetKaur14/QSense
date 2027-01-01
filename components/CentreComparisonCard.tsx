/**
 * CentreComparisonCard — owned by Role 4.
 *
 * REDESIGNED 2026-08-23: the original used a floating "Best option" pill
 * badge over a generic bordered card — a common templated e-commerce
 * pattern. Two changes:
 *   1. No numbered rank badge: the list order here is nearest-first
 *      (app/services/lookups.py sorts by distance_km), which is a
 *      different thing from "best" (chosen separately, by a weighted
 *      score, in app/prediction/comparison.py::_score). Numbering the
 *      cards 1/2/3 would silently claim a ranking this data doesn't
 *      actually give — see the frontend-design skill's own warning
 *      against numbering content that isn't truly sequential in that
 *      sense.
 *   2. The recommended centre is marked with the same stamp-ink accent used
 *      for every other "this is the one live thing on this screen"
 *      moment (TokenBoard, ProjectionCard, RecommendationBanner) —
 *      an eyebrow plus a left accent bar — instead of a separate badge
 *      component with its own visual language.
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrendBadge } from '@/components';
import { colors, radius, space, type as typography } from '@/constants/theme';
import Eyebrow from './Eyebrow';
import type { ComparisonResult } from '@/types';

interface CentreComparisonCardProps {
  result: ComparisonResult;
  isRecommended: boolean;
}

export default function CentreComparisonCard({
  result,
  isRecommended,
}: CentreComparisonCardProps) {
  return (
    <View style={[styles.card, isRecommended && styles.cardRecommended]}>
      {isRecommended ? <Eyebrow tone="stamp">Q-Sense pick</Eyebrow> : null}
      <View style={styles.headerRow}>
        <Text style={styles.name}>{result.centreName}</Text>
        <Text style={styles.distance}>{result.distanceKm.toFixed(1)} km</Text>
      </View>

      <View style={styles.metaRow}>
        <Text style={[styles.eta, isRecommended && styles.etaLive]}>
          {result.estimatedWaitMin}
          {'\u2013'}
          {result.estimatedWaitMax}
          <Text style={styles.etaUnit}> min</Text>
        </Text>
        <TrendBadge trend={result.trend} />
      </View>

      <Text style={styles.confidence}>
        {Math.round(result.confidence * 100)}% confidence
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    gap: space.xs,
  },
  cardRecommended: {
    borderColor: colors.stamp,
    borderLeftWidth: 3,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  name: { ...typography.heading, color: colors.text, flex: 1, marginRight: space.sm },
  distance: { ...typography.small, color: colors.textMuted },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: space.sm,
  },
  eta: { ...typography.numeral, fontSize: 24, color: colors.text },
  etaLive: { color: colors.stamp },
  etaUnit: { ...typography.small, color: colors.textMuted },
  confidence: { ...typography.small, color: colors.textFaint, marginTop: space.xs },
});
