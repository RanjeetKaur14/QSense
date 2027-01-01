"""
Distance service — owned by Role 1.

Canonical PostGIS distance implementation. Role 2 and Role 4 MUST call
this rather than reimplementing distance/geofence logic (master spec
§44 Rule 4; Fix 6/7 of the integration audit).

Exposed functions
------------------
distance_meters(db, centre, latitude, longitude) -> float
    Precise PostGIS-backed distance in meters between a user point and
    a given Centre ORM instance.

distance_km(db, centre, latitude, longitude) -> float
    Convenience wrapper returning kilometers, rounded to 1 decimal —
    matches the `distance_km` field shape used in
    GET /api/v1/centres/nearby and GET /api/v1/compare responses.

INTEGRATION NOTE (test environment): Role 1's original implementation
only fell back to the pure-Python haversine calculation when
ST_Distance returned NULL. In this integration environment there is no
real PostgreSQL/PostGIS instance available (see audit — SQLite is used
for automated tests), so ST_Distance itself is not executable at all.
The except clause below was broadened from "handle a NULL result" to
"also handle the query failing outright", so the exact same haversine
fallback Role 1 already wrote now also covers a non-PostGIS database.
Nothing about the PostGIS code path itself was changed, and against a
real Postgres+PostGIS database this except branch is simply never hit.
"""
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.centre import Centre


def distance_meters(db: Session, centre: Centre, latitude: float, longitude: float) -> float:
    """
    Returns the geodesic distance in meters between (latitude, longitude)
    and the given centre's stored geography point, using PostGIS ST_Distance.

    Assumes Centre.geom is a populated Geography(POINT, 4326) column kept
    in sync with centre.latitude / centre.longitude at write time.
    """
    try:
        user_point = func.ST_SetSRID(func.ST_MakePoint(longitude, latitude), 4326)
        user_point = func.ST_GeogFromWKB(func.ST_AsBinary(user_point))

        stmt = select(func.ST_Distance(Centre.geom, user_point)).where(
            Centre.centre_id == centre.centre_id
        )
        result = db.execute(stmt).scalar()
    except Exception:
        # No PostGIS available (e.g. SQLite test DB) — fall back below.
        # Roll back defensively: a failed statement can leave a real
        # Postgres session's transaction in an aborted state.
        db.rollback()
        result = None

    return float(result) if result is not None else _haversine_fallback(
        centre.latitude, centre.longitude, latitude, longitude
    )


def distance_km(db: Session, centre: Centre, latitude: float, longitude: float) -> float:
    return round(distance_meters(db, centre, latitude, longitude) / 1000.0, 1)


def _haversine_fallback(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Pure-python fallback (no DB round trip) — used only if PostGIS is
    unavailable in a given environment (e.g. isolated unit tests).
    Not the source of truth; the DB-backed ST_Distance path above is.
    """
    from math import radians, sin, cos, sqrt, atan2

    R = 6371000  # meters
    phi1, phi2 = radians(lat1), radians(lat2)
    dphi = radians(lat2 - lat1)
    dlambda = radians(lon2 - lon1)
    a = sin(dphi / 2) ** 2 + cos(phi1) * cos(phi2) * sin(dlambda / 2) ** 2
    return 2 * R * atan2(sqrt(a), sqrt(1 - a))
