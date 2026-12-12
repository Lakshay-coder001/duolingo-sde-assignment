"""Lesson session lifecycle routes."""

from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies import get_current_user, get_request_utc_now
from app.models import User
from app.schemas.session import (
    AbandonSessionResponse,
    AnswerResponse,
    CompleteSessionResponse,
    CreateSessionRequest,
    SessionResponse,
    SubmitAnswerRequest,
)
from app.services.session_service import (
    abandon_session,
    complete_session,
    create_or_resume_session,
    get_session,
    submit_answer,
)

router = APIRouter(prefix="/api/v1", tags=["sessions"])


@router.post("/sessions", response_model=SessionResponse)
def start_session(
    payload: CreateSessionRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> SessionResponse:
    """Start or resume a lesson session after unlock, hearts, and exercise-count checks.

    Args:
        payload: Lesson id to open.
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        Session state plus sanitized exercises and prior attempts.
    """
    return create_or_resume_session(session, current_user, payload.lesson_id, now_utc)


@router.get("/sessions/{session_id}", response_model=SessionResponse)
def read_session(
    session_id: int,
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> SessionResponse:
    """Return an owned session, sanitized exercises, and recorded attempts.

    Args:
        session_id: Session primary key.
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        Current session payload without answer keys.
    """
    return get_session(session, current_user, session_id, now_utc)


@router.post("/sessions/{session_id}/answers", response_model=AnswerResponse)
def answer_session(
    session_id: int,
    payload: SubmitAnswerRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> AnswerResponse:
    """Evaluate one exercise answer with request-id idempotency.

    Args:
        session_id: Session primary key.
        payload: Exercise id, request id, and submitted answer.
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        Correctness, hearts, and updated session counters.
    """
    return submit_answer(
        session,
        current_user,
        session_id,
        payload.exercise_id,
        payload.request_id,
        payload.answer,
        now_utc,
    )


@router.post("/sessions/{session_id}/complete", response_model=CompleteSessionResponse)
def finish_session(
    session_id: int,
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> CompleteSessionResponse:
    """Award XP once after every exercise in the lesson has been answered.

    Args:
        session_id: Session primary key.
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        Completion summary for the Lesson Complete modal.
    """
    return complete_session(session, current_user, session_id, now_utc)


@router.post("/sessions/{session_id}/abandon", response_model=AbandonSessionResponse)
def quit_session(
    session_id: int,
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> AbandonSessionResponse:
    """Mark an in-progress session as abandoned after the quit confirmation.

    Args:
        session_id: Session primary key.
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.

    Returns:
        The abandoned session status.
    """
    return abandon_session(session, current_user, session_id)
