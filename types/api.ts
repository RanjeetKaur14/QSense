/**
 * Q-Sense shared API vocabulary.
 * OWNER: Role 3. Roles 1 and 4 import from here — do not redefine these unions.
 *
 * Every value below is fixed by the Master Specification (§15, §20, §23, §29, §37).
 * Adding a member is a shared-contract change and needs team agreement first.
 */

/** Master spec §15 — report status values. */
export type ReportStatus =
  | 'VALID'
  | 'INVALID_LOCATION'
  | 'INVALID_TOKEN'
  | 'DUPLICATE'
  | 'STALE'
  | 'FLAGGED';

/** Master spec §20 — queue trend values. */
export type Trend = 'INCREASING' | 'DECREASING' | 'STABLE' | 'UNKNOWN';

/** Master spec §23 — recommendation values. */
export type Recommendation =
  | 'GO_NOW'
  | 'WAIT_AND_GO_LATER'
  | 'CONSIDER_ANOTHER_CENTRE'
  | 'HIGH_WAIT_WARNING'
  | 'INSUFFICIENT_DATA';

/** Master spec §29 — standard error codes. */
export type ErrorCode =
  | 'INVALID_LOCATION'
  | 'INVALID_TOKEN'
  | 'CENTRE_NOT_FOUND'
  | 'SERVICE_NOT_FOUND'
  | 'NO_QUEUE_DATA'
  | 'INSUFFICIENT_DATA'
  | 'INTERNAL_ERROR';

/** Client-side only. Never sent to the backend. */
export type ClientErrorCode = 'NETWORK_ERROR' | 'TIMEOUT' | 'BAD_RESPONSE';

/** Master spec §37 — token mode. */
export type TokenMode = 'HAVE_TOKEN' | 'NO_TOKEN';

/** Master spec §28 — the error envelope every failing endpoint returns. */
export interface ApiErrorBody {
  error: {
    code: ErrorCode | string;
    message: string;
  };
}

export const isApiErrorBody = (value: unknown): value is ApiErrorBody => {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = (value as { error?: unknown }).error;
  return (
    typeof candidate === 'object' &&
    candidate !== null &&
    typeof (candidate as { code?: unknown }).code === 'string'
  );
};
