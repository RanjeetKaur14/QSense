"""
Tests for GET /api/v1/queue-state/{centre_id}/{service_id} — new
endpoint added to support pre-filling TokenEntryScreen's "current
token" field on the frontend.
"""
from datetime import datetime, timedelta, timezone


def test_queue_state_with_no_reports_returns_nulls_not_error(client, seeded_db):
    resp = client.get("/api/v1/queue-state/centre_001/aadhaar_new")
    assert resp.status_code == 200
    body = resp.json()
    assert body["centre_id"] == "centre_001"
    assert body["service_id"] == "aadhaar_new"
    assert body["current_token"] is None
    assert body["queue_length"] is None
    assert body["updated_at"] is None


def test_queue_state_reflects_last_valid_report(client, seeded_db):
    client.post(
        "/api/v1/reports",
        json={
            "centre_id": "centre_001",
            "service_id": "aadhaar_new",
            "current_token": 120,
            "user_token": 140,
            "latitude": 28.5675,
            "longitude": 77.3220,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "queue_length": 9,
        },
    )
    resp = client.get("/api/v1/queue-state/centre_001/aadhaar_new")
    assert resp.status_code == 200
    body = resp.json()
    assert body["current_token"] == 120
    assert body["queue_length"] == 9
    assert body["updated_at"] is not None


def test_queue_state_unknown_centre_is_404(client, seeded_db):
    resp = client.get("/api/v1/queue-state/centre_999/aadhaar_new")
    assert resp.status_code == 404
    assert resp.json()["error"]["code"] == "CENTRE_NOT_FOUND"


def test_queue_state_unknown_service_is_404(client, seeded_db):
    resp = client.get("/api/v1/queue-state/centre_001/does_not_exist")
    assert resp.status_code == 404
    assert resp.json()["error"]["code"] == "SERVICE_NOT_FOUND"
