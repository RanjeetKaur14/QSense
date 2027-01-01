/**
 * ETA types. Wire shape from Master Specification §26.
 * OWNER: Role 3 (types). ENDPOINT OWNER: Role 2.
 */
import type { Trend } from './api';

/** GET /api/v1/eta/{centre_id}/{service_id} response. */
export interface EtaDto {
  centre_id: string;
  service_id: string;
  current_token: number;
  user_token: number;
  estimated_wait_min: number;
  estimated_wait_max: number;
  trend: Trend;
  confidence: number;
  updated_at: string;
}

/** In-app shape. camelCase per §9. */
export interface Eta {
  centreId: string;
  serviceId: string;
  currentToken: number;
  userToken: number;
  estimatedWaitMin: number;
  estimatedWaitMax: number;
  trend: Trend;
  confidence: number;
  updatedAt: string;
}
