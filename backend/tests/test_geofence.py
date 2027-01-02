"""
Unit tests for the reusable geofence function that Role 2 imports.
"""
from app.services.geofence import check_user_within_geofence


def test_point_inside_geofence_is_valid(seeded_db):
    from app.models.centre import Centre

    centre = seeded_db.query(Centre).filter_by(centre_id="centre_001").first()
    # A few meters from centre_001's stored coordinates
    result = check_user_within_geofence(seeded_db, centre, 28.5673, 77.3220)
    assert result.location_valid is True
    assert result.distance_m < centre.geofence_radius_m


def test_point_outside_geofence_is_invalid(seeded_db):
    from app.models.centre import Centre

    centre = seeded_db.query(Centre).filter_by(centre_id="centre_001").first()
    # Far away point (Sector 62, ~6km from Sector 18)
    result = check_user_within_geofence(seeded_db, centre, 28.6280, 77.3649)
    assert result.location_valid is False
    assert result.distance_m > centre.geofence_radius_m
