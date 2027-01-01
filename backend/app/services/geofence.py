"""
Geofence service — owned by Role 1.

Canonical geofence check. Role 2's report-validation pipeline imports
and calls this rather than reimplementing geofence logic (master spec
§14A, §44 Rule 4).

-----------------------------------------------------------------
FUNCTION SIGNATURE
-----------------------------------------------------------------

def check_user_within_geofence(
    db: Session,
    centre: Centre,
    latitude: float,
    longitude: float,
) -> GeofenceResult

GeofenceResult fields:
    location_valid: bool     -> maps directly to report.location_valid
                                 used in master spec §14A
    distance_m: float        -> raw distance in meters, for logging/debug
    geofence_radius_m: int   -> the radius that was checked against

INTEGRATION NOTE: Role 2's validation.py was originally written against
a *different*, hypothetical signature
(check_user_within_geofence(user_lat, user_lon, centre_lat, centre_lon,
radius_m) -> bool) documented only in Role 2's own README, and used a
placeholder module matching that guess. This is Role 1's real,
canonical implementation — the one Role 2's validate_report() now
actually calls (see app/services/validation.py for the call-site fix).
-----------------------------------------------------------------
"""
from dataclasses import dataclass

from sqlalchemy.orm import Session

from app.models.centre import Centre
from app.services.distance import distance_meters


@dataclass
class GeofenceResult:
    location_valid: bool
    distance_m: float
    geofence_radius_m: int


def check_user_within_geofence(
    db: Session,
    centre: Centre,
    latitude: float,
    longitude: float,
) -> GeofenceResult:
    dist_m = distance_meters(db, centre, latitude, longitude)
    return GeofenceResult(
        location_valid=dist_m <= centre.geofence_radius_m,
        distance_m=dist_m,
        geofence_radius_m=centre.geofence_radius_m,
    )
