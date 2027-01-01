/**
 * snake_case (wire) <-> camelCase (app) translation.
 * OWNER: Role 3.
 *
 * This is the ONLY place the two naming systems meet (§9, role lock).
 * Mappers are written out field by field on purpose: if Role 1 or Role 2 changes
 * a wire field, this file fails to compile instead of silently yielding undefined
 * in a screen.
 */
import type {
  Centre,
  CentreDetail,
  CentreDetailDto,
  CentreDto,
  Comparison,
  ComparisonDto,
  ComparisonResult,
  ComparisonResultDto,
  Eta,
  EtaDto,
  QueueStateSnapshot,
  QueueStateSnapshotDto,
  ReportDraft,
  ReportRequestDto,
  ReportResponse,
  ReportResponseDto,
  Service,
  ServiceDto,
  TrendForecast,
  TrendForecastDto,
} from '@/types';

export const toCentre = (dto: CentreDto): Centre => ({
  centreId: dto.centre_id,
  name: dto.name,
  centreType: dto.centre_type,
  address: dto.address,
  latitude: dto.latitude,
  longitude: dto.longitude,
  geofenceRadiusM: dto.geofence_radius_m,
  isActive: dto.is_active,
  openingTime: dto.opening_time,
  closingTime: dto.closing_time,
  distanceKm: dto.distance_km,
});

export const toService = (dto: ServiceDto): Service => ({
  serviceId: dto.service_id,
  centreId: dto.centre_id,
  name: dto.name,
  serviceType: dto.service_type,
  description: dto.description,
  requiredDocuments: dto.required_documents ?? [],
  estimatedProcessingTimeMin: dto.estimated_processing_time_min,
  estimatedProcessingTimeMax: dto.estimated_processing_time_max,
  isActive: dto.is_active,
});

export const toCentreDetail = (dto: CentreDetailDto): CentreDetail => ({
  ...toCentre(dto),
  services: (dto.services ?? []).map(toService),
});

export const toReportRequest = (draft: ReportDraft): ReportRequestDto => ({
  centre_id: draft.centreId,
  service_id: draft.serviceId,
  current_token: draft.currentToken,
  user_token: draft.userToken,
  latitude: draft.latitude,
  longitude: draft.longitude,
  timestamp: draft.timestamp,
  ...(draft.queueLength === undefined ? {} : { queue_length: draft.queueLength }),
});

export const toReportResponse = (dto: ReportResponseDto): ReportResponse => ({
  reportId: dto.report_id,
  status: dto.status,
});

export const toEta = (dto: EtaDto): Eta => ({
  centreId: dto.centre_id,
  serviceId: dto.service_id,
  currentToken: dto.current_token,
  userToken: dto.user_token,
  estimatedWaitMin: dto.estimated_wait_min,
  estimatedWaitMax: dto.estimated_wait_max,
  trend: dto.trend,
  confidence: dto.confidence,
  updatedAt: dto.updated_at,
});

export const toQueueStateSnapshot = (dto: QueueStateSnapshotDto): QueueStateSnapshot => ({
  centreId: dto.centre_id,
  serviceId: dto.service_id,
  currentToken: dto.current_token,
  queueLength: dto.queue_length,
  updatedAt: dto.updated_at,
});

export const toTrendForecast = (dto: TrendForecastDto): TrendForecast => ({
  centreId: dto.centre_id,
  serviceId: dto.service_id,
  currentWaitMin: dto.current_wait_min,
  currentWaitMax: dto.current_wait_max,
  projection30Min: dto.projection_30_min,
  projection60Min: dto.projection_60_min,
  trend: dto.trend,
  recommendation: dto.recommendation,
  confidence: dto.confidence,
});

const toComparisonResult = (dto: ComparisonResultDto): ComparisonResult => ({
  centreId: dto.centre_id,
  centreName: dto.centre_name,
  distanceKm: dto.distance_km,
  estimatedWaitMin: dto.estimated_wait_min,
  estimatedWaitMax: dto.estimated_wait_max,
  trend: dto.trend,
  confidence: dto.confidence,
});

export const toComparison = (dto: ComparisonDto): Comparison => ({
  serviceId: dto.service_id,
  results: (dto.results ?? []).map(toComparisonResult),
  recommendedCentreId: dto.recommended_centre_id,
});
