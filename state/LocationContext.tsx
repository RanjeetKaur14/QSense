/**
 * Shared location access.
 *
 * INTERFACE OWNER: Role 3 (this file's exported shape, and types/location.ts).
 * IMPLEMENTATION OWNER: Role 1 (the actual expo-location calls below).
 *
 * INTEGRATION NOTE: Role 1 shipped its own separate hook,
 * `mobile/hooks/useUserLocation.ts`, returning a different shape
 * ({ userLocation, loading, error }, no permission enum, no
 * refreshLocation, no accuracyM/capturedAt) than Role 3's canonical
 * `LocationState` (types/location.ts). Per the integration audit (Fix 2:
 * "exactly one frontend location source") and the locked rule that
 * Role 3's shared infrastructure is canonical, Role 1's *implementation*
 * (permission request + getCurrentPositionAsync via expo-location) has
 * been moved into this file's body, replacing the "not wired up yet"
 * placeholder — but Role 3's exported `LocationState`/`useLocation`
 * contract is unchanged, so TokenEntryScreen and the compare/trend
 * screens do not need to change at all. Role 1's separate
 * `hooks/useUserLocation.ts` and `hooks/useNearbyCentres.ts` files are
 * dropped; `useNearbyCentres`'s job is now done by Role 3's
 * `hooks/useCentres.ts` (`useNearbyCentres(latitude, longitude)`), fed
 * by this context's `userLocation`.
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as Location from 'expo-location';
import type { LocationPermission, LocationState, UserLocation } from '@/types';

const LocationContext = createContext<LocationState | null>(null);

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [permission, setPermission] = useState<LocationPermission>('undetermined');
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshLocation = useCallback(async (): Promise<UserLocation | null> => {
    setIsLocating(true);
    setError(null);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setPermission('denied');
        setError('Location permission denied. Enable it in settings to find nearby centres.');
        setIsLocating(false);
        setUserLocation(null);
        return null;
      }

      setPermission('granted');
      const pos = await Location.getCurrentPositionAsync({});
      const fix: UserLocation = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        accuracyM: pos.coords.accuracy ?? undefined,
        capturedAt: new Date(pos.timestamp).toISOString(),
      };
      setUserLocation(fix);
      setIsLocating(false);
      return fix;
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to get location';
      setError(message);
      setIsLocating(false);
      setUserLocation(null);
      return null;
    }
  }, []);

  const value = useMemo<LocationState>(
    () => ({ userLocation, permission, isLocating, error, refreshLocation }),
    [userLocation, permission, isLocating, error, refreshLocation],
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};

export const useLocation = (): LocationState => {
  const value = useContext(LocationContext);
  if (!value) throw new Error('useLocation must be used inside LocationProvider.');
  return value;
};
