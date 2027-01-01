"""
P2-owned queue_states update logic.

Runs after a report is stored with status VALID (master spec section
33: store report -> update queue state -> recalc service rate ->
update EWMA -> update trend -> update prediction state).
"""

from datetime import datetime
from typing import List, Optional, Tuple

from sqlalchemy.orm import Session

from app.models.report import Report, ReportStatus
from app.models.queue_state import QueueState, TrendValue
from app.services.service_rate import calculate_service_rate
from app.services.ewma import update_ewma


def update_queue_state_for_valid_report(db: Session, new_report: Report) -> QueueState:
    """
    Recompute and persist the queue_states row for
    (new_report.centre_id, new_report.service_id) after a VALID report
    has been stored.
    """
    state = (
        db.query(QueueState)
        .filter(
            QueueState.centre_id == new_report.centre_id,
            QueueState.service_id == new_report.service_id,
        )
        .one_or_none()
    )

    observations = _recent_valid_observations(db, new_report.centre_id, new_report.service_id)
    raw_rate = calculate_service_rate(observations)

    previous_smoothed_rate = state.service_rate if state else None
    smoothed_rate = (
        update_ewma(raw_rate, previous_smoothed_rate) if raw_rate is not None else previous_smoothed_rate
    )

    trend = _calculate_trend(previous_smoothed_rate, smoothed_rate)

    if state is None:
        state = QueueState(
            centre_id=new_report.centre_id,
            service_id=new_report.service_id,
        )
        db.add(state)

    state.current_token = new_report.current_token
    state.queue_length = new_report.queue_length
    state.service_rate = smoothed_rate
    state.trend = trend
    state.updated_at = datetime.utcnow()

    db.flush()
    return state


def get_queue_snapshot(db: Session, centre_id: str, service_id: str) -> Optional[QueueState]:
    """
    Read-path primitive for a centre+service's current queue state.

    INTEGRATION NOTE: this function is new. Role 2's original deliverable
    only shipped the write path (update_queue_state_for_valid_report).
    Role 4 needed a read primitive for Scenario B ("get_current_queue_snapshot")
    and flagged it as a blocker in their README rather than inventing one
    themselves (correctly, per the role lock — Role 4 must not own
    queue_states reads). This is Role 2's answer to that blocker: a plain
    read of the existing queue_states row, returning the ORM object (or
    None if this centre+service has no queue state yet, e.g. zero valid
    reports so far). Callers needing observation counts for confidence
    should query Report themselves (see app/api/v1/eta.py for the
    existing pattern) — this function does not duplicate that.
    """
    return (
        db.query(QueueState)
        .filter(QueueState.centre_id == centre_id, QueueState.service_id == service_id)
        .one_or_none()
    )


def count_valid_observations(db: Session, centre_id: str, service_id: str) -> int:
    """
    Read-path primitive: number of VALID reports for a centre+service.
    Used for confidence calculation. Factored out of app/api/v1/eta.py's
    inline query so app/api/v1/trend.py (Role 4) can reuse the exact same
    query instead of duplicating it.
    """
    return (
        db.query(Report)
        .filter(
            Report.centre_id == centre_id,
            Report.service_id == service_id,
            Report.status == ReportStatus.VALID,
        )
        .count()
    )


def _recent_valid_observations(
    db: Session, centre_id: str, service_id: str, limit: int = 20
) -> List[Tuple[datetime, int]]:
    rows = (
        db.query(Report.timestamp, Report.current_token)
        .filter(
            Report.centre_id == centre_id,
            Report.service_id == service_id,
            Report.status == ReportStatus.VALID,
        )
        .order_by(Report.timestamp.desc())
        .limit(limit)
        .all()
    )
    return [(ts, token) for ts, token in rows]


def _calculate_trend(previous_rate, current_rate) -> TrendValue:
    """
    Trend is based on the change in smoothed service rate between
    updates. A faster service rate means the queue is being cleared
    quicker (queue improving); a slower rate means it's building up.
    This is a simple heuristic appropriate for the prototype — the
    magnitude threshold can be tuned during testing.
    """
    if previous_rate is None or current_rate is None:
        return TrendValue.UNKNOWN

    delta = current_rate - previous_rate
    relative_change = delta / previous_rate if previous_rate else 0

    THRESHOLD = 0.10  # 10% change in rate considered significant

    if relative_change > THRESHOLD:
        # Service rate sped up -> wait times are trending down.
        return TrendValue.DECREASING
    elif relative_change < -THRESHOLD:
        # Service rate slowed down -> wait times are trending up.
        return TrendValue.INCREASING
    else:
        return TrendValue.STABLE
