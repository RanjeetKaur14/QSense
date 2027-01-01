/**
 * Queue-state snapshot types. Wire shape from the new
 * GET /api/v1/queue-state/{centre_id}/{service_id} endpoint (added
 * 2026-08-23 to support pre-filling TokenEntryScreen's "current token"
 * field). OWNER: Role 3 (types). ENDPOINT OWNER: Role 2.
 */

/** GET /api/v1/queue-state/{centre_id}/{service_id} response. */
export interface QueueStateSnapshotDto {
  centre_id: string;
  service_id: string;
  current_token: number | null;
  queue_length: number | null;
  updated_at: string | null;
}

/** In-app shape. camelCase per §9. */
export interface QueueStateSnapshot {
  centreId: string;
  serviceId: string;
  currentToken: number | null;
  queueLength: number | null;
  updatedAt: string | null;
}
