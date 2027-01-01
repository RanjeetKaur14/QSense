"""
P2-owned endpoint: POST /api/v1/reports

See master spec section 26 and section 33 (data flow for new reports).

INTEGRATION NOTE: `_lookup_centre`/`_lookup_service` below were
NotImplementedError stubs in Role 2's original deliverable, explicitly
"pending Role 1's real lookup functions" (see Role 2's README). They now
call Role 1's real ORM-backed lookups (app.services.lookups), added
during integration — see that module's docstring for why.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.report import ReportCreate, ReportResponse
from app.models.report import Report, ReportStatus
from app.services.validation import validate_report, ValidationError
from app.services.queue_state import update_queue_state_for_valid_report
from app.services.lookups import get_centre_by_id, get_service_by_id

router = APIRouter()


def _next_report_id(db: Session) -> str:
    """
    Generates IDs in the spec's report_001 format. Uses a simple count+1
    scheme, which is fine for a single-instance prototype; a production
    system would use a DB sequence to avoid race conditions.
    """
    count = db.query(Report).count()
    return f"report_{count + 1:03d}"


def _lookup_centre(db: Session, centre_id: str):
    return get_centre_by_id(db, centre_id)


def _lookup_service(db: Session, service_id: str):
    return get_service_by_id(db, service_id)


@router.post("/reports", response_model=ReportResponse)
def submit_report(report_in: ReportCreate, db: Session = Depends(get_db)):
    centre = _lookup_centre(db, report_in.centre_id)
    service = _lookup_service(db, report_in.service_id)

    try:
        status = validate_report(db, report_in, centre, service)
    except ValidationError as exc:
        # Status code kept at 400 exactly as Role 2 originally wrote it.
        raise HTTPException(
            status_code=400,
            detail={"error": {"code": exc.code, "message": exc.message}},
        )

    report = Report(
        report_id=_next_report_id(db),
        centre_id=report_in.centre_id,
        service_id=report_in.service_id,
        current_token=report_in.current_token,
        user_token=report_in.user_token,
        latitude=report_in.latitude,
        longitude=report_in.longitude,
        timestamp=report_in.timestamp,
        queue_length=report_in.queue_length,
        reported_wait_min=report_in.reported_wait_min,
        reported_wait_max=report_in.reported_wait_max,
        status=status,
    )
    db.add(report)
    db.flush()

    if status == ReportStatus.VALID:
        update_queue_state_for_valid_report(db, report)

    db.commit()

    return ReportResponse(report_id=report.report_id, status=report.status.value)
