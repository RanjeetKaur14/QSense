"""
P2-owned canonical service-rate calculation.

Exposed as a reusable, pure function so Role 4 (Scenario B / trend /
comparison) can import and reuse it rather than reimplementing their
own rate math. Do NOT duplicate this formula elsewhere.

See master spec section 17.
"""

from datetime import datetime
from typing import List, Optional, Tuple


def calculate_service_rate(
    observations: List[Tuple[datetime, int]],
) -> Optional[float]:
    """
    Calculate tokens-processed-per-minute from a chronological list of
    (timestamp, current_token) observations for a single centre_id +
    service_id.

    Only the earliest and latest observation in the window are used
    (consistent with the spec's example: 15 tokens / 5 minutes = 3
    tokens/minute). Callers are responsible for passing in only
    VALID, non-stale observations for the relevant centre+service.

    Returns None if fewer than 2 observations are provided, if the
    time span is zero, or if the token count did not increase
    (e.g. counter reset) — callers should treat None as "rate unknown".
    """
    if len(observations) < 2:
        return None

    ordered = sorted(observations, key=lambda obs: obs[0])
    first_ts, first_token = ordered[0]
    last_ts, last_token = ordered[-1]

    elapsed_minutes = (last_ts - first_ts).total_seconds() / 60.0
    if elapsed_minutes <= 0:
        return None

    token_delta = last_token - first_token
    if token_delta <= 0:
        return None

    return token_delta / elapsed_minutes
