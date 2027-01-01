"""
Tests for centre endpoints — owned by Role 1.

INTEGRATION NOTE: the two `resp.json()["detail"]["error"]["code"]`
assertions were changed to `resp.json()["error"]["code"]` — Role 1's
original tests asserted FastAPI's default (unflattened) error shape,
which the master spec does not actually match (see main.py's Fix 9
exception handler). Everything else is unchanged from Role 1's tests.
"""


def test_list_centres_returns_active_only(client, seeded_db):
    resp = client.get("/api/v1/centres")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 3
    assert all(c["is_active"] for c in data)
    ids = {c["centre_id"] for c in data}
    assert "centre_001" in ids


def test_get_centre_by_id(client, seeded_db):
    resp = client.get("/api/v1/centres/centre_001")
    assert resp.status_code == 200
    data = resp.json()
    assert data["centre_id"] == "centre_001"
    assert data["centre_type"] == "AADHAAR"
    assert "services" in data
    assert any(s["service_id"] == "aadhaar_new" for s in data["services"])


def test_get_centre_not_found(client, seeded_db):
    resp = client.get("/api/v1/centres/centre_999")
    assert resp.status_code == 404
    assert resp.json()["error"]["code"] == "CENTRE_NOT_FOUND"


def test_nearby_centres_returns_distance_km(client, seeded_db):
    # Point close to centre_001 (Sector 18, Noida)
    resp = client.get("/api/v1/centres/nearby", params={"latitude": 28.5675, "longitude": 77.3220})
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) >= 1
    assert "distance_km" in data[0]
    # results sorted nearest-first
    distances = [c["distance_km"] for c in data]
    assert distances == sorted(distances)


def test_nearby_centres_respects_radius(client, seeded_db):
    resp = client.get(
        "/api/v1/centres/nearby",
        params={"latitude": 28.5675, "longitude": 77.3220, "radius_km": 0.01},
    )
    assert resp.status_code == 200
    # Very tight radius should exclude far-away centres like RTO/Passport
    assert len(resp.json()) <= 1
