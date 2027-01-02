/**
 * Centre types. Wire shape from Master Specification §11 and §26.
 * OWNER: Role 3 (types). DATA OWNER: Role 1.
 */
import type { ServiceDto, Service } from './service';

/** Exactly as returned by GET /api/v1/centres (snake_case). */
export interface CentreDto {
  centre_id: string;
  name: string;
  centre_type: string;
  address: string;
  latitude: number;
  longitude: number;
  geofence_radius_m: number;
  is_active: boolean;
  /** Present on centre detail; absent from the §26 list example. */
  opening_time?: string;
  closing_time?: string;
  /** Present on GET /centres/nearby only. Confirm with Role 1. */
  distance_km?: number;
}

/** GET /api/v1/centres/{centre_id} — centre plus its services (§26). */
export interface CentreDetailDto extends CentreDto {
  services: ServiceDto[];
}

/** In-app shape. camelCase per §9. */
export interface Centre {
  centreId: string;
  name: string;
  centreType: string;
  address: string;
  latitude: number;
  longitude: number;
  geofenceRadiusM: number;
  isActive: boolean;
  openingTime?: string;
  closingTime?: string;
  distanceKm?: number;
}

export interface CentreDetail extends Centre {
  services: Service[];
}
