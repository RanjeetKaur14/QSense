"""
P2-owned schemas for POST /api/v1/reports

Field names and shapes come directly from master spec section 13 and
section 26. Do not rename fields.
"""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ReportCreate(BaseModel):
    centre_id: str
    service_id: str
    current_token: int
    user_token: int
    latitude: float
    longitude: float
    timestamp: datetime
    queue_length: Optional[int] = None
    reported_wait_min: Optional[int] = None
    reported_wait_max: Optional[int] = None


class ReportResponse(BaseModel):
    report_id: str
    status: str = Field(
        ...,
        description="One of VALID, INVALID_LOCATION, INVALID_TOKEN, DUPLICATE, STALE, FLAGGED",
    )

    class Config:
        from_attributes = True
