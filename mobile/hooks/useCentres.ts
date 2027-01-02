/** Centre lists. OWNER: Role 3 (hook), Role 1 (endpoint). */
import { listCentres, listNearbyCentres, getCentre } from '@/api';
import { useAsync } from './useAsync';
import type { Centre, CentreDetail } from '@/types';

export const useCentres = () => useAsync<Centre[]>((signal) => listCentres(signal), []);

export const useNearbyCentres = (latitude?: number, longitude?: number) =>
  useAsync<Centre[]>(
    (signal) => listNearbyCentres(latitude as number, longitude as number, signal),
    [latitude, longitude],
    { enabled: latitude !== undefined && longitude !== undefined },
  );

export const useCentre = (centreId: string) =>
  useAsync<CentreDetail>((signal) => getCentre(centreId, signal), [centreId]);
