"""
Schemas for GET /api/v1/trend/{centre_id}/{service_id}

Field names and enum values are FIXED by the master specification
(sections 20, 23, 26). Do not rename fields or invent new enum values.
"""
from typing import Literal
from pydantic import BaseModel, Field

TrendValue = Literal["INCREASING", "DECREASING", "STABLE", "UNKNOWN"]

RecommendationValue = Literal[
    "GO_NOW",
    "WAIT_AND_GO_LATER",
    "CONSIDER_ANOTHER_CENTRE",
    "HIGH_WAIT_WARNING",
    "INSUFFICIENT_DATA",
]


class TrendResponse(BaseModel):
    centre_id: str
    service_id: str
    current_wait_min: int
    current_wait_max: int
    projection_30_min: int
    projection_60_min: int
    trend: TrendValue
    recommendation: RecommendationValue
    confidence: float = Field(ge=0.0, le=1.0)


class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail
