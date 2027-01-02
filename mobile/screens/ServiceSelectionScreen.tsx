/**
 * ServiceSelectionScreen — owned by Role 1.
 *
 * INTEGRATION NOTE: Role 1's original version used its own
 * apiClient/getCentreById wrapper and navigated with
 * navigation.navigate("BeforeYouGoScreen", { selectedCentre, selectedService })
 * (whole objects, wrong screen name). This version is functionally the
 * same screen (fetch centre detail, list its active services, navigate
 * onward) rebuilt against Role 3's canonical useCentre() hook,
 * AppStateContext, and the real route ('BeforeYouGo', { centreId, serviceId }).
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button, Card, EmptyView, ErrorView, Eyebrow, LoadingView, Screen } from '@/components';
import { useCentre } from '@/hooks/useCentres';
import { useAppState } from '@/state/AppStateContext';
import { colors, space, type as typography } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ServiceSelection'>;

const ServiceSelectionScreen: React.FC<Props> = ({ route, navigation }) => {
  const { centreId } = route.params;
  const { data, error, isLoading, refresh } = useCentre(centreId);
  const { setSelectedService } = useAppState();

  if (isLoading) {
    return (
      <Screen>
        <LoadingView message="Loading services…" />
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
  if (data.services.length === 0) {
    return (
      <Screen>
        <EmptyView
          title="No services listed here"
          detail="This centre has no active services in Q-Sense. Go back and pick another centre."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Eyebrow tone="stamp">{data.centreType}</Eyebrow>
        <Text style={styles.headline}>{data.name}</Text>
        <Text style={styles.sub}>Which service do you need?</Text>
      </View>
      {data.services.map((service) => (
        <Card
          key={service.serviceId}
          onPress={() => {
            setSelectedService(service);
            navigation.navigate('BeforeYouGo', { centreId, serviceId: service.serviceId });
          }}
        >
          <Eyebrow>{service.serviceType}</Eyebrow>
          <Text style={styles.name}>{service.name}</Text>
          <Text style={styles.meta}>{service.description}</Text>
        </Card>
      ))}
      {/*
        INTEGRATION NOTE: entry point for Role 4's CompareCentresScreen
        (master spec §26/§36: reachable "from ServiceSelectionScreen or
        HomeScreen"). One quiet link for the screen, not a second
        full-width button repeated on every card — a service either has
        one obvious primary action (select it) or it doesn't, and
        stacking two equally-weighted buttons per row reads as a form,
        not a choice. Compares the first service in the list; a person
        who wants a different service's comparison can tap it and use
        the compare entry point on BeforeYouGoScreen instead.
      */}
      {data.services.length > 0 ? (
        <Button
          label={`Compare centres for ${data.services[0].name}`}
          variant="quiet"
          onPress={() => navigation.navigate('CompareCentres', { serviceId: data.services[0].serviceId })}
        />
      ) : null}
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { gap: space.xs, paddingBottom: space.xs },
  headline: { ...typography.title, color: colors.text },
  sub: { ...typography.body, color: colors.textMuted },
  name: { ...typography.heading, color: colors.text },
  meta: { ...typography.small, color: colors.textMuted },
});

export default ServiceSelectionScreen;
