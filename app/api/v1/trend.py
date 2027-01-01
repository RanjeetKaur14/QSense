"""
Role 4 owned endpoint: GET /api/v1/trend/{centre_id}/{service_id}

INTEGRATION NOTE: the original standalone version of this route took no
db session and called into stub interfaces. It now takes a real db
session (Depends(get_db)) and validates centre/service existence via
Role 1's lookups before delegating to Role 4's build_trend_response —
this validation was explicitly flagged as not-yet-wired in Role 4's
original README.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.prediction.scenario_b import build_trend_response
from app.schemas.trend import TrendResponse
from app.services.lookups import get_centre_by_id, get_service_by_id

router = APIRouter(prefix="/api/v1/trend", tags=["trend"])


@router.get("/{centre_id}/{service_id}", response_model=TrendResponse)
def get_trend(centre_id: str, service_id: str, db: Session = Depends(get_db)):
    """
    Scenario B primary endpoint: "I don't have a token" → current wait,
    30/60-min projections, trend, and recommendation.
    """
    centre = get_centre_by_id(db, centre_id)
    if centre is None:
        raise HTTPException(
            status_code=404,
            detail={"error": {"code": "CENTRE_NOT_FOUND", "message": f"No centre found with centre_id '{centre_id}'."}},
        )

    service = get_service_by_id(db, service_id)
    if service is None:
        raise HTTPException(
            status_code=404,
            detail={"error": {"code": "SERVICE_NOT_FOUND", "message": f"No service found with service_id '{service_id}'."}},
        )

    return build_trend_response(db, centre_id, service_id, service=service)
