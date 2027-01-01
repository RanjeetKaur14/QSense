/**
 * Single source of configuration for the mobile app (Master Specification §41).
 * OWNER: Role 3. Nothing in this file may be duplicated in another file.
 */
import Constants from 'expo-constants';

type Extra = { apiBaseUrl?: string; useMocks?: boolean };
const extra = (Constants.expoConfig?.extra ?? {}) as Extra;

const readBool = (value: string | undefined, fallback: boolean) =>
  value === undefined ? fallback : value === 'true';

/**
 * Base URL of Role 2's FastAPI server.
 * Must be reachable from the physical phone — a LAN IP, never localhost.
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? extra.apiBaseUrl ?? 'http://192.168.1.5:8000';

/** Master spec §27 — every route is versioned. */
export const API_PREFIX = '/api/v1';

/** Flip to false once Roles 1 and 2 have endpoints running. */
export const USE_MOCKS = readBool(process.env.EXPO_PUBLIC_USE_MOCKS, extra.useMocks ?? true);

/** Milliseconds before a request is abandoned. */
export const API_TIMEOUT_MS = 12000;

/** How often the ETA screen re-fetches while it is open. */
export const ETA_REFRESH_INTERVAL_MS = 30000;

/** Artificial delay for mock responses so loading states are visible in the demo. */
export const MOCK_LATENCY_MS = 450;

/** Token mode values (§37). Kept here so no screen types the string by hand. */
export const TOKEN_MODE = {
  HAVE_TOKEN: 'HAVE_TOKEN',
  NO_TOKEN: 'NO_TOKEN',
} as const;

/**
 * Highest token number a person can type. A guard against fat-finger entry only.
 * This is NOT token validation — that is Role 2's, server-side (§14B).
 */
export const MAX_TOKEN_INPUT = 9999;
