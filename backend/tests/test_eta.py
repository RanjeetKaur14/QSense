from datetime import datetime, timedelta


def _submit_valid_report(client, current_token, user_token, minutes_ago=0):
    payload = {
        "centre_id": "centre_001",
        "service_id": "aadhaar_new",
        "current_token": current_token,
        "user_token": user_token,
        "latitude": 28.5675,
        "longitude": 77.3220,
        "timestamp": (datetime.utcnow() - timedelta(minutes=minutes_ago)).isoformat(),
        "queue_length": 10,
    }
    return client.post("/api/v1/reports", json=payload)


def test_eta_with_no_data_returns_404_no_queue_data(client):
    response = client.get(
        "/api/v1/eta/centre_001/aadhaar_new",
        params={"current_token": 145, "user_token": 158},
    )
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "NO_QUEUE_DATA"


def test_eta_returns_range_after_valid_observations(client):
    # Two valid reports 5 minutes apart, 15 tokens processed -> 3 tokens/min
    _submit_valid_report(client, current_token=120, user_token=200, minutes_ago=5)
    _submit_valid_report(client, current_token=135, user_token=200, minutes_ago=0)

    response = client.get(
        "/api/v1/eta/centre_001/aadhaar_new",
        params={"current_token": 135, "user_token": 158 + 30},  # arbitrary user token ahead
    )
    assert response.status_code == 200
    body = response.json()

    assert body["centre_id"] == "centre_001"
    assert body["service_id"] == "aadhaar_new"
    assert body["trend"] in {"INCREASING", "DECREASING", "STABLE", "UNKNOWN"}
    assert body["estimated_wait_min"] <= body["estimated_wait_max"]
    assert 0 <= body["confidence"] <= 1


def test_eta_response_shape_matches_contract(client):
    _submit_valid_report(client, current_token=120, user_token=200, minutes_ago=5)
    _submit_valid_report(client, current_token=135, user_token=200, minutes_ago=0)

    response = client.get(
        "/api/v1/eta/centre_001/aadhaar_new",
        params={"current_token": 145, "user_token": 158},
    )
    body = response.json()
    expected_keys = {
        "centre_id",
        "service_id",
        "current_token",
        "user_token",
        "estimated_wait_min",
        "estimated_wait_max",
        "trend",
        "confidence",
        "updated_at",
    }
    assert expected_keys.issubset(body.keys())
