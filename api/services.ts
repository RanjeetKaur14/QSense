/**
 * Service endpoints. CONSUMES Role 1.
 * Wrapper owner: Role 3. Endpoint owner: Role 1.
 */
import { api } from './client';
import { toService } from './mapping';
import { USE_MOCKS } from '@/constants/config';
import { mockServices } from '@/mocks';
import type { Service, ServiceDto } from '@/types';

/** GET /api/v1/services/{service_id} */
export async function getService(serviceId: string, signal?: AbortSignal): Promise<Service> {
  if (USE_MOCKS) return toService(await mockServices.detail(serviceId));
  const dto = await api.get<ServiceDto>(`/services/${serviceId}`, undefined, signal);
  return toService(dto);
}
