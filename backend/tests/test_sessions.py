"""Stage 5 session API tests for start, answers, completion, and failure."""

from typing import Any

from app.db.session import create_sqlite_engine
from app.models import Exercise, Lesson, LessonSession, Skill, User, UserStats
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker


def _submitted_correct_answer(exercise: Exercise) -> dict[str, Any]:
    """Build a submitted payload from the persisted answer key."""
    correct = exercise.correct_answer_json
    if exercise.exercise_type == "multiple_choice":
        return {"choice_id": correct["choice_id"]}
    if exercise.exercise_type == "translate":
        return {"tokens": list(correct["accepted_tokens"][0])}
    if exercise.exercise_type == "match_pairs":
        return {"pairs": dict(correct["pairs"])}
    if exercise.exercise_type == "fill_blank":
        return {"answer": correct["answer"]}
    return {"text": correct["accepted_answers"][0]}


def _answers_for_exercises(
    migrated_database_url: str, exercises: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    """Load correct submitted answers for a sanitized session exercise list."""
    engine = create_sqlite_engine(migrated_database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        answers: list[dict[str, Any]] = []
        for exercise_payload in exercises:
            exercise = db.get(Exercise, exercise_payload["id"])
            assert exercise is not None
            answers.append(_submitted_correct_answer(exercise))
        return answers
    finally:
        db.close()
        engine.dispose()


def _correct_display_for_exercise(migrated_database_url: str, exercise_id: int) -> str:
    """Return the multiple-choice display text for a wrong-answer assertion."""
    engine = create_sqlite_engine(migrated_database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        exercise = db.get(Exercise, exercise_id)
        assert exercise is not None
        options = exercise.options_json or {}
        choice_id = exercise.correct_answer_json["choice_id"]
        for choice in options.get("choices", []):
            if choice["id"] == choice_id:
                return str(choice["text"])
        return str(choice_id)
    finally:
        db.close()
        engine.dispose()


def _assert_no_answer_keys(payload: Any) -> None:
    """Fail if any nested object exposes `correct_answer_json`."""
    if isinstance(payload, dict):
        assert "correct_answer_json" not in payload
        for value in payload.values():
            _assert_no_answer_keys(value)
    elif isinstance(payload, list):
        for item in payload:
            _assert_no_answer_keys(item)


def _path_skills(client: TestClient) -> list[dict[str, Any]]:
    """Flatten seeded path skills in unit order."""
    courses = client.get("/api/v1/courses").json()["courses"]
    path = client.get(f"/api/v1/courses/{courses[0]['id']}/path").json()
    skills: list[dict[str, Any]] = []
    for unit in path["units"]:
        skills.extend(unit["skills"])
    return skills


def _open_session(client: TestClient, lesson_id: int) -> dict[str, Any]:
    """Start a session and assert the sanitized payload."""
    response = client.post("/api/v1/sessions", json={"lesson_id": lesson_id})
    assert response.status_code == 200
    body = response.json()
    _assert_no_answer_keys(body)
    assert "correct_answer_json" not in response.text
    assert all(exercise["explanation"] is None for exercise in body["exercises"])
    return body


def _answer(
    client: TestClient,
    session_id: int,
    exercise_id: int,
    request_id: str,
    answer: dict[str, Any],
) -> Any:
    """Submit one answer payload."""
    return client.post(
        f"/api/v1/sessions/{session_id}/answers",
        json={"exercise_id": exercise_id, "request_id": request_id, "answer": answer},
    )


def _complete_all_correct(
    client: TestClient, session_body: dict[str, Any], migrated_database_url: str
) -> dict[str, Any]:
    """Answer every exercise correctly using the seeded answer keys."""
    session_id = session_body["session"]["id"]
    answers = _answers_for_exercises(migrated_database_url, session_body["exercises"])
    for index, exercise in enumerate(session_body["exercises"]):
        response = _answer(
            client,
            session_id,
            exercise["id"],
            f"req-{session_id}-{index}",
            answers[index],
        )
        assert response.status_code == 200
        assert response.json()["is_correct"] is True
    complete = client.post(f"/api/v1/sessions/{session_id}/complete")
    assert complete.status_code == 200
    return complete.json()


def test_locked_session_returns_403(seeded_client: TestClient) -> None:
    """`POST /sessions` must reject a locked skill."""
    locked_lesson_id = _path_skills(seeded_client)[2]["lessons"][0]["id"]
    response = seeded_client.post("/api/v1/sessions", json={"lesson_id": locked_lesson_id})
    assert response.status_code == 403
    assert response.json()["code"] == "SKILL_LOCKED"


def test_resume_in_progress_session(seeded_client: TestClient) -> None:
    """A second start for the same lesson resumes the open session."""
    lesson_id = _path_skills(seeded_client)[1]["lessons"][0]["id"]
    first = _open_session(seeded_client, lesson_id)
    second = _open_session(seeded_client, lesson_id)
    assert first["session"]["id"] == second["session"]["id"]
    fetched = seeded_client.get(f"/api/v1/sessions/{first['session']['id']}")
    assert fetched.status_code == 200
    _assert_no_answer_keys(fetched.json())
    assert all(exercise["explanation"] is None for exercise in fetched.json()["exercises"])


def test_resume_prefers_progressed_session_over_empty_duplicate(
    seeded_client: TestClient, migrated_database_url: str
) -> None:
    """A newer empty in-progress row must not hide a session that already has answers."""
    lesson_id = _path_skills(seeded_client)[1]["lessons"][0]["id"]
    started = _open_session(seeded_client, lesson_id)
    session_id = started["session"]["id"]
    exercise = started["exercises"][0]
    answers = _answers_for_exercises(migrated_database_url, [exercise])
    answered = _answer(seeded_client, session_id, exercise["id"], "resume-dup-1", answers[0])
    assert answered.status_code == 200

    engine = create_sqlite_engine(migrated_database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        original = db.get(LessonSession, session_id)
        assert original is not None
        db.add(
            LessonSession(
                user_id=original.user_id,
                lesson_id=original.lesson_id,
                status="in_progress",
                current_exercise_index=0,
                correct_count=0,
                mistakes_count=0,
                xp_awarded=0,
                started_at=original.started_at,
            )
        )
        db.commit()
    finally:
        db.close()
        engine.dispose()

    resumed = _open_session(seeded_client, lesson_id)
    assert resumed["session"]["id"] == session_id
    assert resumed["session"]["current_exercise_index"] == 1
    assert len(resumed["attempts"]) == 1

    engine = create_sqlite_engine(migrated_database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db = factory()
    try:
        open_count = (
            db.query(LessonSession)
            .filter(
                LessonSession.lesson_id == lesson_id,
                LessonSession.status == "in_progress",
            )
            .count()
        )
        assert open_count == 1
    finally:
        db.close()
        engine.dispose()


def test_zero_hearts_blocks_session_start(
    seeded_client: TestClient, migrated_database_url: str
) -> None:
    """Starting a lesson with 0 hearts after regen returns 409."""
    engine = create_sqlite_engine(migrated_database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        stats = db.query(UserStats).join(User).filter(User.is_default.is_(True)).one()
        stats.hearts = 0
        db.commit()
    finally:
        db.close()
        engine.dispose()

    lesson_id = _path_skills(seeded_client)[1]["lessons"][0]["id"]
    response = seeded_client.post("/api/v1/sessions", json={"lesson_id": lesson_id})
    assert response.status_code == 409
    assert response.json()["code"] == "NO_HEARTS"


def test_empty_lesson_returns_422(seeded_client: TestClient, migrated_database_url: str) -> None:
    """A playable skill lesson with zero exercises is rejected with 422."""
    engine = create_sqlite_engine(migrated_database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        skill = db.query(Skill).filter(Skill.code == "unit-1-food").one()
        empty = Lesson(
            skill_id=skill.id,
            code="food-empty",
            title="Empty lesson",
            order_index=99,
            xp_reward=10,
            is_active=True,
        )
        db.add(empty)
        db.commit()
        empty_id = empty.id
    finally:
        db.close()
        engine.dispose()

    response = seeded_client.post("/api/v1/sessions", json={"lesson_id": empty_id})
    assert response.status_code == 422
    assert response.json()["code"] == "LESSON_EMPTY"


def test_all_five_types_and_heart_deduction(
    seeded_client: TestClient, migrated_database_url: str
) -> None:
    """Correct answers keep hearts; a wrong answer deducts one heart."""
    lesson_id = _path_skills(seeded_client)[1]["lessons"][0]["id"]
    body = _open_session(seeded_client, lesson_id)
    session_id = body["session"]["id"]
    hearts_before = body["session"]["hearts"]
    first = body["exercises"][0]
    wrong = _answer(seeded_client, session_id, first["id"], "wrong-1", {"choice_id": "b"})
    assert wrong.status_code == 200
    wrong_body = wrong.json()
    assert wrong_body["is_correct"] is False
    assert wrong_body["hearts_remaining"] == hearts_before - 1
    assert wrong_body["correct_answer_display"] == _correct_display_for_exercise(
        migrated_database_url, first["id"]
    )

    remaining = body["exercises"][1:]
    answers = _answers_for_exercises(migrated_database_url, body["exercises"])
    for index, exercise in enumerate(remaining, start=1):
        response = _answer(
            seeded_client,
            session_id,
            exercise["id"],
            f"ok-{index}",
            answers[index],
        )
        assert response.status_code == 200
        assert response.json()["is_correct"] is True
        assert response.json()["hearts_remaining"] == hearts_before - 1


def test_idempotent_retry_and_duplicate_exercise_conflict(seeded_client: TestClient) -> None:
    """Same request_id replays; a new request_id for the same exercise returns 409."""
    lesson_id = _path_skills(seeded_client)[1]["lessons"][0]["id"]
    body = _open_session(seeded_client, lesson_id)
    session_id = body["session"]["id"]
    exercise_id = body["exercises"][0]["id"]
    first = _answer(seeded_client, session_id, exercise_id, "same-req", {"choice_id": "b"})
    retry = _answer(seeded_client, session_id, exercise_id, "same-req", {"choice_id": "b"})
    assert first.status_code == 200
    assert retry.status_code == 200
    assert retry.json() == first.json()
    conflict = _answer(seeded_client, session_id, exercise_id, "other-req", {"choice_id": "a"})
    assert conflict.status_code == 409
    assert conflict.json()["code"] == "EXERCISE_ALREADY_ANSWERED"


def test_zero_hearts_fails_session(seeded_client: TestClient, migrated_database_url: str) -> None:
    """Dropping to 0 hearts marks the session failed and blocks `/complete`."""
    engine = create_sqlite_engine(migrated_database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        stats = db.query(UserStats).join(User).filter(User.is_default.is_(True)).one()
        stats.hearts = 1
        db.commit()
    finally:
        db.close()
        engine.dispose()

    lesson_id = _path_skills(seeded_client)[1]["lessons"][0]["id"]
    body = _open_session(seeded_client, lesson_id)
    session_id = body["session"]["id"]
    response = _answer(
        seeded_client,
        session_id,
        body["exercises"][0]["id"],
        "fail-1",
        {"choice_id": "b"},
    )
    assert response.status_code == 200
    assert response.json()["hearts_remaining"] == 0
    assert response.json()["session_status"] == "failed"
    complete = seeded_client.post(f"/api/v1/sessions/{session_id}/complete")
    assert complete.status_code == 409


def test_complete_awards_xp_once_and_rejects_incomplete(
    seeded_client: TestClient, migrated_database_url: str
) -> None:
    """Incomplete sessions cannot complete; a finished session awards XP once."""
    lesson_id = _path_skills(seeded_client)[1]["lessons"][0]["id"]
    body = _open_session(seeded_client, lesson_id)
    session_id = body["session"]["id"]
    incomplete = seeded_client.post(f"/api/v1/sessions/{session_id}/complete")
    assert incomplete.status_code == 400

    stats_before = seeded_client.get("/api/v1/me/stats").json()["total_xp"]
    summary = _complete_all_correct(seeded_client, body, migrated_database_url)
    assert summary["session_status"] == "completed"
    assert summary["xp_awarded"] == 10
    assert summary["is_replay"] is False
    assert summary["stats"]["total_xp"] == stats_before + 10

    repeat = seeded_client.post(f"/api/v1/sessions/{session_id}/complete")
    assert repeat.status_code == 200
    assert repeat.json()["xp_awarded"] == 10
    assert seeded_client.get("/api/v1/me/stats").json()["total_xp"] == stats_before + 10


def test_replay_awards_five_xp(seeded_client: TestClient, migrated_database_url: str) -> None:
    """A later completed session for the same lesson awards replay XP."""
    lesson_id = _path_skills(seeded_client)[0]["lessons"][0]["id"]
    first = _open_session(seeded_client, lesson_id)
    first_summary = _complete_all_correct(seeded_client, first, migrated_database_url)
    assert first_summary["is_replay"] is True
    assert first_summary["xp_awarded"] == 5

    second = _open_session(seeded_client, lesson_id)
    assert second["session"]["id"] != first["session"]["id"]
    second_summary = _complete_all_correct(seeded_client, second, migrated_database_url)
    assert second_summary["is_replay"] is True
    assert second_summary["xp_awarded"] == 5


def test_abandon_in_progress_session(seeded_client: TestClient) -> None:
    """Quit confirmation abandons the open session."""
    lesson_id = _path_skills(seeded_client)[1]["lessons"][0]["id"]
    body = _open_session(seeded_client, lesson_id)
    session_id = body["session"]["id"]
    response = seeded_client.post(f"/api/v1/sessions/{session_id}/abandon")
    assert response.status_code == 200
    assert response.json()["session_status"] == "abandoned"
    answer = _answer(
        seeded_client,
        session_id,
        body["exercises"][0]["id"],
        "after-quit",
        {"choice_id": "a"},
    )
    assert answer.status_code == 409
