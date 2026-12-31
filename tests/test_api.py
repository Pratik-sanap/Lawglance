from fastapi.testclient import TestClient

from backend.main import app


client = TestClient(app)
FAKE_LABEL = "FAKE / DEMO"


def assert_string_fields(body, field_names):
    assert all(isinstance(body[field], str) for field in field_names)


def assert_citation_fields(citation):
    assert set(citation) == {"document_id", "title", "section", "passage"}
    assert_string_fields(
        citation,
        {"document_id", "title", "section", "passage"},
    )


def test_health_endpoint_matches_context():
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"ok": True}
    assert response.headers["x-lawglance-data-label"] == FAKE_LABEL


def test_chat_endpoint_matches_context():
    response = client.post("/api/chat", json={"question": "Demo question"})

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"status", "answer", "citations"}
    assert body["status"] in {"answered", "unsupported", "retrieval_only"}
    assert isinstance(body["answer"], str)
    assert isinstance(body["citations"], list)
    assert body["citations"]
    for citation in body["citations"]:
        assert_citation_fields(citation)


def test_search_endpoint_matches_context():
    response = client.get(
        "/api/search",
        params={"q": "case", "kind": "case", "year": 0},
    )

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"results"}
    assert isinstance(body["results"], list)
    assert body["results"]
    for result in body["results"]:
        assert set(result) == {"id", "title", "kind", "year", "snippet"}
        assert_string_fields(result, {"id", "title", "snippet"})
        assert result["kind"] in {"act", "case"}
        assert type(result["year"]) is int


def test_document_list_endpoint_matches_context():
    response = client.get("/api/documents")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"documents"}
    assert isinstance(body["documents"], list)
    assert body["documents"]
    for document in body["documents"]:
        assert set(document) == {"id", "title", "kind", "year", "source_url"}
        assert_string_fields(document, {"id", "title", "source_url"})
        assert document["kind"] in {"act", "case"}
        assert type(document["year"]) is int


def test_document_detail_endpoint_matches_context():
    response = client.get("/api/documents/FAKE-CASE-001")

    assert response.status_code == 200
    document = response.json()
    assert set(document) == {
        "id",
        "title",
        "kind",
        "year",
        "source_url",
        "text",
    }
    assert_string_fields(document, {"id", "title", "source_url", "text"})
    assert document["kind"] in {"act", "case"}
    assert type(document["year"]) is int


def test_stats_endpoint_matches_context():
    response = client.get("/api/stats")

    assert response.status_code == 200
    stats = response.json()
    assert set(stats) == {"acts", "cases"}
    assert type(stats["acts"]) is int
    assert type(stats["cases"]) is int


def test_agreement_review_endpoint_matches_context():
    response = client.post(
        "/api/agreements/review",
        files={"document": ("sample.pdf", b"%PDF-FAKE", "application/pdf")},
    )

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"findings"}
    assert isinstance(body["findings"], list)
    assert body["findings"]
    for finding in body["findings"]:
        assert set(finding) == {"clause", "concern", "severity", "citations"}
        assert_string_fields(finding, {"clause", "concern"})
        assert finding["severity"] in {"low", "medium", "high", "unchecked"}
        assert isinstance(finding["citations"], list)
        for citation in finding["citations"]:
            assert_citation_fields(citation)


def test_lawyer_registration_endpoint_matches_context():
    response = client.post(
        "/api/lawyers",
        json={
            "name": "Demo User",
            "email": "demo@example.com",
            "city": "Demo City",
            "practice_area": "Demo",
            "bar_enrolment_no": "FAKE-000",
        },
    )

    assert response.status_code == 200
    registration = response.json()
    assert set(registration) == {"id", "status"}
    assert_string_fields(registration, {"id", "status"})
    assert registration["status"] == "unverified"


def test_errors_use_documented_shape():
    response = client.get("/api/documents/not-a-document")

    assert response.status_code == 404
    assert set(response.json()) == {"error"}
    assert isinstance(response.json()["error"], str)


def test_cors_allows_local_frontend_origin():
    origin = "http://localhost:5500"
    response = client.options(
        "/api/health",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == origin
