/**
 * BeforeYouGoScreen. OWNER: Role 3.
 *
 * Every requirement on this screen is fetched from GET /api/v1/services/{id}
 * and GET /api/v1/centres/{id}. Nothing is hardcoded (§25, Rule 8).
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button, Card, Eyebrow, ErrorView, LoadingView, Screen } from '@/components';
import { useCentre } from '@/hooks/useCentres';
import { useService } from '@/hooks/useService';
import { useAppState } from '@/state/AppStateContext';
import { colors, space, type as typography } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'BeforeYouGo'>;

const BeforeYouGoScreen: React.FC<Props> = ({ route, navigation }) => {
  const { centreId, serviceId } = route.params;
  const service = useService(serviceId);
  const centre = useCentre(centreId);
  const { setSelectedService, setSelectedCentre } = useAppState();

  React.useEffect(() => {
    if (service.data) setSelectedService(service.data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service.data]);

  React.useEffect(() => {
    if (centre.data) setSelectedCentre(centre.data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centre.data]);

  if (service.isLoading || centre.isLoading) {
    return (
      <Screen>
        <LoadingView message="Fetching what you need to bring…" />
      </Screen>
    );
  }

  const failure = service.error ?? centre.error;
  if (failure || !service.data || !centre.data) {
    return (
      <Screen>
        <ErrorView
          error={failure}
          onRetry={() => {
            service.refresh();
            centre.refresh();
          }}
        />
      </Screen>
    );
  }

  const svc = service.data;
  const ctr = centre.data;

  return (
    <Screen
      footer={
        <Button
          label="I'm ready"
          onPress={() => navigation.navigate('TokenMode', { centreId, serviceId })}
        />
      }
    >
      <View style={styles.head}>
        <Eyebrow tone="stamp">{ctr.name}</Eyebrow>
        <Text style={styles.title}>{svc.name}</Text>
        <Text style={styles.description}>{svc.description}</Text>
      </View>

      <Card>
        <Eyebrow>Bring these</Eyebrow>
        {svc.requiredDocuments.length === 0 ? (
          <Text style={styles.body}>No documents listed for this service.</Text>
        ) : (
          svc.requiredDocuments.map((document) => (
            <View key={document} style={styles.docRow}>
              <Text style={styles.tick}>{'\u2713'}</Text>
              <Text style={styles.body}>{document}</Text>
            </View>
          ))
        )}
        <Text style={styles.caveat}>
          Demo list from the Q-Sense database. Confirm against the official notice at the centre
          before you travel.
        </Text>
      </Card>

      <Card>
        <Eyebrow>At the counter</Eyebrow>
        <View style={styles.factRow}>
          <Text style={styles.factLabel}>Time at the counter</Text>
          <Text style={styles.factValue}>
            {svc.estimatedProcessingTimeMin}–{svc.estimatedProcessingTimeMax} min
          </Text>
        </View>
        <View style={styles.factRow}>
          <Text style={styles.factLabel}>Centre hours</Text>
          <Text style={styles.factValue}>
            {ctr.openingTime && ctr.closingTime
              ? `${ctr.openingTime} to ${ctr.closingTime}`
              : 'Not published'}
          </Text>
        </View>
        <View style={styles.factRow}>
          <Text style={styles.factLabel}>Address</Text>
          <Text style={[styles.factValue, styles.factValueWrap]}>{ctr.address}</Text>
        </View>
        <Text style={styles.caveat}>
          Time at the counter is how long your turn takes. It does not include the queue.
        </Text>
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  head: { gap: space.sm, paddingTop: space.sm },
  title: { ...typography.title, color: colors.text },
  description: { ...typography.body, color: colors.textMuted },
  body: { ...typography.body, color: colors.text, flex: 1 },
  docRow: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  tick: { ...typography.body, color: colors.decreasing, fontWeight: '700' },
  factRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: space.lg,
    paddingVertical: space.xs,
  },
  factLabel: { ...typography.small, color: colors.textMuted },
  factValue: { ...typography.small, color: colors.text, fontWeight: '600' },
  factValueWrap: { flex: 1, textAlign: 'right' },
  caveat: { ...typography.small, color: colors.textFaint, marginTop: space.xs },
});

export default BeforeYouGoScreen;
