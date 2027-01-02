/**
 * Multi-centre comparison. OWNER: Role 3 (hook), Role 4 (endpoint, scoring).
 * See hooks/useTrend.ts for why this exists instead of Role 4's own hook.
 */
import { compareCentres } from '@/api';
import { useAsync } from './useAsync';
import type { Comparison } from '@/types';

export const useCompare = (serviceId: string, latitude?: number, longitude?: number) =>
  useAsync<Comparison>(
    (signal) => compareCentres(serviceId, latitude as number, longitude as number, signal),
    [serviceId, latitude, longitude],
    { enabled: latitude !== undefined && longitude !== undefined },
  );
