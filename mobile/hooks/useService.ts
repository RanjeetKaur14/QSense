/** Single service detail. OWNER: Role 3 (hook), Role 1 (endpoint). */
import { getService } from '@/api';
import { useAsync } from './useAsync';
import type { Service } from '@/types';

export const useService = (serviceId: string) =>
  useAsync<Service>((signal) => getService(serviceId, signal), [serviceId]);
