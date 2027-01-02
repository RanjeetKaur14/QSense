"""
ROLE 4 OWNED — Multi-centre comparison aggregation.

Combines Role 1's location/distance data with Role 2's per-centre
prediction data to produce the /compare response and pick a
recommended_centre_id. Does not recompute distance or ETA itself.

INTEGRATION NOTE: this file originally imported two stub interfaces
(app.interfaces.location_service, app.interfaces.prediction_engine) and
called Role 2's engine with `current_token=0, user_token=0` as a stand-
in for "a walk-in with no token" — flagged by the integration audit as
forbidden (there is no token yet in this scenario, so 0/0 is not a
meaningful ETA input). Both are fixed here:

  - location.get_centres_offering_service  -> app.services.lookups'
    real version (Role 1's real distance_km, no approximate math)
  - engine.calculate_eta(current_token=0, user_token=0, ...) -> Role 2's
    real calculate_current_wait(), the same "walk-in wait" primitive
    Role 4's own /trend endpoint uses (app.prediction.scenario_b)

Role 4's own comparison policy (the scoring weights and selection logic
below) is unchanged from the original deliverable.
"""
from typing import List, Optional

from sqlalchemy.orm import Session

from app.schemas.compare import CentreComparisonResult, CompareResponse
from app.services.lookups import get_centres_offering_service
from app.services.queue_state import get_queue_snapshot, count_valid_observations
from app.prediction.eta_engine import calculate_current_wait

# Scenario-B-owned comparison policy weights (not core ETA math).
DISTANCE_WEIGHT = 0.3
WAIT_WEIGHT = 0.6
CONFIDENCE_WEIGHT = 0.1


def _score(result: CentreComparisonResult) -> float:
    """
    Lower is better. Combines normalized wait, distance, and a confidence
    penalty. This is Role 4's comparison policy — it consumes Role 2's ETA
    output as a fixed input rather than recalculating it.
    """
    avg_wait = (result.estimated_wait_min + result.estimated_wait_max) / 2
    confidence_penalty = (1 - result.confidence) * 20  # low-confidence centres ranked worse
    return (
        WAIT_WEIGHT * avg_wait
        + DISTANCE_WEIGHT * result.distance_km * 5
        + CONFIDENCE_WEIGHT * confidence_penalty
    )


def build_compare_response(
    db: Session,
    service_id: str,
    latitude: float,
    longitude: float,
) -> CompareResponse:
    candidates = get_centres_offering_service(db, service_id, latitude, longitude)

    results: List[CentreComparisonResult] = []
    for candidate in candidates:
        centre = candidate.centre
        service = candidate.service

        # BUG FIX (2026-08-23): each candidate centre has its OWN
        # service_id now that get_centres_offering_service() matches by
        # service name across centres rather than by exact service_id
        # (see lookups.py). Looking up queue state with the outer,
        # originally-requested service_id here (as the code previously
        # did) was harmless when a comparison could only ever contain
        # one centre, but would silently attach the wrong centre's
        # queue data to every OTHER candidate now that there can be
        # more than one. Each candidate's own service.service_id must
        # be used instead.
        snapshot = get_queue_snapshot(db, centre.centre_id, service.service_id)
        observation_count = count_valid_observations(db, centre.centre_id, service.service_id)

        eta = calculate_current_wait(
            queue_length=snapshot.queue_length if snapshot else None,
            service_rate=snapshot.service_rate if snapshot else None,
            fallback_processing_time_min=service.estimated_processing_time_min,
            fallback_processing_time_max=service.estimated_processing_time_max,
            observation_count=observation_count,
        )
        trend = snapshot.trend.value if snapshot else "UNKNOWN"

        results.append(
            CentreComparisonResult(
                centre_id=centre.centre_id,
                centre_name=centre.name,
                distance_km=candidate.distance_km,
                estimated_wait_min=eta.estimated_wait_min,
                estimated_wait_max=eta.estimated_wait_max,
                trend=trend,
                confidence=round(eta.confidence, 2),
            )
        )

    recommended: Optional[str] = None
    if results:
        recommended = min(results, key=_score).centre_id

    return CompareResponse(
        service_id=service_id,
        results=results,
        recommended_centre_id=recommended,
    )
