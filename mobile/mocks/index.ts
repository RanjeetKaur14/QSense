/**
 * Mock backend (Master Specification §46, role lock "MOCKING").
 * OWNER: Role 3.
 *
 * Contract rules this layer obeys:
 *   1. It returns the exact wire DTOs — snake_case, spec enum values only.
 *   2. It throws ApiError with §29 codes, so error screens are exercised too.
 *   3. It never computes an ETA, service rate, trend or recommendation.
 *      Every predicted number is a fixture. Prediction is Role 2 and Role 4's,
 *      server-side, always (§34, Rule 9).
 *
 * Set USE_MOCKS=false in constants/config.ts to switch the whole app to the
 * real backend. No screen changes required.
 */
import { ApiError } from '@/api/client';
import { MOCK_LATENCY_MS } from '@/constants/config';
import type {
  CentreDetailDto,
  CentreDto,
  ComparisonDto,
  EtaDto,
  QueueStateSnapshotDto,
  ReportRequestDto,
  ReportResponseDto,
  ServiceDto,
  TrendForecastDto,
} from '@/types';
import { CENTRES, ETA_FIXTURES, QUEUE_STATE_FIXTURES, SERVICES, TREND_FIXTURES } from './data';

const delay = <T>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), MOCK_LATENCY_MS));

const fail = (code: string, message: string): never => {
  throw new ApiError(code, message, 404);
};

let reportCounter = 0;

export const mockCentres = {
  list: (): Promise<CentreDto[]> => delay(CENTRES.filter((c) => c.is_active)),

  nearby: (_latitude: number, _longitude: number): Promise<CentreDto[]> =>
    // Role 1 does the real PostGIS distance sort. The fixtures are pre-sorted.
    delay(CENTRES.filter((c) => c.is_active)),

  detail: (centreId: string): Promise<CentreDetailDto> => {
    const centre = CENTRES.find((c) => c.centre_id === centreId);
    if (!centre) return fail('CENTRE_NOT_FOUND', 'That centre is not in Q-Sense yet.');
    return delay({
      ...centre,
      services: SERVICES.filter((s) => s.centre_id === centreId && s.is_active),
    });
  },
};

export const mockServices = {
  detail: (serviceId: string): Promise<ServiceDto> => {
    const service = SERVICES.find((s) => s.service_id === serviceId);
    if (!service) return fail('SERVICE_NOT_FOUND', 'That service is not offered here.');
    return delay(service);
  },
};

export const mockReports = {
  submit: (body: ReportRequestDto): Promise<ReportResponseDto> => {
    // Stands in for Role 2's geofence check (§14A) so the error path is testable.
    // The real distance maths lives in Role 1's check_user_within_geofence.
    if (body.latitude === 0 && body.longitude === 0) {
      throw new ApiError(
        'INVALID_LOCATION',
        'You are outside the selected centre\u2019s geofence.',
      );
    }
    reportCounter += 1;
    const reportId = `report_${String(reportCounter).padStart(3, '0')}`;
    return delay({ report_id: reportId, status: 'VALID' as const });
  },
};

export const mockPredictions = {
  eta: (
    centreId: string,
    serviceId: string,
    currentToken: number,
    userToken: number,
  ): Promise<EtaDto> => {
    const fixture = ETA_FIXTURES[serviceId];
    if (!fixture) return fail('NO_QUEUE_DATA', 'No queue readings for this service yet.');
    return delay({
      ...fixture,
      centre_id: centreId,
      current_token: currentToken,
      user_token: userToken,
    });
  },

  trend: (centreId: string, serviceId: string): Promise<TrendForecastDto> => {
    const fixture = TREND_FIXTURES[serviceId];
    if (!fixture) return fail('INSUFFICIENT_DATA', 'Not enough readings to project a wait.');
    return delay({ ...fixture, centre_id: centreId });
  },

  compare: (serviceId: string, _latitude: number, _longitude: number): Promise<ComparisonDto> => {
    const rows = CENTRES.filter((centre) =>
      SERVICES.some((s) => s.centre_id === centre.centre_id && s.service_id === serviceId),
    ).map((centre) => {
      const fixture = ETA_FIXTURES[serviceId];
      return {
        centre_id: centre.centre_id,
        centre_name: centre.name,
        distance_km: centre.distance_km ?? 0,
        estimated_wait_min: fixture.estimated_wait_min,
        estimated_wait_max: fixture.estimated_wait_max,
        trend: fixture.trend,
        confidence: fixture.confidence,
      };
    });
    if (rows.length === 0) {
      return fail('SERVICE_NOT_FOUND', 'No centre near you offers that service.');
    }
    return delay({
      service_id: serviceId,
      results: rows,
      // Role 4's backend picks this. The fixture just names the first row.
      recommended_centre_id: rows[0].centre_id,
    });
  },

  queueState: (centreId: string, serviceId: string): Promise<QueueStateSnapshotDto> => {
    const fixture = QUEUE_STATE_FIXTURES[serviceId];
    if (!fixture) {
      // No reports yet for this pair — a normal state, not an error
      // (mirrors the real endpoint's 200-with-nulls behaviour).
      return delay({
        centre_id: centreId,
        service_id: serviceId,
        current_token: null,
        queue_length: null,
        updated_at: null,
      });
    }
    return delay({
      centre_id: centreId,
      service_id: serviceId,
      current_token: fixture.current_token,
      queue_length: fixture.queue_length,
      updated_at: fixture.updated_at,
    });
  },
};

export { CENTRES, SERVICES } from './data';
