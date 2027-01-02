/**
 * Demo fixtures (Master Specification §42).
 * OWNER: Role 3. Replaced entirely by Role 1's seed data once the backend runs.
 *
 * Every object below is a byte-for-byte copy of the real wire shape: snake_case
 * keys, spec enum values, nothing extra. Switching USE_MOCKS to false must not
 * require a single change inside a screen.
 */
import type { CentreDto, EtaDto, ServiceDto, TrendForecastDto } from '@/types';

export const CENTRES: CentreDto[] = [
  {
    centre_id: 'centre_001',
    name: 'Aadhaar Centre - Sector 18',
    centre_type: 'AADHAAR',
    address: 'Sector 18, Noida',
    latitude: 28.5672,
    longitude: 77.3219,
    geofence_radius_m: 500,
    opening_time: '09:00',
    closing_time: '17:00',
    is_active: true,
    distance_km: 1.2,
  },
  {
    centre_id: 'centre_002',
    name: 'Passport Seva Kendra - Ghaziabad',
    centre_type: 'PASSPORT',
    address: 'Kavi Nagar, Ghaziabad',
    latitude: 28.6692,
    longitude: 77.4538,
    geofence_radius_m: 400,
    opening_time: '09:30',
    closing_time: '16:30',
    is_active: true,
    distance_km: 3.8,
  },
  {
    centre_id: 'centre_003',
    name: 'RTO Ghaziabad',
    centre_type: 'RTO',
    address: 'Transport Nagar, Ghaziabad',
    latitude: 28.6531,
    longitude: 77.4412,
    geofence_radius_m: 600,
    opening_time: '10:00',
    closing_time: '17:00',
    is_active: true,
    distance_km: 5.4,
  },
];

export const SERVICES: ServiceDto[] = [
  {
    service_id: 'aadhaar_new',
    centre_id: 'centre_001',
    name: 'New Aadhaar',
    service_type: 'NEW_APPLICATION',
    description: 'Enrolment for a first-time Aadhaar number, including biometrics.',
    required_documents: ['Proof of Identity', 'Proof of Address', 'Date of Birth Proof'],
    estimated_processing_time_min: 20,
    estimated_processing_time_max: 40,
    is_active: true,
  },
  {
    service_id: 'aadhaar_demographic_update',
    centre_id: 'centre_001',
    name: 'Demographic Update',
    service_type: 'UPDATE',
    description: 'Change name, address, date of birth, gender or mobile number.',
    required_documents: ['Aadhaar Number', 'Supporting Document for the Change'],
    estimated_processing_time_min: 10,
    estimated_processing_time_max: 20,
    is_active: true,
  },
  {
    service_id: 'aadhaar_biometric_update',
    centre_id: 'centre_001',
    name: 'Biometric Update',
    service_type: 'UPDATE',
    description: 'Refresh fingerprints, iris scan or photograph.',
    required_documents: ['Aadhaar Number'],
    estimated_processing_time_min: 15,
    estimated_processing_time_max: 25,
    is_active: true,
  },
  {
    service_id: 'passport_new',
    centre_id: 'centre_002',
    name: 'New Passport',
    service_type: 'NEW_APPLICATION',
    description: 'Fresh passport application, all three counters (A, B and C).',
    required_documents: ['Application Receipt', 'Proof of Address', 'Proof of Date of Birth'],
    estimated_processing_time_min: 45,
    estimated_processing_time_max: 90,
    is_active: true,
  },
  {
    service_id: 'passport_renewal',
    centre_id: 'centre_002',
    name: 'Passport Renewal',
    service_type: 'RENEWAL',
    description: 'Re-issue of an existing passport that has expired or is close to expiry.',
    required_documents: ['Existing Passport', 'Application Receipt', 'Proof of Address'],
    estimated_processing_time_min: 30,
    estimated_processing_time_max: 60,
    is_active: true,
  },
  {
    service_id: 'rto_learner_license',
    centre_id: 'centre_003',
    name: 'Learner Licence',
    service_type: 'NEW_APPLICATION',
    description: 'Learner licence test and issue.',
    required_documents: ['Form 2', 'Proof of Age', 'Proof of Address', 'Passport Photographs'],
    estimated_processing_time_min: 25,
    estimated_processing_time_max: 50,
    is_active: true,
  },
  {
    service_id: 'rto_driving_license',
    centre_id: 'centre_003',
    name: 'Driving Licence',
    service_type: 'NEW_APPLICATION',
    description: 'Permanent driving licence, including the driving test slot.',
    required_documents: ['Learner Licence', 'Form 4', 'Proof of Address'],
    estimated_processing_time_min: 40,
    estimated_processing_time_max: 75,
    is_active: true,
  },
];

/**
 * Canned ETA responses, one per service.
 *
 * These are FIXTURES, not a prediction. Nothing in the mock layer computes a
 * wait — that would violate §34 and Rule 9. current_token and user_token are
 * overwritten with whatever the person typed, because the contract echoes them
 * back; every other field is served exactly as written here.
 */
export const ETA_FIXTURES: Record<string, Omit<EtaDto, 'current_token' | 'user_token'>> = {
  aadhaar_new: {
    centre_id: 'centre_001',
    service_id: 'aadhaar_new',
    estimated_wait_min: 20,
    estimated_wait_max: 27,
    trend: 'STABLE',
    confidence: 0.82,
    updated_at: '2026-08-22T11:14:00',
  },
  aadhaar_demographic_update: {
    centre_id: 'centre_001',
    service_id: 'aadhaar_demographic_update',
    estimated_wait_min: 8,
    estimated_wait_max: 14,
    trend: 'DECREASING',
    confidence: 0.74,
    updated_at: '2026-08-22T11:12:00',
  },
  aadhaar_biometric_update: {
    centre_id: 'centre_001',
    service_id: 'aadhaar_biometric_update',
    estimated_wait_min: 16,
    estimated_wait_max: 24,
    trend: 'STABLE',
    confidence: 0.69,
    updated_at: '2026-08-22T11:09:00',
  },
  passport_new: {
    centre_id: 'centre_002',
    service_id: 'passport_new',
    estimated_wait_min: 52,
    estimated_wait_max: 68,
    trend: 'INCREASING',
    confidence: 0.77,
    updated_at: '2026-08-22T11:15:00',
  },
  passport_renewal: {
    centre_id: 'centre_002',
    service_id: 'passport_renewal',
    estimated_wait_min: 12,
    estimated_wait_max: 18,
    trend: 'DECREASING',
    confidence: 0.81,
    updated_at: '2026-08-22T11:13:00',
  },
  rto_learner_license: {
    centre_id: 'centre_003',
    service_id: 'rto_learner_license',
    estimated_wait_min: 35,
    estimated_wait_max: 42,
    trend: 'INCREASING',
    confidence: 0.63,
    updated_at: '2026-08-22T11:05:00',
  },
  rto_driving_license: {
    centre_id: 'centre_003',
    service_id: 'rto_driving_license',
    estimated_wait_min: 44,
    estimated_wait_max: 60,
    trend: 'UNKNOWN',
    confidence: 0.41,
    updated_at: '2026-08-22T10:58:00',
  },
};

/**
 * Last-reported "number on the board" per service — new 2026-08-23,
 * backs mockPredictions.queueState() for TokenEntryScreen's pre-fill.
 * Timestamps intentionally match each service's ETA_FIXTURES entry
 * above, so the mock demo tells one coherent story.
 */
export const QUEUE_STATE_FIXTURES: Record<
  string,
  { current_token: number; queue_length: number; updated_at: string }
> = {
  aadhaar_new: { current_token: 145, queue_length: 13, updated_at: '2026-08-22T11:14:00' },
  aadhaar_demographic_update: {
    current_token: 62,
    queue_length: 5,
    updated_at: '2026-08-22T11:12:00',
  },
  aadhaar_biometric_update: {
    current_token: 98,
    queue_length: 9,
    updated_at: '2026-08-22T11:09:00',
  },
  passport_new: { current_token: 214, queue_length: 22, updated_at: '2026-08-22T11:15:00' },
  passport_renewal: { current_token: 77, queue_length: 6, updated_at: '2026-08-22T11:13:00' },
  rto_learner_license: {
    current_token: 133,
    queue_length: 15,
    updated_at: '2026-08-22T11:05:00',
  },
  rto_driving_license: {
    current_token: 88,
    queue_length: 17,
    updated_at: '2026-08-22T10:58:00',
  },
};

/** Canned Scenario B responses. Role 4 owns the screens that read these. */
export const TREND_FIXTURES: Record<string, TrendForecastDto> = {
  aadhaar_new: {
    centre_id: 'centre_001',
    service_id: 'aadhaar_new',
    current_wait_min: 20,
    current_wait_max: 27,
    projection_30_min: 31,
    projection_60_min: 47,
    trend: 'INCREASING',
    recommendation: 'GO_NOW',
    confidence: 0.78,
  },
  passport_new: {
    centre_id: 'centre_002',
    service_id: 'passport_new',
    current_wait_min: 52,
    current_wait_max: 68,
    projection_30_min: 44,
    projection_60_min: 30,
    trend: 'DECREASING',
    recommendation: 'WAIT_AND_GO_LATER',
    confidence: 0.71,
  },
};
