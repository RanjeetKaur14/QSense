/**
 * TokenEntryScreen. OWNER: Role 3.
 *
 * Collects currentToken and userToken, submits POST /api/v1/reports, then hands
 * off to ETAScreen which calls GET /api/v1/eta.
 *
 * NOTHING here estimates a wait. The only checks in this file are input guards
 * (digits, non-empty, sane length) so the person is not sent to the server with
 * an obvious typo. Real token-sequence validation is Role 2's, server-side (§14B).
 *
 * Location comes from Role 1's LocationContext. Role 3 never touches a GPS API.
 */
import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { getQueueState, submitReport } from '@/api';
import { ApiError } from '@/api/client';
import { Button, Card, ErrorView, Eyebrow, Screen } from '@/components';
import { MAX_TOKEN_INPUT } from '@/constants/config';
import { colors, radius, space, type as typography } from '@/constants/theme';
import { useAppState } from '@/state/AppStateContext';
import { useLocation } from '@/state/LocationContext';
import type { RootStackParamList } from '@/navigation/types';
import type { ReportStatus } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'TokenEntry'>;

const digitsOnly = (value: string) => value.replace(/[^0-9]/g, '').slice(0, 4);

/** "3 min ago" / "just now" / "1 hr ago" — kept deliberately coarse. */
const timeAgo = (iso: string): string => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes === 1) return '1 min ago';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  return hours === 1 ? '1 hr ago' : `${hours} hr ago`;
};

const TokenEntryScreen: React.FC<Props> = ({ route, navigation }) => {
  const { centreId, serviceId } = route.params;
  const { selectedService, setTokens } = useAppState();
  const { userLocation, refreshLocation, isLocating } = useLocation();

  const [currentTokenText, setCurrentTokenText] = useState('');
  const [userTokenText, setUserTokenText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [rejectedAs, setRejectedAs] = useState<ReportStatus | null>(null);
  const [lastReportedHint, setLastReportedHint] = useState<string | null>(null);

  // Guards the pre-fill below from clobbering something the person has
  // already started typing, if the background fetch resolves late.
  const userHasEditedCurrentToken = useRef(false);

  useEffect(() => {
    let cancelled = false;
    getQueueState(centreId, serviceId)
      .then((snapshot) => {
        if (cancelled || userHasEditedCurrentToken.current) return;
        if (snapshot.currentToken !== null) {
          setCurrentTokenText(String(snapshot.currentToken));
          setLastReportedHint(
            snapshot.updatedAt
              ? `Last reported ${timeAgo(snapshot.updatedAt)} — change it if the board has moved.`
              : null,
          );
        }
      })
      .catch(() => {
        // Pre-fill is a convenience, not a requirement — if it fails, the
        // field just stays blank exactly like it always did.
      });
    return () => {
      cancelled = true;
    };
  }, [centreId, serviceId]);

  const currentToken = Number(currentTokenText);
  const userToken = Number(userTokenText);

  const inputsUsable =
    currentTokenText.length > 0 &&
    userTokenText.length > 0 &&
    currentToken > 0 &&
    userToken > 0 &&
    currentToken <= MAX_TOKEN_INPUT &&
    userToken <= MAX_TOKEN_INPUT;

  const goToEta = () => {
    setTokens(currentToken, userToken);
    navigation.navigate('ETA', { centreId, serviceId, currentToken, userToken });
  };

  const onSubmit = async () => {
    setError(null);
    setRejectedAs(null);
    setSubmitting(true);
    try {
      const fix = userLocation ?? (await refreshLocation());
      const response = await submitReport({
        centreId,
        serviceId,
        currentToken,
        userToken,
        latitude: fix?.latitude ?? 0,
        longitude: fix?.longitude ?? 0,
        timestamp: new Date().toISOString(),
      });

      if (response.status === 'VALID') {
        goToEta();
      } else {
        // The server took the report but will not let it move the queue state.
        setRejectedAs(response.status);
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.code === 'INVALID_LOCATION') {
        setRejectedAs('INVALID_LOCATION');
      } else {
        setError(cause);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen
        footer={
          <>
            <Button
              label={submitting ? 'Sending' : 'Check my wait'}
              onPress={onSubmit}
              disabled={!inputsUsable || isLocating}
              loading={submitting}
            />
            <Text style={styles.footerNote}>
              Your reading is sent to Q-Sense so the estimate stays current for everyone at this
              counter.
            </Text>
          </>
        }
      >
        <View style={styles.head}>
          <Eyebrow tone="stamp">{selectedService?.name ?? 'This service'}</Eyebrow>
          <Text style={styles.title}>Two numbers, that is all</Text>
        </View>

        <Card>
          <Eyebrow tone="stamp">On the board right now</Eyebrow>
          <TextInput
            value={currentTokenText}
            onChangeText={(text) => {
              userHasEditedCurrentToken.current = true;
              setCurrentTokenText(digitsOnly(text));
            }}
            keyboardType="number-pad"
            placeholder="145"
            placeholderTextColor={colors.textFaint}
            style={[styles.input, styles.inputLive]}
            maxLength={4}
            accessibilityLabel="Token number currently being served"
          />
          <Text style={styles.hint}>
            {lastReportedHint ?? 'The number being served at this counter.'}
          </Text>
        </Card>

        <Card>
          <Eyebrow>On your slip</Eyebrow>
          <TextInput
            value={userTokenText}
            onChangeText={(text) => setUserTokenText(digitsOnly(text))}
            keyboardType="number-pad"
            placeholder="158"
            placeholderTextColor={colors.textFaint}
            style={styles.input}
            maxLength={4}
            accessibilityLabel="Your own token number"
          />
          <Text style={styles.hint}>Your own token number.</Text>
        </Card>

        {rejectedAs ? (
          <Card style={styles.rejectCard}>
            <Eyebrow>{`Report not counted · ${rejectedAs}`}</Eyebrow>
            <Text style={styles.rejectBody}>
              {rejectedAs === 'INVALID_LOCATION'
                ? 'Q-Sense only counts readings taken at the centre, so this one will not move the estimate. You can still see the current wait.'
                : 'This reading will not move the estimate. You can still see the current wait.'}
            </Text>
            <Button label="Show the wait anyway" onPress={goToEta} variant="secondary" />
          </Card>
        ) : null}

        {error ? <ErrorView error={error} onRetry={onSubmit} /> : null}
      </Screen>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  head: { gap: space.sm, paddingTop: space.sm },
  title: { ...typography.title, color: colors.text },
  input: {
    fontSize: 40,
    fontWeight: '600',
    letterSpacing: 0,
    color: colors.text,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
    paddingVertical: space.sm,
    borderRadius: radius.sm,
  },
  inputLive: { color: colors.stamp, borderBottomColor: colors.stampDim },
  hint: { ...typography.small, color: colors.textFaint },
  rejectCard: { borderColor: colors.danger },
  rejectBody: { ...typography.small, color: colors.textMuted },
  footerNote: { ...typography.small, color: colors.textFaint },
});

export default TokenEntryScreen;
