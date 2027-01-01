from app.db.base import Base
from app.db.session import engine

# Import every model so SQLAlchemy registers all tables
from app.models.centre import Centre
from app.models.service import Service
from app.models.report import Report
from app.models.queue_state import QueueState
from app.models.prediction_history import PredictionHistory


def init_db():
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully.")


if __name__ == "__main__":
    init_db()