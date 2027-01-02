/**
 * Service types. Wire shape from Master Specification §12 and §26.
 * OWNER: Role 3 (types). DATA OWNER: Role 1.
 */

/** Exactly as returned by GET /api/v1/services/{service_id} (snake_case). */
export interface ServiceDto {
  service_id: string;
  centre_id: string;
  name: string;
  service_type: string;
  description: string;
  required_documents: string[];
  estimated_processing_time_min: number;
  estimated_processing_time_max: number;
  is_active: boolean;
}

/** In-app shape. camelCase per §9. */
export interface Service {
  serviceId: string;
  centreId: string;
  name: string;
  serviceType: string;
  description: string;
  requiredDocuments: string[];
  estimatedProcessingTimeMin: number;
  estimatedProcessingTimeMax: number;
  isActive: boolean;
}
