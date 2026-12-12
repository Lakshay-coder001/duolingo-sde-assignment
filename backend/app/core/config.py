"""Environment-backed application settings."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed runtime configuration loaded from environment variables and `.env`.

    Secrets stay in `.env` (gitignored). Only `.env.example` is committed.
    """

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "sqlite:///./data/duolingo.db"
    cors_origins: str = "http://localhost:3000"
    app_timezone: str = "UTC"

    def cors_origin_list(self) -> list[str]:
        """Return explicit CORS origins parsed from `CORS_ORIGINS`.

        Returns:
            A list of origin strings with empty entries removed.
        """
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Return a cached Settings instance for the process lifetime."""
    return Settings()
