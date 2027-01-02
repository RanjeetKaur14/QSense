/**
 * Global journey state (Master Specification §37).
 * OWNER: Role 3. Roles 1 and 4 read and write through this hook — do not add a
 * second store.
 *
 * Note on userLocation: it is deliberately NOT here. Location lives in
 * LocationContext, which Role 1 implements, so there is exactly one source of
 * truth for a GPS fix.
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { Centre, Comparison, Eta, Service, TokenMode, TrendForecast } from '@/types';

interface AppState {
  selectedCentre: Centre | null;
  selectedService: Service | null;
  tokenMode: TokenMode | null;
  currentToken: number | null;
  userToken: number | null;
  etaData: Eta | null;
  trendData: TrendForecast | null;
  comparisonData: Comparison | null;
}

interface AppStateValue extends AppState {
  setSelectedCentre: (centre: Centre | null) => void;
  setSelectedService: (service: Service | null) => void;
  setTokenMode: (mode: TokenMode | null) => void;
  setTokens: (currentToken: number | null, userToken: number | null) => void;
  setEtaData: (eta: Eta | null) => void;
  setTrendData: (trend: TrendForecast | null) => void;
  setComparisonData: (comparison: Comparison | null) => void;
  /** Clears everything downstream of the centre. Call when starting over. */
  resetJourney: () => void;
}

const initialState: AppState = {
  selectedCentre: null,
  selectedService: null,
  tokenMode: null,
  currentToken: null,
  userToken: null,
  etaData: null,
  trendData: null,
  comparisonData: null,
};

const AppStateContext = createContext<AppStateValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(initialState);

  const patch = useCallback((next: Partial<AppState>) => {
    setState((previous) => ({ ...previous, ...next }));
  }, []);

  const value = useMemo<AppStateValue>(
    () => ({
      ...state,
      setSelectedCentre: (selectedCentre) =>
        patch({
          selectedCentre,
          // A new centre invalidates the service chosen at the old one.
          selectedService: null,
          etaData: null,
          trendData: null,
        }),
      setSelectedService: (selectedService) =>
        patch({ selectedService, etaData: null, trendData: null }),
      setTokenMode: (tokenMode) => patch({ tokenMode }),
      setTokens: (currentToken, userToken) => patch({ currentToken, userToken }),
      setEtaData: (etaData) => patch({ etaData }),
      setTrendData: (trendData) => patch({ trendData }),
      setComparisonData: (comparisonData) => patch({ comparisonData }),
      resetJourney: () => setState(initialState),
    }),
    [state, patch],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

export const useAppState = (): AppStateValue => {
  const value = useContext(AppStateContext);
  if (!value) throw new Error('useAppState must be used inside AppStateProvider.');
  return value;
};
