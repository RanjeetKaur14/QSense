/**
 * Prediction endpoints.
 * Wrapper owner: Role 3. SHARED WITH ROLE 4 — coordinate before editing.
 *
 * getEta        -> Role 2's endpoint, used by Scenario A (Role 3)
 * getTrend      -> Role 4's endpoint, used by Scenario B (Role 4)
 * compareCentres -> Role 4's endpoint, used by CompareCentresScreen (Role 4)
 * getQueueState -> Role 2's endpoint (new 2026-08-23), used by TokenEntryScreen
 *                  to pre-fill "the number on the board right now" instead of
 *                  always starting blank.
 */
import { api } from './client';
import { toComparison, toEta, toQueueStateSnapshot, toTrendForecast } from './mapping';
import { USE_MOCKS } from '@/constants/config';
import { mockPredictions } from '@/mocks';
import type {
  Comparison,
  ComparisonDto,
  Eta,
  EtaDto,
  QueueStateSnapshot,
  QueueStateSnapshotDto,
  TrendForecast,
  TrendForecastDto,
} from '@/types';

/** GET /api/v1/eta/{centre_id}/{service_id}?current_token=&user_token= */
export async function getEta(
  centreId: string,
  serviceId: string,
  currentToken: number,
  userToken: number,
  signal?: AbortSignal,
): Promise<Eta> {
  if (USE_MOCKS) {
    return toEta(await mockPredictions.eta(centreId, serviceId, currentToken, userToken));
  }
  const dto = await api.get<EtaDto>(
    `/eta/${centreId}/${serviceId}`,
    { current_token: currentToken, user_token: userToken },
    signal,
  );
  return toEta(dto);
}

/** GET /api/v1/trend/{centre_id}/{service_id} — Role 4 */
export async function getTrend(
  centreId: string,
  serviceId: string,
  signal?: AbortSignal,
): Promise<TrendForecast> {
  if (USE_MOCKS) return toTrendForecast(await mockPredictions.trend(centreId, serviceId));
  const dto = await api.get<TrendForecastDto>(`/trend/${centreId}/${serviceId}`, undefined, signal);
  return toTrendForecast(dto);
}

/** GET /api/v1/compare?service_id=&latitude=&longitude= — Role 4 */
export async function compareCentres(
  serviceId: string,
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<Comparison> {
  if (USE_MOCKS) return toComparison(await mockPredictions.compare(serviceId, latitude, longitude));
  const dto = await api.get<ComparisonDto>(
    '/compare',
    { service_id: serviceId, latitude, longitude },
    signal,
  );
  return toComparison(dto);
}

/**
 * GET /api/v1/queue-state/{centre_id}/{service_id}
 *
 * Returns the most recently reported current_token/queue_length for this
 * pair, or nulls if nobody has reported one yet — that is a normal
 * result, not a failure, so this never throws for that case. Callers
 * (TokenEntryScreen) should treat a null currentToken exactly like "no
 * data to pre-fill with" and leave their own field blank.
 */
export async function getQueueState(
  centreId: string,
  serviceId: string,
  signal?: AbortSignal,
): Promise<QueueStateSnapshot> {
  if (USE_MOCKS) return toQueueStateSnapshot(await mockPredictions.queueState(centreId, serviceId));
  const dto = await api.get<QueueStateSnapshotDto>(
    `/queue-state/${centreId}/${serviceId}`,
    undefined,
    signal,
  );
  return toQueueStateSnapshot(dto);
}
