"""
P2-owned canonical EWMA smoothing function.

Exposed as a reusable, pure function so Role 4 can import and reuse it.
EWMA_ALPHA is centralized in app.core.config — do not hardcode alpha
anywhere else.

See master spec section 18.
"""

from typing import Optional

from app.core.config import settings


def update_ewma(
    current_rate: float,
    previous_smoothed_rate: Optional[float],
    alpha: Optional[float] = None,
) -> float:
    """
    new_rate = alpha * current_rate + (1 - alpha) * previous_rate

    If there is no previous smoothed rate yet (first observation for
    this centre+service), the current rate is returned as-is — there is
    nothing to smooth against.

    `alpha` defaults to the centrally configured settings.EWMA_ALPHA but
    can be overridden per-call (e.g. for testing) without touching the
    global config.
    """
    a = settings.EWMA_ALPHA if alpha is None else alpha

    if previous_smoothed_rate is None:
        return current_rate

    return a * current_rate + (1 - a) * previous_smoothed_rate
