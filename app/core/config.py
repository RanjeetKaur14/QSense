"""
Shared configuration (master spec section 41).

INTEGRATION NOTE: Role 2 shipped this file as a "scaffold" (their own
db/base.py, db/session.py, core/config.py, explicitly labeled "merge,
don't overwrite"). Role 1 shipped no config file of its own and only
assumed DEFAULT_GEOFENCE_RADIUS_M would live here as a fallback. Role 4
introduced no new config keys. This file is therefore Role 2's original,
kept verbatim, with no changes needed since it already reserved a slot
for Role 1's geofence default.
"""

import os
from functools import lru_cache


class Settings:
    # --- Shared / cross-role ---
    API_BASE_URL: str = os.getenv("API_BASE_URL", "http://localhost:8000")
    API_V1_PREFIX: str = "/api/v1"

    # --- P2 owned: prediction engine tuning ---
    # Centralized EWMA smoothing factor. Do NOT hardcode this value
    # anywhere else (services/ewma.py imports this).
    EWMA_ALPHA: float = float(os.getenv("EWMA_ALPHA", "0.3"))

    # A report older than this many minutes is considered STALE and must
    # not influence prediction.
    MAX_REPORT_AGE_MINUTES: int = int(os.getenv("MAX_REPORT_AGE_MINUTES", "20"))

    # Buffers used to widen the raw ETA point-estimate into a range.
    ETA_MIN_BUFFER: float = float(os.getenv("ETA_MIN_BUFFER", "0.85"))
    ETA_MAX_BUFFER: float = float(os.getenv("ETA_MAX_BUFFER", "1.20"))

    # Minimum number of validated observations required before we trust
    # a computed service rate.
    MIN_OBSERVATIONS_FOR_RATE: int = int(os.getenv("MIN_OBSERVATIONS_FOR_RATE", "3"))

    # --- P1 owned concern; included here only as a safe fallback default ---
    DEFAULT_GEOFENCE_RADIUS_M: int = int(os.getenv("DEFAULT_GEOFENCE_RADIUS_M", "500"))

    # --- Database ---
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", "postgresql+psycopg2://qsense:qsense@localhost:5432/qsense"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
