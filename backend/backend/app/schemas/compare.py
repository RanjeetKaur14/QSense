"""
Schemas for GET /api/v1/compare

Field names fixed by master specification section 26.
"""
from typing import List, Optional
from pydantic import BaseModel, Field

from app.schemas.trend import TrendValue


class CentreComparisonResult(BaseModel):
    centre_id: str
    centre_name: str
    distance_km: float
    estimated_wait_min: int
    estimated_wait_max: int
    trend: TrendValue
    confidence: float = Field(ge=0.0, le=1.0)


class CompareResponse(BaseModel):
    service_id: str
    results: List[CentreComparisonResult]
    recommended_centre_id: Optional[str] = None
