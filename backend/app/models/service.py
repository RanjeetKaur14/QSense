"""
Service model — owned by Role 1. Copied verbatim from Role 1's deliverable.

A service belongs to exactly one centre (per master spec §31).
"""
from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, ARRAY, JSON
from sqlalchemy.orm import relationship

from app.db.base import Base


class Service(Base):
    __tablename__ = "services"

    service_id = Column(String, primary_key=True, index=True)  # e.g. "aadhaar_new"
    centre_id = Column(String, ForeignKey("centres.centre_id"), nullable=False, index=True)

    name = Column(String, nullable=False)
    service_type = Column(String, nullable=False)  # e.g. "NEW_APPLICATION"
    description = Column(String, nullable=True)

    # Demo/config data only — NOT authoritative government requirements.
    #
    # INTEGRATION NOTE: `.with_variant(JSON, "sqlite")` added for the same
    # reason as centre.py's geom column — Postgres ARRAY has no SQLite
    # equivalent, and this project has no real Postgres instance available
    # for testing. Canonical Postgres type/behavior is unchanged.
    required_documents = Column(
        ARRAY(String).with_variant(JSON, "sqlite"), nullable=False, default=list
    )

    estimated_processing_time_min = Column(Integer, nullable=False)
    estimated_processing_time_max = Column(Integer, nullable=False)

    is_active = Column(Boolean, nullable=False, default=True)

    centre = relationship("Centre", backref="services")
