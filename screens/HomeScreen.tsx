/**
 * HomeScreen. OWNER: Role 3.
 * One job: get the person to a centre in as few taps as possible.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Button, Card, Eyebrow, Screen } from '@/components';
import { useAppState } from '@/state/AppStateContext';
import { useLocation } from '@/state/LocationContext';
import { colors, space, type as typography } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const { selectedCentre, selectedService, resetJourney } = useAppState();
  const { userLocation } = useLocation();

  const start = () => {
    resetJourney();
    navigation.navigate('CentreSelection');
  };

  const resume = () => {
    if (!selectedCentre) return;
    if (selectedService) {
      navigation.navigate('BeforeYouGo', {
        centreId: selectedCentre.centreId,
        serviceId: selectedService.serviceId,
      });
      return;
    }
    navigation.navigate('ServiceSelection', { centreId: selectedCentre.centreId });
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <Eyebrow tone="stamp">Q-Sense</Eyebrow>
        <Text style={styles.headline}>How long is the queue?</Text>
        <Text style={styles.sub}>
          Pick the counter you are headed to. Q-Sense reads what other people at that counter
          have reported and tells you the wait.
        </Text>
      </View>

      <Button label="Find a centre" onPress={start} />

      {selectedCentre ? (
        <Card onPress={resume}>
          <Eyebrow>Pick up where you left off</Eyebrow>
          <Text style={styles.cardTitle}>{selectedCentre.name}</Text>
          <Text style={styles.cardBody}>
            {selectedService ? selectedService.name : 'No service chosen yet'}
          </Text>
        </Card>
      ) : null}

      <Card>
        <Eyebrow>How it works</Eyebrow>
        <Text style={styles.step}>
          Everyone at the counter reports the number on the board. Those readings are what the
          estimate is built from — so reporting and checking are the same tap.
        </Text>
        <Text style={styles.stepMuted}>
          {userLocation
            ? 'Your location is on, so your report can count towards the estimate.'
            : 'Turn on location at the centre so your report counts towards the estimate.'}
        </Text>
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  hero: { gap: space.sm, paddingTop: space.xxl, paddingBottom: space.md },
  headline: { ...typography.title, color: colors.text },
  sub: { ...typography.body, color: colors.textMuted },
  cardTitle: { ...typography.heading, color: colors.text },
  cardBody: { ...typography.small, color: colors.textMuted },
  step: { ...typography.body, color: colors.text },
  stepMuted: { ...typography.small, color: colors.textFaint },
});

export default HomeScreen;
