"""
Centre Pydantic schemas — owned by Role 1.

Field names are snake_case per master spec §8. Do not rename.
"""
from datetime import time
from typing import List, Optional
from pydantic import BaseModel, ConfigDict

from app.schemas.service import ServiceOut


class CentreBase(BaseModel):
    centre_id: str
    name: str
    centre_type: str
    address: str
    latitude: float
    longitude: float
    geofence_radius_m: int
    is_active: bool


class CentreOut(CentreBase):
    """Response shape for GET /api/v1/centres and /centres/nearby."""
    model_config = ConfigDict(from_attributes=True)


class CentreDetailOut(CentreBase):
    """
    Response shape for GET /api/v1/centres/{centre_id}.

    Includes opening/closing time and the nested list of active services,
    per master spec §26 ("Returns centre details and available services").
    """
    model_config = ConfigDict(from_attributes=True)

    opening_time: time
    closing_time: time
    services: List[ServiceOut] = []


class NearbyCentreOut(CentreOut):
    """Adds distance_km, used only by /centres/nearby."""
    distance_km: float
