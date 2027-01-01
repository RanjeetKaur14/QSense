/**
 * Queue report types. Wire shape from Master Specification §13 and §26.
 * OWNER: Role 3 (types). ENDPOINT OWNER: Role 2.
 */
import type { ReportStatus } from './api';

/** POST /api/v1/reports request body. */
export interface ReportRequestDto {
  centre_id: string;
  service_id: string;
  current_token: number;
  user_token: number;
  latitude: number;
  longitude: number;
  timestamp: string;
  /** Optional per §13. */
  queue_length?: number;
  reported_wait_min?: number;
  reported_wait_max?: number;
}

/** POST /api/v1/reports success response. */
export interface ReportResponseDto {
  report_id: string;
  status: ReportStatus;
}

/** In-app shape. */
export interface ReportResponse {
  reportId: string;
  status: ReportStatus;
}

/** What a screen hands to the API layer. Mapped to ReportRequestDto in api/. */
export interface ReportDraft {
  centreId: string;
  serviceId: string;
  currentToken: number;
  userToken: number;
  latitude: number;
  longitude: number;
  timestamp: string;
  queueLength?: number;
}
