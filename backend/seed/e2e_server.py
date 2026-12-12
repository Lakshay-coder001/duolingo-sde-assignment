"""CLI: prepare the E2E database, then serve FastAPI on the Playwright port."""

from __future__ import annotations

import os

import uvicorn

from seed.e2e_database import E2E_DATABASE_URL, prepare_e2e_database

E2E_API_HOST = "127.0.0.1"
E2E_API_PORT = 8010


def main() -> None:
    """Boot an isolated FastAPI process for Playwright.

    The demo `duolingo.db` file is never opened. One worker matches production.
    """
    os.environ["DATABASE_URL"] = E2E_DATABASE_URL
    prepare_e2e_database()
    uvicorn.run(
        "app.main:app",
        host=E2E_API_HOST,
        port=E2E_API_PORT,
        workers=1,
        reload=False,
    )


if __name__ == "__main__":
    main()
