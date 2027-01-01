"""
ROLE 4 OWNED — Scenario B decision-support logic.

Builds "when should I go" projections and a recommendation on top of
Role 2's canonical prediction primitives.

Does NOT recompute service rate, EWMA, or the core ETA formula — those
stay solely in Role 2's engine (master spec section 34 / Role 4 lock
"Role 2 Integration").

INTEGRATION NOTE: this file originally imported four stub functions
from app.interfaces.prediction_engine (Role 4's own placeholder for
Role 2's not-yet-published engine), and used a hardcoded
`assumed_queue_length = 12` as a stand-in for a real "how many people
are ahead of a walk-in" figure. Both are removed per the integration
audit (Fixes 4/6/8, and the rule against hardcoded queue values):

  - app.interfaces.prediction_engine       -> deleted; calls now go to
    app.services.queue_state / app.prediction.eta_engine (Role 2, real)
  - assumed_queue_length = 12              -> replaced with the queue
    state's real, reported `queue_length` field (spec §16), via Role 2's
    new calculate_current_wait() primitive (see eta_engine.py)

Role 4's own decision policy (the projection formula and the
recommendation thresholds below) is unchanged from the original
deliverable.
"""
from typing import Optional

from sqlalchemy.orm import Session

from app.models.queue_state import QueueState
from app.services.queue_state import get_queue_snapshot, count_valid_observations
from app.prediction.eta_engine import calculate_current_wait
from app.schemas.trend import TrendResponse, TrendValue, RecommendationValue

# Config — centralized per master spec section 41 conventions.
# Thresholds are Role-4-owned Scenario B decision policy, not core ETA math.
HIGH_WAIT_THRESHOLD_MIN = 40
LOW_CONFIDENCE_THRESHOLD = 0.4


def _project_future_wait(current_wait_min: int, trend: TrendValue, minutes_ahead: int) -> int:
    """
    Simple monotonic projection derived from the current wait and the trend
    signal Role 2 already computed. This is Scenario B's own projection
    policy — it does not re-derive trend or ETA from raw tokens.
    """
    if trend == "INCREASING":
        rate_per_min = 0.15  # wait grows ~15% over 60 min at a typical increasing pace
    elif trend == "DECREASING":
        rate_per_min = -0.12
    else:
        rate_per_min = 0.0

    projected = current_wait_min * (1 + rate_per_min * (minutes_ahead / 60))
    return max(round(projected), 0)


def _derive_recommendation(
    current_wait_min: int,
    trend: TrendValue,
    confidence: float,
    has_better_alternative: bool = False,
) -> RecommendationValue:
    """
    Scenario B recommendation policy. Uses ONLY the values in section 23.
    """
    if confidence < LOW_CONFIDENCE_THRESHOLD:
        return "INSUFFICIENT_DATA"

    if current_wait_min >= HIGH_WAIT_THRESHOLD_MIN:
        return "HIGH_WAIT_WARNING"

    if has_better_alternative:
        return "CONSIDER_ANOTHER_CENTRE"

    if trend == "INCREASING":
        return "GO_NOW"

    if trend == "DECREASING":
        return "WAIT_AND_GO_LATER"

    # STABLE or UNKNOWN with acceptable wait and confidence
    return "GO_NOW"


def build_trend_response(
    db: Session,
    centre_id: str,
    service_id: str,
    service: Optional[object] = None,
) -> TrendResponse:
    """
    Assembles the full /trend response by combining:
      - Role 2's queue snapshot / current-wait primitive (real, via DB)
      - Role 4's own projection + recommendation policy

    `service` (Role 1's Service row, or None) supplies the fallback
    estimated_processing_time_min/max used only when no service_rate
    has been computed yet — passed in by the route so this function
    doesn't need to know how to look up a service itself (Role 1 owns
    that data).
    """
    snapshot: Optional[QueueState] = get_queue_snapshot(db, centre_id, service_id)

    if snapshot is None:
        return TrendResponse(
            centre_id=centre_id,
            service_id=service_id,
            current_wait_min=0,
            current_wait_max=0,
            projection_30_min=0,
            projection_60_min=0,
            trend="UNKNOWN",
            recommendation="INSUFFICIENT_DATA",
            confidence=0.0,
        )

    observation_count = count_valid_observations(db, centre_id, service_id)

    current_wait = calculate_current_wait(
        queue_length=snapshot.queue_length,
        service_rate=snapshot.service_rate,
        fallback_processing_time_min=getattr(service, "estimated_processing_time_min", None),
        fallback_processing_time_max=getattr(service, "estimated_processing_time_max", None),
        observation_count=observation_count,
    )

    trend: TrendValue = snapshot.trend.value

    projection_30 = _project_future_wait(current_wait.estimated_wait_min, trend, 30)
    projection_60 = _project_future_wait(current_wait.estimated_wait_min, trend, 60)

    recommendation = _derive_recommendation(
        current_wait.estimated_wait_min, trend, current_wait.confidence
    )

    return TrendResponse(
        centre_id=centre_id,
        service_id=service_id,
        current_wait_min=current_wait.estimated_wait_min,
        current_wait_max=current_wait.estimated_wait_max,
        projection_30_min=projection_30,
        projection_60_min=projection_60,
        trend=trend,
        recommendation=recommendation,
        confidence=round(current_wait.confidence, 2),
    )
