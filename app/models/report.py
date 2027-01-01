"""
P2-owned table: reports

A citizen-submitted queue observation. See master spec section 13
(fields) and section 15 (allowed status values).
"""

from sqlalchemy import Column, String, Integer, Float, DateTime, Enum
import enum

from app.db.base import Base


class ReportStatus(str, enum.Enum):
    VALID = "VALID"
    INVALID_LOCATION = "INVALID_LOCATION"
    INVALID_TOKEN = "INVALID_TOKEN"
    DUPLICATE = "DUPLICATE"
    STALE = "STALE"
    FLAGGED = "FLAGGED"


class Report(Base):
    __tablename__ = "reports"

    report_id = Column(String, primary_key=True)  # format: report_001
    centre_id = Column(String, nullable=False, index=True)
    service_id = Column(String, nullable=False, index=True)

    current_token = Column(Integer, nullable=False)
    user_token = Column(Integer, nullable=False)

    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    timestamp = Column(DateTime, nullable=False)

    # Optional fields (spec section 13)
    queue_length = Column(Integer, nullable=True)
    reported_wait_min = Column(Integer, nullable=True)
    reported_wait_max = Column(Integer, nullable=True)

    status = Column(Enum(ReportStatus), nullable=False, default=ReportStatus.VALID)

    def __repr__(self) -> str:
        return f"<Report {self.report_id} {self.centre_id}/{self.service_id} status={self.status}>"
