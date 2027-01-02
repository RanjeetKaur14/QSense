/**
 * Centre endpoints. CONSUMES Role 1.
 * Wrapper owner: Role 3. Endpoint owner: Role 1.
 */
import { api } from './client';
import { toCentre, toCentreDetail } from './mapping';
import { USE_MOCKS } from '@/constants/config';
import { mockCentres } from '@/mocks';
import type { Centre, CentreDetail, CentreDetailDto, CentreDto } from '@/types';

/** GET /api/v1/centres */
export async function listCentres(signal?: AbortSignal): Promise<Centre[]> {
  if (USE_MOCKS) return (await mockCentres.list()).map(toCentre);
  const dto = await api.get<CentreDto[]>('/centres', undefined, signal);
  return dto.map(toCentre);
}

/** GET /api/v1/centres/nearby?latitude=&longitude= */
export async function listNearbyCentres(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<Centre[]> {
  if (USE_MOCKS) return (await mockCentres.nearby(latitude, longitude)).map(toCentre);
  const dto = await api.get<CentreDto[]>('/centres/nearby', { latitude, longitude }, signal);
  return dto.map(toCentre);
}

/** GET /api/v1/centres/{centre_id} */
export async function getCentre(centreId: string, signal?: AbortSignal): Promise<CentreDetail> {
  if (USE_MOCKS) return toCentreDetail(await mockCentres.detail(centreId));
  const dto = await api.get<CentreDetailDto>(`/centres/${centreId}`, undefined, signal);
  return toCentreDetail(dto);
}
