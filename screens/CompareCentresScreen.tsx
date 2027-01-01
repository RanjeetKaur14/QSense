/**
 * CompareCentresScreen — owned by Role 4.
 *
 * INTEGRATION NOTE: Role 4's original version was a plain-prop component
 * ({ serviceId, latitude, longitude }), not a real navigator screen.
 * This version is the real navigator screen (route.params carries only
 * serviceId per navigation/types.ts — location comes from Role 3's
 * shared useLocation(), not a route param, so there's exactly one
 * location source app-wide per the integration audit).
 */
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { EmptyView, ErrorView, LoadingView, Screen } from '@/components';
import Eyebrow from '@/components/Eyebrow';
import CentreComparisonCard from '@/components/CentreComparisonCard';
import { useCompare } from '@/hooks/useCompare';
import { useLocation } from '@/state/LocationContext';
import { colors, space, type as typography } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CompareCentres'>;

const CompareCentresScreen: React.FC<Props> = ({ route }) => {
  const { serviceId } = route.params;
  const { userLocation, isLocating, error: locationError, refreshLocation } = useLocation();
  const {
    data,
    error: compareError,
    isLoading: compareLoading,
    refresh,
  } = useCompare(serviceId, userLocation?.latitude, userLocation?.longitude);

  if (!userLocation && !isLocating) {
    return (
      <Screen>
        <EmptyView
          title="Compare nearby centres"
          detail={locationError ?? 'Q-Sense needs your location to find and compare nearby centres.'}
          actionLabel="Use my location"
          onAction={refreshLocation}
        />
      </Screen>
    );
  }

  if (isLocating || compareLoading) {
    return (
      <Screen>
        <LoadingView message="Comparing nearby centres…" />
      </Screen>
    );
  }

  if (compareError || !data) {
    return (
      <Screen>
        <ErrorView error={compareError} onRetry={refresh} />
      </Screen>
    );
  }

  if (data.results.length === 0) {
    return (
      <Screen>
        <EmptyView
          title="Nothing nearby offers this yet"
          detail="No centre within range currently offers this service in Q-Sense."
          actionLabel="Check again"
          onAction={refresh}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Eyebrow tone="stamp">Nearby options</Eyebrow>
          <Text style={styles.headline}>Where's it fastest?</Text>
        </View>
        {data.results.map((result) => (
          <CentreComparisonCard
            key={result.centreId}
            result={result}
            isRecommended={result.centreId === data.recommendedCentreId}
          />
        ))}
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  content: { gap: space.sm },
  hero: { gap: space.xs, paddingBottom: space.xs },
  headline: { ...typography.title, color: colors.text },
});

export default CompareCentresScreen;
