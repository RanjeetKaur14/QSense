"""
Historical report / queue-state seed data — Role 2's domain (reports,
queue_states, prediction_history), kept in its own file separate from
Role 1's centre/service seed data in app/db/seed_centres.py.

WHY THIS EXISTS: with no reports at all, every centre+service pair
starts with no queue_states row — GET /api/v1/eta returns
404 NO_QUEUE_DATA, and GET /api/v1/trend returns trend: "UNKNOWN",
recommendation: "INSUFFICIENT_DATA" for literally everything, which
makes the API hard to demo or eyeball without first manually POSTing
reports by hand. This script gives every seeded centre+service pair a
believable, steady queue history so ETA/Trend/Compare all return real
numbers immediately after seeding.

WHAT IT DOES: for each (centre_id, service_id) pair currently in the
`services` table, inserts three synthetic VALID reports, five minutes
apart, with the token counter advancing at an exact, constant rate
(3 tokens/minute) and a steady queue_length. Each report is run through
Role 2's real app.services.queue_state.update_queue_state_for_valid_report()
— the exact same function POST /api/v1/reports calls — rather than
writing pre-computed queue_states/service_rate values directly, so the
resulting service_rate/trend is guaranteed to be produced by the actual
production code path, not a hand-crafted shortcut.

RESULT: a perfectly constant rate across all three reports makes
Role 2's trend heuristic (app/services/queue_state.py:_calculate_trend,
a <=10% change in smoothed rate counts as STABLE) settle on
trend = STABLE for every pair once seeded — a deliberate choice (per
request) rather than a mix of directions, so every centre+service shows
a plausible, working, non-UNKNOWN state.

This script intentionally bypasses the geofence/token/timestamp checks
in app/services/validation.py — these are backdated historical
observations being loaded directly by an operator, not live citizen
submissions arriving through POST /api/v1/reports, so there is no
"submitter" whose location or timing needs validating. Real traffic
through the API is still fully validated as normal; this script does
not change or weaken that pipeline.

Run with: python -m app.db.seed_demo_activity
(after app.db.init_db and app.db.seed_centres)
"""

from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.centre import Centre
from app.models.service import Service
from app.models.report import Report, ReportStatus
from app.services.queue_state import update_queue_state_for_valid_report

TOKENS_PER_REPORT_INTERVAL = 15  # tokens advanced between each seeded report
INTERVAL_MINUTES = 5  # -> 15 tokens / 5 min = 3 tokens/minute, constant
NUM_REPORTS_PER_PAIR = 3  # minimum needed for a non-UNKNOWN trend (see docstring)
STARTING_CURRENT_TOKEN = 100
STARTING_QUEUE_LENGTH = 12


def _next_report_id(db: Session) -> str:
    count = db.query(Report).count()
    return f"report_{count + 1:03d}"


def seed_demo_activity(db: Session) -> int:
    """Returns the number of synthetic reports inserted (0 if every pair
    already had reports, so this is safe to re-run)."""
    now = datetime.now(timezone.utc)
    inserted = 0

    services = db.query(Service).filter(Service.is_active.is_(True)).all()
    for service in services:
        centre = db.query(Centre).filter(Centre.centre_id == service.centre_id).first()
        if centre is None:
            continue

        already_has_reports = (
            db.query(Report)
            .filter(Report.centre_id == centre.centre_id, Report.service_id == service.service_id)
            .first()
        )
        if already_has_reports:
            continue  # re-running this script does not duplicate history

        for i in range(NUM_REPORTS_PER_PAIR):
            minutes_ago = (NUM_REPORTS_PER_PAIR - 1 - i) * INTERVAL_MINUTES
            current_token = STARTING_CURRENT_TOKEN + i * TOKENS_PER_REPORT_INTERVAL

            report = Report(
                report_id=_next_report_id(db),
                centre_id=centre.centre_id,
                service_id=service.service_id,
                current_token=current_token,
                user_token=current_token + 20,
                latitude=centre.latitude,  # exactly at the centre — always geofence-valid
                longitude=centre.longitude,
                timestamp=now - timedelta(minutes=minutes_ago),
                queue_length=STARTING_QUEUE_LENGTH,
                status=ReportStatus.VALID,
            )
            db.add(report)
            db.flush()
            # Same function POST /api/v1/reports calls for a VALID report —
            # this is what actually populates queue_states/trend.
            update_queue_state_for_valid_report(db, report)
            inserted += 1

    db.commit()
    return inserted


if __name__ == "__main__":
    session = SessionLocal()
    try:
        count = seed_demo_activity(session)
        print(f"Seeded {count} historical reports across all centre+service pairs.")
    finally:
        session.close()
