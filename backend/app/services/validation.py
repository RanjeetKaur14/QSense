"""
P2-owned validation pipeline for incoming queue reports.

Order (master spec section 14 / 33):

  request validation (handled by Pydantic schema, upstream of this)
      -> centre validation
      -> service validation
      -> geofence validation   (delegates to P1's check_user_within_geofence)
      -> token validation
      -> timestamp validation
      -> duplicate/stale validation
      -> return final status

This module returns a ReportStatus; it does not persist anything.

INTEGRATION NOTE: the geofence call below was changed from Role 2's
original call into their own integrations/geofence_placeholder.py stub
(signature: check_user_within_geofence(user_lat, user_lon, centre_lat,
centre_lon, radius_m) -> bool — a guess at Role 1's eventual API,
documented in Role 2's README) to Role 1's actual, real function
(app.services.geofence.check_user_within_geofence(db, centre, latitude,
longitude) -> GeofenceResult). The placeholder file has been removed;
this is the one authoritative geofence implementation now (audit Fix 3).
"""

from datetime import datetime, timedelta, timezone
from typing import Optional, Protocol

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.report import Report, ReportStatus
from app.models.centre import Centre
from app.schemas.report import ReportCreate
from app.services.geofence import check_user_within_geofence


class CentreLike(Protocol):
    centre_id: str
    latitude: float
    longitude: float
    geofence_radius_m: float
    is_active: bool


class ServiceLike(Protocol):
    service_id: str
    centre_id: str
    is_active: bool


class ValidationError(Exception):
    """Raised for request-level failures that should map to the shared
    error envelope (error.code), as opposed to a stored report status."""

    def __init__(self, code: str, message: str):
        self.code = code
        self.message = message
        super().__init__(message)


def validate_report(
    db: Session,
    report_in: ReportCreate,
    centre: Optional[CentreLike],
    service: Optional[ServiceLike],
) -> ReportStatus:
    """
    Run the full validation pipeline and return the resulting status.

    `centre` and `service` are expected to be fetched by the caller
    (app/api/v1/reports.py) via Role 1's centre/service lookup — this
    function does not know how to fetch them itself, keeping Role 1's
    data ownership intact.

    Raises ValidationError (mapped to the shared error envelope) for
    request-level failures: centre/service not found. Returns a
    ReportStatus for validation outcomes that still result in a stored
    report row (VALID, INVALID_LOCATION, INVALID_TOKEN, DUPLICATE, STALE).
    FLAGGED is reserved for suspicious-but-not-outright-invalid cases
    (e.g. large but not impossible token jumps) that a human/ops review
    might want visibility into.
    """

    # --- centre / service existence ---
    if centre is None:
        raise ValidationError("CENTRE_NOT_FOUND", "The specified centre does not exist.")
    if service is None:
        raise ValidationError("SERVICE_NOT_FOUND", "The specified service does not exist.")
    if service.centre_id != centre.centre_id:
        raise ValidationError(
            "SERVICE_NOT_FOUND", "The specified service does not belong to this centre."
        )

    # --- geofence validation (Role 1's canonical implementation) ---
    geofence_result = check_user_within_geofence(
        db, centre, report_in.latitude, report_in.longitude
    )
    if not geofence_result.location_valid:
        return ReportStatus.INVALID_LOCATION

    # --- token validation ---
    if report_in.current_token < 0 or report_in.user_token < 0:
        return ReportStatus.INVALID_TOKEN

    if report_in.user_token < report_in.current_token:
        # User's own token already behind the counter — implausible for a
        # forward-moving queue.
        return ReportStatus.INVALID_TOKEN

    last_report = _get_latest_valid_report(db, report_in.centre_id, report_in.service_id)
    if last_report is not None:
        token_jump = report_in.current_token - last_report.current_token

        if token_jump < 0:
            # Counter moved backwards since the last valid observation.
            return ReportStatus.INVALID_TOKEN

        if token_jump > _max_plausible_jump():
            return ReportStatus.FLAGGED

        if (
            report_in.current_token == last_report.current_token
            and report_in.user_token == last_report.user_token
        ):
            return ReportStatus.DUPLICATE

    # --- timestamp validation ---
    #
    # FIX (2026-08-23): datetime.now(timezone.utc) is itself
    # timezone-aware, but report_in.timestamp is whatever Pydantic parsed
    # from the client's ISO-8601 string — which is naive if the client
    # didn't include a UTC offset (e.g. Python's own
    # datetime.utcnow().isoformat(), used by this project's own test
    # suite) and aware if it did (e.g. JavaScript's
    # new Date().toISOString(), which always ends in "Z"). Comparing a
    # naive datetime to an aware one raises
    # "TypeError: can't compare offset-naive and offset-aware datetimes"
    # regardless of which side is naive — an earlier attempt at this fix
    # just swapped which of the two callers hit the error. The timestamp
    # is normalized to UTC-aware here, once, before either comparison, so
    # both naive and aware client timestamps are handled correctly.
    now = datetime.now(timezone.utc)
    incoming_timestamp = report_in.timestamp
    if incoming_timestamp.tzinfo is None:
        incoming_timestamp = incoming_timestamp.replace(tzinfo=timezone.utc)

    if incoming_timestamp > now + timedelta(minutes=2):  # small clock-skew tolerance
        return ReportStatus.FLAGGED

    age_minutes = (now - incoming_timestamp).total_seconds() / 60.0
    if age_minutes > settings.MAX_REPORT_AGE_MINUTES:
        return ReportStatus.STALE

    return ReportStatus.VALID


def _get_latest_valid_report(db: Session, centre_id: str, service_id: str) -> Optional[Report]:
    return (
        db.query(Report)
        .filter(
            Report.centre_id == centre_id,
            Report.service_id == service_id,
            Report.status == ReportStatus.VALID,
        )
        .order_by(Report.timestamp.desc())
        .first()
    )


def _max_plausible_jump() -> int:
    """
    Threshold above which a token jump is treated as suspicious rather
    than a normal queue advance. Kept as a simple constant for the
    prototype; can be made configurable later without changing the
    pipeline shape.
    """
    return 100
