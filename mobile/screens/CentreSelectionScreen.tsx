/**
 * CentreSelectionScreen — owned by Role 1.
 *
 * INTEGRATION NOTE: Role 1's original version used its own
 * `useUserLocation`/`useNearbyCentres` hooks, its own `apiClient`-based
 * `mobile/api/centres.ts`, and navigated with
 * `navigation.navigate("ServiceSelectionScreen", { selectedCentre })`
 * (a screen name and param shape that don't match Role 3's actual
 * navigator). This version keeps Role 1's *behavior* — request
 * location, list nearby centres, handle permission/loading/error states
 * — but rebuilt against Role 3's canonical `useLocation()`,
 * `useNearbyCentres()` (already in hooks/useCentres.ts), `AppStateContext`,
 * and the real route name/param (`'ServiceSelection', { centreId }`,
 * per navigation/types.ts).
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button, Card, EmptyView, ErrorView, Eyebrow, LoadingView, Screen } from '@/components';
import { useNearbyCentres } from '@/hooks/useCentres';
import { useLocation } from '@/state/LocationContext';
import { useAppState } from '@/state/AppStateContext';
import { colors, space, type as typography } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CentreSelection'>;

const CentreSelectionScreen: React.FC<Props> = ({ navigation }) => {
  const { userLocation, isLocating, error: locationError, refreshLocation } = useLocation();
  const {
    data: centres,
    error: centresError,
    isLoading: centresLoading,
    refresh: refreshCentres,
  } = useNearbyCentres(userLocation?.latitude, userLocation?.longitude);
  const { setSelectedCentre } = useAppState();

  // No location fix yet: ask for one. This is the entry point into the
  // whole nearby-centre flow (master spec §21/§35).
  if (!userLocation && !isLocating) {
    return (
      <Screen>
        <View style={styles.hero}>
          <Eyebrow tone="stamp">Nearby</Eyebrow>
          <Text style={styles.headline}>Where are you headed?</Text>
        </View>
        <EmptyView
          title="Turn on your location"
          detail={
            locationError ??
            'Q-Sense uses it to find centres near you and their current queues.'
          }
          actionLabel="Use my location"
          onAction={refreshLocation}
        />
      </Screen>
    );
  }

  if (isLocating) {
    return (
      <Screen>
        <LoadingView message="Finding your location…" />
      </Screen>
    );
  }

  if (centresLoading) {
    return (
      <Screen>
        <LoadingView message="Looking for centres near you…" />
      </Screen>
    );
  }

  if (centresError) {
    return (
      <Screen>
        <ErrorView error={centresError} onRetry={refreshCentres} />
      </Screen>
    );
  }

  if (!centres || centres.length === 0) {
    return (
      <Screen>
        <EmptyView
          title="No centres in range"
          detail="There isn't a Q-Sense centre near your current location yet."
          actionLabel="Check again"
          onAction={refreshCentres}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Eyebrow tone="stamp">Nearby</Eyebrow>
        <Text style={styles.headline}>Where are you headed?</Text>
      </View>
      {centres.map((centre) => (
        <Card
          key={centre.centreId}
          onPress={() => {
            setSelectedCentre(centre);
            navigation.navigate('ServiceSelection', { centreId: centre.centreId });
          }}
        >
          <View style={styles.row}>
            <Eyebrow>{centre.centreType}</Eyebrow>
            {centre.distanceKm !== undefined ? (
              <Text style={styles.distance}>{centre.distanceKm} km</Text>
            ) : null}
          </View>
          <Text style={styles.name}>{centre.name}</Text>
          <Text style={styles.meta}>{centre.address}</Text>
        </Card>
      ))}
      <Button label="Refresh location" onPress={refreshLocation} variant="quiet" />
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { gap: space.xs, paddingBottom: space.xs },
  headline: { ...typography.title, color: colors.text },
  name: { ...typography.heading, color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  distance: { ...typography.numeral, fontSize: 16, color: colors.stamp },
  meta: { ...typography.small, color: colors.textMuted },
});

export default CentreSelectionScreen;
