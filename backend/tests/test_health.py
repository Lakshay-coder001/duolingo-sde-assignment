"""Stage 1 tests for `/health` and local CORS."""

from fastapi.testclient import TestClient


def test_health_returns_ok_when_database_is_reachable(client: TestClient) -> None:
    """`GET /health` must report both app and SQLite readiness."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


def test_health_allows_local_frontend_origin(client: TestClient) -> None:
    """CORS must allow the local Next.js origin configured for development."""
    response = client.get("/health", headers={"Origin": "http://localhost:3000"})
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:3000"
