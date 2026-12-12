"""Helpers that raise the consistent `{ detail, code }` API error envelope."""

from typing import NoReturn

from fastapi import HTTPException


def raise_api_error(status_code: int, detail: str, code: str) -> NoReturn:
    """Raise an HTTPException whose detail is the project error envelope.

    Args:
        status_code: HTTP status to return.
        detail: Human-readable error message.
        code: Stable machine-readable error code.

    Raises:
        HTTPException: Always raised with the envelope payload.
    """
    raise HTTPException(status_code=status_code, detail={"detail": detail, "code": code})
