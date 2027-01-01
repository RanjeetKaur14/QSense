"""
P2-owned table: prediction_history

Logs every prediction so accuracy can be evaluated later.
See master spec section 32.
"""

from sqlalchemy import Column, String, Integer, Float, DateTime, Enum

from app.db.base import Base
from app.models.queue_state import TrendValue


class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    prediction_id = Column(String, primary_key=True)  # format: prediction_001
    centre_id = Column(String, nullable=False, index=True)
    service_id = Column(String, nullable=False, index=True)
    timestamp = Column(DateTime, nullable=False)

    current_token = Column(Integer, nullable=True)
    service_rate = Column(Float, nullable=True)

    estimated_wait_min = Column(Integer, nullable=False)
    estimated_wait_max = Column(Integer, nullable=False)
    trend = Column(Enum(TrendValue), nullable=False)
    confidence = Column(Float, nullable=False)

    def __repr__(self) -> str:
        return f"<PredictionHistory {self.prediction_id} {self.centre_id}/{self.service_id}>"
