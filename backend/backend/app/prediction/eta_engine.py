"""
P2-owned canonical ETA calculation engine.

Exposes calculate_eta() and calculate_confidence() as reusable, pure
functions. Role 4 (Scenario B / trend / projection) imports and builds
on these rather than reimplementing ETA math — see master spec
section 19 and the Role 4 relationship note in the role lock.

The exact math is intentionally simple for the prototype (spec section
19 explicitly allows the implementation to improve later, as long as
the API contract stays the same).
"""

from dataclasses import dataclass
from typing import Optional

from app.core.config import settings


@dataclass
class ETAResult:
    estimated_wait_min: int
    estimated_wait_max: int
    confidence: float


def calculate_eta(
    current_token: int,
    user_token: int,
    service_rate: Optional[float],
    fallback_processing_time_min: Optional[float] = None,
    fallback_processing_time_max: Optional[float] = None,
    observation_count: int = 0,
) -> ETAResult:
    """
    Compute an ETA range for a user waiting behind `current_token` for
    their own `user_token`, given a (possibly None) smoothed
    service_rate in tokens/minute.

    If service_rate is unavailable (e.g. brand-new centre+service pair
    with no validated observations yet), falls back to the service's
    configured estimated_processing_time_min/max (from P1's service
    data) as a rough per-person estimate, applied to the number of
    people ahead.

    tokens_ahead is floored at 0 — a user_token at or behind
    current_token is treated as "up now" rather than negative wait.
    """
    tokens_ahead = max(user_token - current_token, 0)
    return _estimate_wait(
        tokens_ahead,
        service_rate,
        fallback_processing_time_min,
        fallback_processing_time_max,
        observation_count,
    )


def calculate_current_wait(
    queue_length: Optional[int],
    service_rate: Optional[float],
    fallback_processing_time_min: Optional[float] = None,
    fallback_processing_time_max: Optional[float] = None,
    observation_count: int = 0,
) -> ETAResult:
    """
    P2-owned "current wait" primitive for Scenario B (master spec §22):
    the wait a person would face if they walked in and joined the back
    of the queue right now, i.e. with no token of their own yet.

    INTEGRATION NOTE: this function is new — the original Role 2
    deliverable only exposed calculate_eta(), which requires a known
    user_token. Role 4's original build_trend_response() needed a
    "current wait" figure but had no such primitive to call, and its
    interim implementation used a hardcoded `assumed_queue_length = 12`
    placeholder (flagged in Role 4's own code comments as temporary).
    Per the integration rules, that hardcoded value must not appear in
    the final implementation.

    This function reuses the exact same estimation core as calculate_eta
    (see _estimate_wait below) — no ETA math is duplicated — but takes
    `queue_length` directly (the real, reported queue_length already
    tracked on QueueState per spec §16) as the number of people ahead,
    instead of deriving tokens_ahead from a current/user token pair that
    doesn't exist yet for a walk-in. If queue_length is unknown (None),
    tokens_ahead is treated as 0 people ahead of a fresh arrival, and the
    resulting low observation_count/confidence signals to the caller
    (Scenario B) that this is a low-confidence estimate — the caller is
    expected to surface INSUFFICIENT_DATA rather than trust a precise
    number in that case (see app/prediction/scenario_b.py).
    """
    tokens_ahead = max(queue_length, 0) if queue_length is not None else 0
    return _estimate_wait(
        tokens_ahead,
        service_rate,
        fallback_processing_time_min,
        fallback_processing_time_max,
        observation_count,
    )


def _estimate_wait(
    tokens_ahead: int,
    service_rate: Optional[float],
    fallback_processing_time_min: Optional[float],
    fallback_processing_time_max: Optional[float],
    observation_count: int,
) -> ETAResult:
    """
    Shared estimation core for calculate_eta() and calculate_current_wait().
    Factored out so there is exactly one implementation of the range/
    buffer/confidence math (master spec §44 Rule 4 — no duplicated
    business logic), given a number of tokens/people ahead.
    """
    if service_rate and service_rate > 0:
        point_estimate_min = tokens_ahead / service_rate
        wait_min = round(point_estimate_min * settings.ETA_MIN_BUFFER)
        wait_max = round(point_estimate_min * settings.ETA_MAX_BUFFER)
    else:
        # Fallback: use per-service configured processing time bounds.
        per_person_min = fallback_processing_time_min or 15
        per_person_max = fallback_processing_time_max or 30
        wait_min = round(tokens_ahead * per_person_min / max(1, _avg_batch(tokens_ahead)))
        wait_max = round(tokens_ahead * per_person_max / max(1, _avg_batch(tokens_ahead)))

    # Guard against inverted ranges from rounding.
    wait_min, wait_max = min(wait_min, wait_max), max(wait_min, wait_max)
    wait_min = max(wait_min, 0)
    wait_max = max(wait_max, wait_min)

    confidence = calculate_confidence(service_rate, observation_count)

    return ETAResult(
        estimated_wait_min=int(wait_min),
        estimated_wait_max=int(wait_max),
        confidence=confidence,
    )


def calculate_confidence(service_rate: Optional[float], observation_count: int) -> float:
    """
    A simple confidence heuristic in [0, 1]:
      - 0.3 baseline if we have no real rate data (fallback mode)
      - scales up toward ~0.9 as observation_count approaches/exceeds
        settings.MIN_OBSERVATIONS_FOR_RATE * 3
      - never returns exactly 1.0 for the prototype (there is always
        some uncertainty in a crowd-sourced queue estimate)
    """
    if not service_rate or service_rate <= 0 or observation_count <= 0:
        return 0.3

    min_needed = max(settings.MIN_OBSERVATIONS_FOR_RATE, 1)
    saturation_point = min_needed * 3

    ratio = min(observation_count / saturation_point, 1.0)
    confidence = 0.4 + ratio * 0.5  # ranges from 0.4 up to 0.9

    return round(confidence, 2)


def _avg_batch(tokens_ahead: int) -> int:
    """
    Rough heuristic: assume a single service counter processes one
    token at a time, so per-person fallback time is applied per token
    ahead directly. Kept as a named helper so the "batch size" concept
    is easy to swap out later (e.g. multi-counter centres) without
    touching calculate_eta's structure.
    """
    return 1
