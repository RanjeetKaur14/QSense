"""
P2-owned table: queue_states

Current live state for a given centre_id + service_id pair.
See master spec section 16.
"""

from sqlalchemy import Column, String, Integer, Float, DateTime, Enum
import enum

from app.db.base import Base


class TrendValue(str, enum.Enum):
    INCREASING = "INCREASING"
    DECREASING = "DECREASING"
    STABLE = "STABLE"
    UNKNOWN = "UNKNOWN"


class QueueState(Base):
    __tablename__ = "queue_states"

    # Composite natural key: centre_id + service_id
    centre_id = Column(String, primary_key=True)
    service_id = Column(String, primary_key=True)

    current_token = Column(Integer, nullable=True)
    queue_length = Column(Integer, nullable=True)
    service_rate = Column(Float, nullable=True)  # tokens/minute, EWMA-smoothed
    trend = Column(Enum(TrendValue), nullable=False, default=TrendValue.UNKNOWN)
    updated_at = Column(DateTime, nullable=False)

    def __repr__(self) -> str:
        return f"<QueueState {self.centre_id}/{self.service_id} rate={self.service_rate} trend={self.trend}>"
