"""FastAPI application factory and CORS wiring."""

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import get_settings
from app.routers.courses import router as courses_router
from app.routers.health import router as health_router
from app.routers.leaderboard import router as leaderboard_router
from app.routers.lessons import router as lessons_router
from app.routers.me import router as me_router
from app.routers.sessions import router as sessions_router


def create_app() -> FastAPI:
    """Build the FastAPI app with explicit CORS origins and versioned routers.

    Returns:
        A configured FastAPI application.
    """
    settings = get_settings()
    application = FastAPI(
        title="MTSDuolingo API",
        version="0.1.0",
        description="Backend for the MTSDuolingo learning experience.",
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list(),
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    application.include_router(health_router)
    application.include_router(courses_router)
    application.include_router(lessons_router)
    application.include_router(me_router)
    application.include_router(leaderboard_router)
    application.include_router(sessions_router)

    @application.exception_handler(HTTPException)
    async def http_exception_handler(_request: Request, exc: HTTPException) -> JSONResponse:
        """Normalize HTTP errors to the `{ detail, code }` envelope when provided.

        Args:
            _request: Incoming request (unused).
            exc: Raised HTTPException.

        Returns:
            A JSON error response.
        """
        if isinstance(exc.detail, dict) and "detail" in exc.detail and "code" in exc.detail:
            return JSONResponse(status_code=exc.status_code, content=exc.detail)
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": str(exc.detail), "code": "HTTP_ERROR"},
        )

    return application


app = create_app()
