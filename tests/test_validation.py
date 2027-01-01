"""
INTEGRATION NOTE: the two geofence tests below originally imported
app.integrations.geofence_placeholder.check_user_within_geofence, a
Role-2-owned stand-in with signature (user_lat, user_lon, centre_lat,
centre_lon, radius_m) -> bool. That placeholder module has been deleted
as part of integration (audit Fix 3) — Role 1's real
app.services.geofence.check_user_within_geofence(db, centre, lat, lon)
-> GeofenceResult is now the one authoritative implementation, and these
tests were rewritten to call it (using the `seeded_db` fixture and a
real seeded Centre row) instead. The service-rate/EWMA tests are
unchanged.
"""
from datetime import datetime, timedelta

from app.services.service_rate import calculate_service_rate
from app.services.ewma import update_ewma
from app.services.geofence import check_user_within_geofence


def test_calculate_service_rate_basic_case():
    now = datetime.utcnow()
    observations = [
        (now, 120),
        (now + timedelta(minutes=5), 135),
    ]
    rate = calculate_service_rate(observations)
    assert rate == 3.0  # 15 tokens / 5 minutes


def test_calculate_service_rate_insufficient_observations():
    assert calculate_service_rate([(datetime.utcnow(), 100)]) is None


def test_calculate_service_rate_zero_or_negative_delta_returns_none():
    now = datetime.utcnow()
    # token count went backwards (counter reset) -> unreliable, return None
    observations = [(now, 150), (now + timedelta(minutes=5), 140)]
    assert calculate_service_rate(observations) is None


def test_update_ewma_first_observation_returns_current_rate():
    result = update_ewma(current_rate=3.0, previous_smoothed_rate=None)
    assert result == 3.0


def test_update_ewma_smooths_toward_current_rate():
    # alpha=0.3: new = 0.3*4.0 + 0.7*2.0 = 2.6
    result = update_ewma(current_rate=4.0, previous_smoothed_rate=2.0, alpha=0.3)
    assert round(result, 2) == 2.6


def test_geofence_inside_radius_is_valid(seeded_db):
    from app.models.centre import Centre

    centre = seeded_db.query(Centre).filter_by(centre_id="centre_001").first()
    # Point ~50m from Sector 18 Aadhaar Centre, well within 500m radius
    result = check_user_within_geofence(seeded_db, centre, 28.5675, 77.3220)
    assert result.location_valid is True


def test_geofence_outside_radius_is_invalid(seeded_db):
    from app.models.centre import Centre

    centre = seeded_db.query(Centre).filter_by(centre_id="centre_001").first()
    result = check_user_within_geofence(seeded_db, centre, 29.9999, 79.9999)
    assert result.location_valid is False
