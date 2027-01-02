from datetime import datetime, timedelta


def _base_payload(**overrides):
    payload = {
        "centre_id": "centre_001",
        "service_id": "aadhaar_new",
        "current_token": 145,
        "user_token": 158,
        "latitude": 28.5675,   # inside the 500m geofence
        "longitude": 77.3220,
        "timestamp": datetime.utcnow().isoformat(),
        "queue_length": 13,
    }
    payload.update(overrides)
    return payload


def test_valid_report_returns_valid_status(client):
    response = client.post("/api/v1/reports", json=_base_payload())
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "VALID"
    assert body["report_id"].startswith("report_")


def test_report_outside_geofence_is_invalid_location(client):
    payload = _base_payload(latitude=29.9999, longitude=79.9999)  # far away
    response = client.post("/api/v1/reports", json=payload)
    assert response.status_code == 200
    assert response.json()["status"] == "INVALID_LOCATION"


def test_negative_token_is_invalid_token(client):
    payload = _base_payload(current_token=-5)
    response = client.post("/api/v1/reports", json=payload)
    assert response.json()["status"] == "INVALID_TOKEN"


def test_user_token_behind_current_token_is_invalid(client):
    payload = _base_payload(current_token=200, user_token=150)
    response = client.post("/api/v1/reports", json=payload)
    assert response.json()["status"] == "INVALID_TOKEN"


def test_stale_report_is_marked_stale(client):
    old_timestamp = (datetime.utcnow() - timedelta(minutes=60)).isoformat()
    payload = _base_payload(timestamp=old_timestamp)
    response = client.post("/api/v1/reports", json=payload)
    assert response.json()["status"] == "STALE"


def test_large_token_jump_is_flagged(client):
    client.post("/api/v1/reports", json=_base_payload(current_token=100, user_token=110))
    payload = _base_payload(current_token=500, user_token=510)  # jump of 400
    response = client.post("/api/v1/reports", json=payload)
    assert response.json()["status"] == "FLAGGED"


def test_duplicate_report_after_valid_one(client):
    payload = _base_payload(current_token=100, user_token=110)
    first = client.post("/api/v1/reports", json=payload)
    assert first.json()["status"] == "VALID"

    duplicate_payload = _base_payload(
        current_token=100, user_token=110, timestamp=datetime.utcnow().isoformat()
    )
    second = client.post("/api/v1/reports", json=duplicate_payload)
    assert second.json()["status"] == "DUPLICATE"
