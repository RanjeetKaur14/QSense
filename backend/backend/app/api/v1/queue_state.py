"""
NEW 2026-08-23: GET /api/v1/queue-state/{centre_id}/{service_id}

Read-only endpoint exposing the last reported current_token/queue_length
for a centre+service pair, without requiring the caller to already know
current_token (which GET /api/v1/eta requires as an input, since it's
written for a user who is about to submit their own reading).

WHY THIS EXISTS: Scenario A's TokenEntryScreen asks a person to type
"the number on the board right now" from a blank field every time, even
though that exact number was very likely just reported by someone else
minutes ago and is already sitting in queue_states. This endpoint lets
the frontend pre-fill that field with the last known value (and how old
it is) instead of always starting from nothing — the person can still
overwrite it if the board has moved on since.

Returns 200 with null fields (not 404) when there is no queue state yet
for this pair — that is a legitimate, common state (a brand-new
centre+service with no reports at all), not an error, and the frontend
should just leave its field blank in that case rather than having to
branch on a caught exception for something this routine.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.queue_state import QueueStateResponse
from app.services.lookups import get_centre_by_id, get_service_by_id
from app.services.queue_state import get_queue_snapshot

router = APIRouter(prefix="/api/v1/queue-state", tags=["queue-state"])


@router.get("/{centre_id}/{service_id}", response_model=QueueStateResponse)
def get_queue_state(centre_id: str, service_id: str, db: Session = Depends(get_db)):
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

    snapshot = get_queue_snapshot(db, centre_id, service_id)
    if snapshot is None:
        return QueueStateResponse(centre_id=centre_id, service_id=service_id)

    return QueueStateResponse(
        centre_id=centre_id,
        service_id=service_id,
        current_token=snapshot.current_token,
        queue_length=snapshot.queue_length,
        updated_at=snapshot.updated_at,
    )
