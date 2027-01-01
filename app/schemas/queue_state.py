"""
Schema for GET /api/v1/queue-state/{centre_id}/{service_id}

NEW 2026-08-23: added so the mobile app can pre-fill the "number on the
board right now" field on TokenEntryScreen with the most recently
reported current_token for that centre+service, instead of always
starting blank. All fields except centre_id/service_id are nullable —
a pair with no VALID reports yet legitimately has nothing to report,
and the frontend treats that as "leave the field blank, same as today."
"""
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class QueueStateResponse(BaseModel):
    centre_id: str
    service_id: str
    current_token: Optional[int] = None
    queue_length: Optional[int] = None
    updated_at: Optional[datetime] = None