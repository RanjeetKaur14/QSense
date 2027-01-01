/**
 * Scenario B trend/projection. OWNER: Role 3 (hook, following the same
 * useAsync pattern as useEta.ts), Role 4 (endpoint and all the maths).
 *
 * INTEGRATION NOTE: this hook is new — Role 4's original TrendScreen
 * called its own bespoke `useTrend` hook (in Role 4's own hooks/ folder,
 * with its own loading/error shape) against a placeholder client. This
 * version follows Role 3's canonical useAsync() convention instead, so
 * TrendScreen gets the same { data, error, isLoading, refresh } shape
 * every other screen uses.
 */
import { getTrend } from '@/api';
import { useAsync } from './useAsync';
import type { TrendForecast } from '@/types';

export const useTrend = (centreId: string, serviceId: string) =>
  useAsync<TrendForecast>((signal) => getTrend(centreId, serviceId, signal), [centreId, serviceId]);
