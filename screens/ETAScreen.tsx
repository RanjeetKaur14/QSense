/**
 * ETAScreen. OWNER: Role 3.
 *
 * Displays GET /api/v1/eta/{centre_id}/{service_id} and nothing else.
 * Every number on this screen arrives from Role 2's engine (§34, Rule 9):
 *   estimated_wait_min, estimated_wait_max, trend, confidence,
 *   current_token, user_token, updated_at.
 *
 * The only arithmetic below is formatting a timestamp for display.
 */
import React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  Button,
  Card,
  ConfidenceBar,
  ErrorView,
  Eyebrow,
  LoadingView,
  TokenBoard,
  TrendBadge,
} from '@/components';
import { useEta } from '@/hooks/useEta';
import { useAppState } from '@/state/AppStateContext';
import { colors, space, type as typography } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ETA'>;

const formatUpdatedAt = (iso: string) => {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const ETAScreen: React.FC<Props> = ({ route, navigation }) => {
  const { centreId, serviceId, currentToken, userToken } = route.params;
  const { selectedCentre, selectedService, setEtaData } = useAppState();
  const { data, error, isLoading, isRefreshing, refresh } = useEta(
    centreId,
    serviceId,
    currentToken,
    userToken,
  );

  React.useEffect(() => {
    if (data) setEtaData(data);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  if (isLoading) {
    return (
      <View style={styles.root}>
        <LoadingView message="Working out your wait…" />
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={[styles.root, styles.padded]}>
        <ErrorView error={error} onRetry={refresh} />
        <Button
          label="Back to the counter details"
          onPress={() => navigation.goBack()}
          variant="quiet"
        />
      </View>
    );
  }

  if (!data) return null;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.stamp} />
      }
    >
      <View style={styles.head}>
        <Eyebrow tone="stamp">{selectedCentre?.name ?? centreId}</Eyebrow>
        <Text style={styles.service}>{selectedService?.name ?? serviceId}</Text>
      </View>

      <View style={styles.waitBlock}>
        <Eyebrow>Estimated wait</Eyebrow>
        <View style={styles.waitRow}>
          <Text style={styles.waitNumber}>
            {data.estimatedWaitMin}–{data.estimatedWaitMax}
          </Text>
          <Text style={styles.waitUnit}>min</Text>
        </View>
        <TrendBadge trend={data.trend} />
      </View>

      <TokenBoard currentToken={data.currentToken} userToken={data.userToken} />

      <Card>
        <ConfidenceBar confidence={data.confidence} />
      </Card>

      <View style={styles.metaRow}>
        <Text style={styles.meta}>Updated {formatUpdatedAt(data.updatedAt)}</Text>
        <Text style={styles.meta}>Refreshes on its own · pull down to update now</Text>
      </View>

      <Button
        label="Check another centre"
        onPress={() => navigation.navigate('CompareCentres', { serviceId })}
        variant="secondary"
      />
      <Button label="Start over" onPress={() => navigation.navigate('Home')} variant="quiet" />

      <Text style={styles.footnote}>
        An estimate from recent reports at this counter, not a booking. Stay within earshot of the
        board.
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  padded: { padding: space.lg, gap: space.lg },
  content: { padding: space.lg, gap: space.lg, paddingBottom: space.xxl },
  head: { gap: space.xs, paddingTop: space.sm },
  service: { ...typography.heading, color: colors.text },
  waitBlock: { gap: space.md, paddingVertical: space.sm },
  waitRow: { flexDirection: 'row', alignItems: 'baseline', gap: space.sm },
  waitNumber: { ...typography.numeralLarge, fontSize: 64, color: colors.text },
  waitUnit: { ...typography.heading, color: colors.textMuted },
  metaRow: { gap: space.xs },
  meta: { ...typography.small, color: colors.textFaint },
  footnote: { ...typography.small, color: colors.textFaint, paddingTop: space.sm },
});

export default ETAScreen;
