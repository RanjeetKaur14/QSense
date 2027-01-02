"""
P2-owned schema for GET /api/v1/eta/{centre_id}/{service_id}

Shape comes directly from master spec section 26. Do not rename fields
or add fields the frontend isn't expecting without team agreement.
"""

from datetime import datetime

from pydantic import BaseModel


class ETAResponse(BaseModel):
    centre_id: str
    service_id: str
    current_token: int
    user_token: int
    estimated_wait_min: int
    estimated_wait_max: int
    trend: str  # INCREASING | DECREASING | STABLE | UNKNOWN
    confidence: float
    updated_at: datetime

    class Config:
        from_attributes = True
