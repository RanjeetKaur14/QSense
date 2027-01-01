"""
Role 4 owned endpoint: GET /api/v1/compare

INTEGRATION NOTE: now takes a real db session (Depends(get_db)) instead
of calling into stub interfaces, per the integration audit.
"""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.prediction.comparison import build_compare_response
from app.schemas.compare import CompareResponse

router = APIRouter(prefix="/api/v1/compare", tags=["compare"])


@router.get("", response_model=CompareResponse)
def compare_centres(
    service_id: str = Query(...),
    latitude: float = Query(...),
    longitude: float = Query(...),
    db: Session = Depends(get_db),
):
    """
    Multi-centre comparison for a given service. Combines Role 1's
    location/distance data with Role 2's per-centre ETA/confidence data,
    per master spec section 26 and the Role 4 lock's Comparison Endpoint.
    """
    return build_compare_response(db, service_id, latitude, longitude)
