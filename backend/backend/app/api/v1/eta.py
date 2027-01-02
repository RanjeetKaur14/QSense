"""
P2-owned endpoint: GET /api/v1/eta/{centre_id}/{service_id}

See master spec section 26.

INTEGRATION NOTE: `_lookup_service` below was a NotImplementedError stub
in Role 2's original deliverable. It now calls Role 1's real lookup
(app.services.lookups.get_service_by_id).
"""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.eta import ETAResponse
from app.models.queue_state import QueueState, TrendValue
from app.models.prediction_history import PredictionHistory
from app.prediction.eta_engine import calculate_eta
from app.services.queue_state import count_valid_observations
from app.services.lookups import get_service_by_id

router = APIRouter()


def _lookup_service(db: Session, service_id: str):
    return get_service_by_id(db, service_id)


def _next_prediction_id(db: Session) -> str:
    count = db.query(PredictionHistory).count()
    return f"prediction_{count + 1:03d}"


@router.get("/eta/{centre_id}/{service_id}", response_model=ETAResponse)
def get_eta(
    centre_id: str,
    service_id: str,
    current_token: int = Query(...),
    user_token: int = Query(...),
    db: Session = Depends(get_db),
):
    state = (
        db.query(QueueState)
        .filter(QueueState.centre_id == centre_id, QueueState.service_id == service_id)
        .one_or_none()
    )

    observation_count = count_valid_observations(db, centre_id, service_id)

    if state is None and observation_count == 0:
        raise HTTPException(
            status_code=404,
            detail={
                "error": {
                    "code": "NO_QUEUE_DATA",
                    "message": "No queue data is available yet for this centre and service.",
                }
            },
        )

    service = _lookup_service(db, service_id)

    result = calculate_eta(
        current_token=current_token,
        user_token=user_token,
        service_rate=state.service_rate if state else None,
        fallback_processing_time_min=getattr(service, "estimated_processing_time_min", None),
        fallback_processing_time_max=getattr(service, "estimated_processing_time_max", None),
        observation_count=observation_count,
    )

    now = datetime.utcnow()
    trend_value = state.trend.value if state else "UNKNOWN"

    history_entry = PredictionHistory(
        prediction_id=_next_prediction_id(db),
        centre_id=centre_id,
        service_id=service_id,
        timestamp=now,
        current_token=current_token,
        service_rate=state.service_rate if state else None,
        estimated_wait_min=result.estimated_wait_min,
        estimated_wait_max=result.estimated_wait_max,
        trend=state.trend if state else TrendValue.UNKNOWN,
        confidence=result.confidence,
    )
    db.add(history_entry)
    db.commit()

    return ETAResponse(
        centre_id=centre_id,
        service_id=service_id,
        current_token=current_token,
        user_token=user_token,
        estimated_wait_min=result.estimated_wait_min,
        estimated_wait_max=result.estimated_wait_max,
        trend=trend_value,
        confidence=result.confidence,
        updated_at=state.updated_at if state else now,
    )
