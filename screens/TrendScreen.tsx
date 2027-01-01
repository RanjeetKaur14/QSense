/**
 * TrendScreen — owned by Role 4.
 *
 * INTEGRATION NOTE: Role 4's original version was a plain-prop component
 * ({ centreId, serviceId }), not a real navigator screen, and used its
 * own hooks/client/types. This version is the real navigator screen
 * (typed against RootStackParamList, reading route.params), using
 * Role 3's canonical useTrend() hook (hooks/useTrend.ts) and the
 * canonical TrendBadge. Reached from TokenModeScreen's NO_TOKEN branch
 * (master spec §22, §36).
 */
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ErrorView, LoadingView, Screen, TrendBadge } from '@/components';
import Eyebrow from '@/components/Eyebrow';
import ProjectionCard from '@/components/ProjectionCard';
import RecommendationBanner from '@/components/RecommendationBanner';
import { useTrend } from '@/hooks/useTrend';
import { colors, space, type as typography } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Trend'>;

const TrendScreen: React.FC<Props> = ({ route }) => {
  const { centreId, serviceId } = route.params;
  const { data, error, isLoading, refresh } = useTrend(centreId, serviceId);

  if (isLoading) {
    return (
      <Screen>
        <LoadingView message="Checking the current queue…" />
      </Screen>
    );
  }

  if (error || !data) {
    return (
      <Screen>
        <ErrorView error={error} onRetry={refresh} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Eyebrow tone="stamp">No token yet</Eyebrow>
          <Text style={styles.headline}>Queue right now</Text>
        </View>

        <View style={styles.trendRow}>
          <TrendBadge trend={data.trend} />
        </View>

        <ProjectionCard
          currentWaitMin={data.currentWaitMin}
          currentWaitMax={data.currentWaitMax}
          projection30Min={data.projection30Min}
          projection60Min={data.projection60Min}
        />

        <RecommendationBanner recommendation={data.recommendation} />
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { gap: space.lg },
  hero: { gap: space.xs },
  headline: { ...typography.title, color: colors.text },
  trendRow: { flexDirection: 'row' },
});

export default TrendScreen;
