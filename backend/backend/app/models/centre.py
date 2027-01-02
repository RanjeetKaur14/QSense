"""
Centre model — owned by Role 1. Copied verbatim from Role 1's deliverable.
"""
from sqlalchemy import Column, String, Float, Integer, Boolean, Time, Text
from geoalchemy2 import Geography

from app.db.base import Base


class Centre(Base):
    __tablename__ = "centres"

    centre_id = Column(String, primary_key=True, index=True)  # e.g. "centre_001"
    name = Column(String, nullable=False)
    centre_type = Column(String, nullable=False)  # e.g. "AADHAAR", "PASSPORT", "RTO"
    address = Column(String, nullable=False)

    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    # PostGIS geography point, kept in sync with latitude/longitude for
    # ST_DWithin / ST_Distance queries. Populated in seed/create logic.
    #
    # INTEGRATION NOTE: `.with_variant(Text, "sqlite")` was added so this
    # model can be created against an in-memory SQLite DB for automated
    # tests in an environment with no real PostGIS instance available.
    # The canonical Postgres/PostGIS type (Geography) is unchanged for
    # real deployments — this is purely a test-environment fallback, and
    # app/services/distance.py already has a haversine fallback for when
    # ST_Distance isn't usable, which is what activates in that case.
    geom = Column(
        Geography(geometry_type="POINT", srid=4326).with_variant(Text, "sqlite"),
        nullable=True,
    )

    geofence_radius_m = Column(Integer, nullable=False, default=500)

    opening_time = Column(Time, nullable=False)
    closing_time = Column(Time, nullable=False)

    is_active = Column(Boolean, nullable=False, default=True)
