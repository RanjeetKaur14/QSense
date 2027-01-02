/**
 * Scenario B / comparison types. Wire shape from Master Specification §26.
 * OWNER: Role 3 (types), but SHARED WITH ROLE 4 — coordinate before editing.
 * ENDPOINT OWNER: Role 4.
 */
import type { Recommendation, Trend } from './api';

/** GET /api/v1/trend/{centre_id}/{service_id} response. */
export interface TrendForecastDto {
  centre_id: string;
  service_id: string;
  current_wait_min: number;
  current_wait_max: number;
  projection_30_min: number;
  projection_60_min: number;
  trend: Trend;
  recommendation: Recommendation;
  confidence: number;
}

export interface TrendForecast {
  centreId: string;
  serviceId: string;
  currentWaitMin: number;
  currentWaitMax: number;
  projection30Min: number;
  projection60Min: number;
  trend: Trend;
  recommendation: Recommendation;
  confidence: number;
}

/** One row of GET /api/v1/compare. */
export interface ComparisonResultDto {
  centre_id: string;
  centre_name: string;
  distance_km: number;
  estimated_wait_min: number;
  estimated_wait_max: number;
  trend: Trend;
  confidence: number;
}

export interface ComparisonDto {
  service_id: string;
  results: ComparisonResultDto[];
  recommended_centre_id: string;
}

export interface ComparisonResult {
  centreId: string;
  centreName: string;
  distanceKm: number;
  estimatedWaitMin: number;
  estimatedWaitMax: number;
  trend: Trend;
  confidence: number;
}

export interface Comparison {
  serviceId: string;
  results: ComparisonResult[];
  recommendedCentreId: string;
}
