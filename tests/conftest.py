"""
Merged test fixtures.

INTEGRATION NOTE: Role 1's tests expected a `seeded_db` fixture (seeded
via app.db.seed_centres.seed(db)) plus a `client` fixture — no
conftest.py was shipped with Role 1's ZIP. Role 2's tests expected a
`client` fixture that monkeypatches away `_lookup_centre`/
`_lookup_service` stubs, since those stubs no longer exist post-
integration (see app/services/lookups.py) — `client` now seeds real
Centre/Service rows via Role 1's seed data instead of monkeypatching.
Both roles' tests are satisfied by the single set of fixtures below.
"""

from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.db.seed_centres import seed

# Import all models so Base.metadata knows about every table before
# create_all is called.
from app.models import centre, service, report, queue_state, prediction_history  # noqa: F401

# INTEGRATION NOTE (test-environment only): GeoAlchemy2 attaches an
# `after_create` DDL event listener for any Geography/Geometry column
# that tries to run SpatiaLite's `CreateSpatialIndex()` SQL function
# whenever the owning table is created on a SQLite engine — regardless
# of the `.with_variant(Text, "sqlite")` already applied to the column
# itself in app/models/centre.py. There is no real PostGIS or SpatiaLite
# instance available in this environment (see the integration audit),
# so that function does not exist on the plain sqlite3 driver and
# create_all() fails outright. This patches GeoAlchemy2's own SQLite
# admin hook to a no-op for the test suite only — it does not touch
# Role 1's model or any production code path, and has no effect at all
# when running against a real Postgres/PostGIS database.
import geoalchemy2.admin.dialects.sqlite as _ga2_sqlite_admin

_ga2_sqlite_admin.create_spatial_index = lambda bind, table, col: None


TEST_DATABASE_URL = "sqlite:///:memory:"


@pytest.fixture()
def db_session():
    engine = create_engine(
        TEST_DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=engine)

    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture()
def seeded_db(db_session):
    seed(db_session)
    return db_session


@pytest.fixture()
def fake_centre():
    # Sector 18 Aadhaar Centre from the master spec's own example.
    return SimpleNamespace(
        centre_id="centre_001",
        latitude=28.5672,
        longitude=77.3219,
        geofence_radius_m=500,
        is_active=True,
    )


@pytest.fixture()
def fake_service():
    return SimpleNamespace(
        service_id="aadhaar_new",
        centre_id="centre_001",
        is_active=True,
        estimated_processing_time_min=20,
        estimated_processing_time_max=40,
    )


@pytest.fixture()
def client(seeded_db):
    """
    Real end-to-end TestClient: uses the actual seeded centres_001/
    aadhaar_new data (via app.db.seed_centres) and the real lookup
    functions (app.services.lookups) rather than monkeypatched stubs,
    since those stubs were removed during integration.
    """

    def override_get_db():
        try:
            yield seeded_db
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
