"""
INTEGRATION NOTE: these tests originally ran against
app.main_role4_standalone (a standalone app mounting only Role 4's two
routers over the interface stubs). That file has been deleted — this
now exercises the same contract against the merged app, using the
shared `client`/`seeded_db` fixtures (real Centre/Service data, real
Role 2 engine). Assertions about response *shape* are unchanged; a few
tests were adjusted where the real (non-stubbed) engine's behavior
differs from the stub's hardcoded fixture (e.g. "no data yet" now
legitimately returns UNKNOWN/INSUFFICIENT_DATA rather than the stub's
fixed dummy numbers).
"""


def test_trend_returns_shared_contract_fields(client, seeded_db):
    resp = client.get("/api/v1/trend/centre_001/aadhaar_new")
    assert resp.status_code == 200
    data = resp.json()
    for field in [
        "centre_id",
        "service_id",
        "current_wait_min",
        "current_wait_max",
        "projection_30_min",
        "projection_60_min",
        "trend",
        "recommendation",
        "confidence",
    ]:
        assert field in data


def test_trend_uses_only_allowed_enum_values(client, seeded_db):
    resp = client.get("/api/v1/trend/centre_001/aadhaar_new")
    data = resp.json()
    assert data["trend"] in {"INCREASING", "DECREASING", "STABLE", "UNKNOWN"}
    assert data["recommendation"] in {
        "GO_NOW",
        "WAIT_AND_GO_LATER",
        "CONSIDER_ANOTHER_CENTRE",
        "HIGH_WAIT_WARNING",
        "INSUFFICIENT_DATA",
    }


def test_trend_with_no_queue_state_is_insufficient_data(client, seeded_db):
    # No reports have been submitted yet for this centre+service -> no
    # queue_states row exists -> Scenario B must say so honestly rather
    # than inventing numbers (this is the case the old hardcoded
    # assumed_queue_length=12 stub could never actually exercise).
    resp = client.get("/api/v1/trend/centre_001/aadhaar_new")
    assert resp.status_code == 200
    data = resp.json()
    assert data["trend"] == "UNKNOWN"
    assert data["recommendation"] == "INSUFFICIENT_DATA"


def test_trend_centre_not_found(client, seeded_db):
    resp = client.get("/api/v1/trend/centre_999/aadhaar_new")
    assert resp.status_code == 404
    assert resp.json()["error"]["code"] == "CENTRE_NOT_FOUND"


def test_trend_reflects_real_queue_state_after_reports(client, seeded_db):
    from datetime import datetime, timedelta

    def submit(current_token, minutes_ago):
        return client.post(
            "/api/v1/reports",
            json={
                "centre_id": "centre_001",
                "service_id": "aadhaar_new",
                "current_token": current_token,
                "user_token": current_token + 20,
                "latitude": 28.5675,
                "longitude": 77.3220,
                "timestamp": (datetime.utcnow() - timedelta(minutes=minutes_ago)).isoformat(),
                "queue_length": 15,
            },
        )

    submit(120, minutes_ago=5)
    submit(135, minutes_ago=0)

    resp = client.get("/api/v1/trend/centre_001/aadhaar_new")
    assert resp.status_code == 200
    data = resp.json()
    # Now that queue_states has a real row (service_rate ~3 tokens/min,
    # queue_length=15), current_wait should be a real positive estimate,
    # not the old hardcoded assumed_queue_length=12 placeholder value.
    assert data["current_wait_min"] > 0
    assert data["current_wait_min"] <= data["current_wait_max"]


def test_compare_returns_shared_contract_fields(client, seeded_db):
    resp = client.get(
        "/api/v1/compare",
        params={"service_id": "aadhaar_new", "latitude": 28.567, "longitude": 77.321},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["service_id"] == "aadhaar_new"
    assert "recommended_centre_id" in data
    assert isinstance(data["results"], list)
    if data["results"]:
        first = data["results"][0]
        for field in [
            "centre_id",
            "centre_name",
            "distance_km",
            "estimated_wait_min",
            "estimated_wait_max",
            "trend",
            "confidence",
        ]:
            assert field in first


def test_compare_recommended_centre_is_among_results(client, seeded_db):
    resp = client.get(
        "/api/v1/compare",
        params={"service_id": "aadhaar_new", "latitude": 28.567, "longitude": 77.321},
    )
    data = resp.json()
    ids = [r["centre_id"] for r in data["results"]]
    assert data["recommended_centre_id"] in ids
