"""
Shared SQLAlchemy declarative base.

INTEGRATION NOTE: taken from Role 2's scaffold verbatim. Role 1 assumed
this file would exist and imports `from app.db.base import Base` — that
import now resolves correctly for both Role 1's and Role 2's models.
"""

from sqlalchemy.orm import declarative_base

Base = declarative_base()
