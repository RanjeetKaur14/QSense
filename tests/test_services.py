def test_get_service_by_id(client, seeded_db):
    resp = client.get("/api/v1/services/aadhaar_new")
    assert resp.status_code == 200
    data = resp.json()
    assert data["service_id"] == "aadhaar_new"
    assert data["centre_id"] == "centre_001"
    assert isinstance(data["required_documents"], list)
    assert data["estimated_processing_time_min"] <= data["estimated_processing_time_max"]


def test_get_service_not_found(client, seeded_db):
    resp = client.get("/api/v1/services/does_not_exist")
    assert resp.status_code == 404
    assert resp.json()["error"]["code"] == "SERVICE_NOT_FOUND"
