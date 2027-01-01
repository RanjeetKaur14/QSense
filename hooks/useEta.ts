/**
 * Scenario A ETA. OWNER: Role 3 (hook), Role 2 (endpoint and all the maths).
 * The hook only fetches and re-fetches. It derives nothing.
 */
import { useEffect } from 'react';
import { getEta } from '@/api';
import { ETA_REFRESH_INTERVAL_MS } from '@/constants/config';
import { useAsync } from './useAsync';
import type { Eta } from '@/types';

export const useEta = (
  centreId: string,
  serviceId: string,
  currentToken: number,
  userToken: number,
) => {
  const state = useAsync<Eta>(
    (signal) => getEta(centreId, serviceId, currentToken, userToken, signal),
    [centreId, serviceId, currentToken, userToken],
  );

  useEffect(() => {
    const timer = setInterval(state.refresh, ETA_REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [state.refresh]);

  return state;
};
