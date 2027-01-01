"""
Centre/service lookup helpers — owned by Role 1 (data ownership per the
master spec and role lock: Role 1 owns the `centres`/`services` tables).

INTEGRATION NOTE: this file is new glue code, not present in any of the
four original deliverables. Role 2's `reports.py`/`eta.py` shipped with
`_lookup_centre`/`_lookup_service` stubs that raised NotImplementedError
"pending P1's real lookup functions" (see Role 2's README, section
"APIs/functions consumed (blocking on other roles)"). Role 1 never
published a dedicated lookup module — its own API routes query the ORM
directly inline. These two functions are the smallest compatible piece
that satisfies Role 2's stub contract: return the Centre/Service ORM row
by ID, or None if not found, using Role 1's existing models with no
change to Role 1's schema or route code.
"""

from dataclasses import dataclass
from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.centre import Centre
from app.models.service import Service
from app.services.distance import distance_km


def get_centre_by_id(db: Session, centre_id: str) -> Optional[Centre]:
    return db.query(Centre).filter(Centre.centre_id == centre_id).first()


def get_service_by_id(db: Session, service_id: str) -> Optional[Service]:
    return db.query(Service).filter(Service.service_id == service_id).first()


@dataclass
class CentreOfferingService:
    centre: Centre
    service: Service
    distance_km: float


def get_centres_offering_service(
    db: Session,
    service_id: str,
    latitude: float,
    longitude: float,
    radius_km: float = 10.0,
) -> List[CentreOfferingService]:
    """
    Centre-discovery helper for GET /api/v1/compare — owned by Role 1
    (centre/service/distance are Role 1's domain).

    INTEGRATION NOTE: new glue code. Role 4's original /compare
    implementation used its own approximate, non-PostGIS distance
    calculation in interfaces/location_service.py (flagged there as
    "NOT a PostGIS calculation... replace with Role 1's real function").
    This function is that replacement: it calls Role 1's real
    `distance_km` (app.services.distance) for each candidate centre —
    there is no second distance implementation anywhere in the merged
    backend.

    MATCHING LOGIC (changed 2026-08-23 to actually support multiple
    centres, documented here rather than silently applied):
    service_id is the primary key of the `services` table (see
    app/models/service.py), so two different Service rows can never
    share one service_id — a literal `Service.service_id == service_id`
    filter can only ever return zero or one row, meaning /compare could
    never return more than one centre no matter how much seed data
    existed. "The same service at a different centre" in this schema is
    necessarily a *different* Service row (its own service_id, since
    it belongs to a different centre_id) that represents the same
    real-world offering.

    This function now: (1) looks up the requested service_id to find
    its `name` (e.g. "New Aadhaar"), then (2) finds every other active
    Service row with that exact same `name`, regardless of which centre
    it belongs to, and (3) returns all of them (subject to the distance
    filter) as candidates for comparison — including the originally
    requested one. `name` (not `service_type`) is used as the matching
    key because this seed data reuses `service_type` values like
    "UPDATE" across genuinely different services at the same centre
    (e.g. "Demographic Update" and "Biometric Update" are both
    service_type="UPDATE"), so service_type alone is not specific
    enough; `name` is unique per real-world concept in the current data.
    The GET /api/v1/compare API contract itself (the service_id query
    parameter, and the response shape) is unchanged — this only changes
    which rows are treated as comparable.
    """
    requested = db.query(Service).filter(Service.service_id == service_id).first()
    if requested is None:
        return []

    services = (
        db.query(Service)
        .filter(Service.name == requested.name, Service.is_active.is_(True))
        .all()
    )

    results: List[CentreOfferingService] = []
    for service in services:
        centre = (
            db.query(Centre)
            .filter(Centre.centre_id == service.centre_id, Centre.is_active.is_(True))
            .first()
        )
        if centre is None:
            continue
        d_km = distance_km(db, centre, latitude, longitude)
        if d_km <= radius_km:
            results.append(CentreOfferingService(centre=centre, service=service, distance_km=d_km))

    results.sort(key=lambda r: r.distance_km)
    return results
