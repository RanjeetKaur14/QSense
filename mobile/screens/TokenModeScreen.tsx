/**
 * TokenModeScreen. OWNER: Role 3.
 * The fork in the journey (§36). Only two values exist: HAVE_TOKEN, NO_TOKEN.
 *
 * NO_TOKEN hands off to Role 4's TrendScreen. Role 3 stops there.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Card, Eyebrow, Screen } from '@/components';
import { useAppState } from '@/state/AppStateContext';
import { TOKEN_MODE } from '@/constants/config';
import { colors, space, type as typography } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'TokenMode'>;

const TokenModeScreen: React.FC<Props> = ({ route, navigation }) => {
  const { centreId, serviceId } = route.params;
  const { selectedService, setTokenMode } = useAppState();

  const chooseHaveToken = () => {
    setTokenMode(TOKEN_MODE.HAVE_TOKEN);
    navigation.navigate('TokenEntry', { centreId, serviceId });
  };

  const chooseNoToken = () => {
    setTokenMode(TOKEN_MODE.NO_TOKEN);
    navigation.navigate('Trend', { centreId, serviceId });
  };

  return (
    <Screen>
      <View style={styles.head}>
        <Eyebrow tone="stamp">{selectedService?.name ?? 'This service'}</Eyebrow>
        <Text style={styles.title}>Do you have a token yet?</Text>
      </View>

      <Card onPress={chooseHaveToken} raised>
        <Eyebrow tone="stamp">Yes, I have a slip</Eyebrow>
        <Text style={styles.optionTitle}>Tell me when my turn comes</Text>
        <Text style={styles.optionBody}>
          Enter the number on the board and the number on your slip. You get a wait estimate, and
          your reading helps everyone else waiting here.
        </Text>
      </Card>

      <Card onPress={chooseNoToken}>
        <Eyebrow>Not yet</Eyebrow>
        <Text style={styles.optionTitle}>Tell me when to come</Text>
        <Text style={styles.optionBody}>
          See the wait right now, where it is heading over the next hour, and whether to leave
          straight away.
        </Text>
      </Card>
    </Screen>
  );
};

const styles = StyleSheet.create({
  head: { gap: space.sm, paddingTop: space.lg, paddingBottom: space.sm },
  title: { ...typography.title, color: colors.text },
  optionTitle: { ...typography.heading, color: colors.text },
  optionBody: { ...typography.small, color: colors.textMuted },
});

export default TokenModeScreen;
