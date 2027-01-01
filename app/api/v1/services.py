"""
Service API routes — owned by Role 1.

Route:
    GET /api/v1/services/{service_id}

Error codes used: SERVICE_NOT_FOUND (master spec §29).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.service import Service
from app.schemas.service import ServiceOut

router = APIRouter(prefix="/api/v1/services", tags=["services"])


@router.get("/{service_id}", response_model=ServiceOut)
def get_service(service_id: str, db: Session = Depends(get_db)):
    service = db.query(Service).filter(Service.service_id == service_id).first()
    if service is None:
        raise HTTPException(
            status_code=404,
            detail={
                "error": {
                    "code": "SERVICE_NOT_FOUND",
                    "message": f"No service found with service_id '{service_id}'.",
                }
            },
        )
    return service
