"""Health-check response schemas."""

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Readiness payload returned by `GET /health`."""

    status: str = Field(description="Application process status.")
    database: str = Field(description="SQLite connectivity status.")
