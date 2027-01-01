/**
 * Shared location interface.
 *
 * OWNER OF THE INTERFACE: Role 3.
 * OWNER OF THE IMPLEMENTATION: Role 1.
 *
 * Role 3 never calls a GPS API. Screens read this shape from the location
 * context and pass the coordinates straight into a report payload.
 */

export interface UserLocation {
  latitude: number;
  longitude: number;
  /** Metres. Role 1 supplies this if the platform reports it. */
  accuracyM?: number;
  /** ISO 8601, when the fix was taken. */
  capturedAt: string;
}

export type LocationPermission = 'granted' | 'denied' | 'undetermined';

export interface LocationState {
  userLocation: UserLocation | null;
  permission: LocationPermission;
  isLocating: boolean;
  error: string | null;
  /** Role 1 implements. Resolves with a fresh fix or null if unavailable. */
  refreshLocation: () => Promise<UserLocation | null>;
}
