"""
Service Pydantic schemas — owned by Role 1.
"""
from typing import List
from pydantic import BaseModel, ConfigDict


class ServiceOut(BaseModel):
    """Response shape for GET /api/v1/services/{service_id}, and nested
    inside CentreDetailOut.services."""
    model_config = ConfigDict(from_attributes=True)

    service_id: str
    centre_id: str
    name: str
    service_type: str
    description: str | None = None
    required_documents: List[str]
    estimated_processing_time_min: int
    estimated_processing_time_max: int
    is_active: bool
