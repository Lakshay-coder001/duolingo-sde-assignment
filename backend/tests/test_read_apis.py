"""Stage 3 read API tests for path states, lock checks, leaks, and ranking."""

from typing import Any

from fastapi.testclient import TestClient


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
    """Load the seeded course path and flatten skills in unit order."""
    courses = client.get("/api/v1/courses").json()["courses"]
    assert courses
    path = client.get(f"/api/v1/courses/{courses[0]['id']}/path")
    assert path.status_code == 200
    body = path.json()
    _assert_no_answer_keys(body)
    skills: list[dict[str, Any]] = []
    for unit in body["units"]:
        skills.extend(unit["skills"])
    return skills


def test_courses_and_path_states(seeded_client: TestClient) -> None:
    """The first skill is completed, the second is available, and later skills stay locked."""
    courses_response = seeded_client.get("/api/v1/courses")
    assert courses_response.status_code == 200
    courses = courses_response.json()["courses"]
    assert len(courses) == 1
    assert courses[0]["code"] == "spanish-basics"

    skills = _path_skills(seeded_client)
    assert len(skills) >= 6
    assert skills[0]["status"] == "completed"
    assert skills[0]["crowns"] == 1
    assert skills[0]["completed_lessons"] == skills[0]["total_lessons"]
    assert skills[1]["status"] == "available"
    assert skills[1]["next_lesson_id"] == skills[1]["lessons"][0]["id"]
    assert all(skill["status"] == "locked" for skill in skills[2:])
    assert all(lesson["is_completed"] for lesson in skills[0]["lessons"])


def test_locked_lesson_returns_403(seeded_client: TestClient) -> None:
    """`GET /lessons/{id}` must reject a lesson whose skill is still locked."""
    skills = _path_skills(seeded_client)
    locked_lesson_id = skills[2]["lessons"][0]["id"]
    response = seeded_client.get(f"/api/v1/lessons/{locked_lesson_id}")
    assert response.status_code == 403
    assert response.json() == {
        "detail": "Complete all lessons in the previous skill to unlock this lesson.",
        "code": "SKILL_LOCKED",
    }


def test_unlocked_lesson_never_leaks_correct_answer_json(seeded_client: TestClient) -> None:
    """Available and completed lessons return exercises without answer keys."""
    skills = _path_skills(seeded_client)
    unlocked_ids = [
        skills[0]["lessons"][0]["id"],
        skills[1]["lessons"][0]["id"],
    ]
    seen_types: set[str] = set()
    for lesson_id in unlocked_ids:
        response = seeded_client.get(f"/api/v1/lessons/{lesson_id}")
        assert response.status_code == 200
        body = response.json()
        _assert_no_answer_keys(body)
        assert "correct_answer_json" not in response.text
        assert body["exercises"]
        assert all(exercise["explanation"] is None for exercise in body["exercises"])
        seen_types.update(exercise["exercise_type"] for exercise in body["exercises"])
    assert seen_types == {
        "multiple_choice",
        "translate",
        "match_pairs",
        "fill_blank",
        "type_answer",
    }


def test_read_endpoints_never_include_correct_answer_json(seeded_client: TestClient) -> None:
    """None of the Stage 3 read APIs may serialize `correct_answer_json`."""
    courses = seeded_client.get("/api/v1/courses").json()["courses"]
    paths = [
        "/api/v1/courses",
        f"/api/v1/courses/{courses[0]['id']}/path",
        "/api/v1/me/stats",
        "/api/v1/me/progress",
        "/api/v1/profile",
        "/api/v1/leaderboard",
    ]
    skills = _path_skills(seeded_client)
    paths.append(f"/api/v1/lessons/{skills[0]['lessons'][0]['id']}")
    for path in paths:
        response = seeded_client.get(path)
        assert response.status_code == 200
        assert "correct_answer_json" not in response.text
        _assert_no_answer_keys(response.json())


def test_me_stats_progress_and_profile_reflect_seeded_progress(seeded_client: TestClient) -> None:
    """Stats, progress, and profile must expose the default learner's initial state."""
    stats = seeded_client.get("/api/v1/me/stats")
    assert stats.status_code == 200
    stats_body = stats.json()
    assert stats_body["total_xp"] == 30
    assert stats_body["current_streak"] == 1
    assert stats_body["hearts"] == 5
    assert stats_body["gems"] == 500
    assert stats_body["today_xp"] == 30
    assert stats_body["next_heart_in_seconds"] is None

    progress = seeded_client.get("/api/v1/me/progress")
    assert progress.status_code == 200
    progress_body = progress.json()
    assert progress_body["completed_lesson_ids"]
    completed_skills = [skill for skill in progress_body["skills"] if skill["is_completed"]]
    assert len(completed_skills) == 1
    assert completed_skills[0]["skill_code"] == "unit-1-greetings"

    profile = seeded_client.get("/api/v1/profile")
    assert profile.status_code == 200
    profile_body = profile.json()
    assert profile_body["user"]["username"] == "demo_learner"
    assert profile_body["user"]["display_name"] == "Demo Learner"
    assert profile_body["user"]["avatar_color"] == "#58CC02"
    assert isinstance(profile_body["user"]["created_at"], str)
    assert profile_body["user"]["created_at"]
    assert profile_body["completed_skills_count"] == 1
    assert profile_body["total_lessons_completed"] == len(progress_body["completed_lesson_ids"])
    assert any(
        card["id"] == "first-skill" and card["achieved"] for card in profile_body["milestones"]
    )


def test_leaderboard_ordering_is_deterministic(seeded_client: TestClient) -> None:
    """Leaderboard rows sort by `total_xp DESC, id ASC` and stay stable across calls."""
    first = seeded_client.get("/api/v1/leaderboard")
    second = seeded_client.get("/api/v1/leaderboard")
    assert first.status_code == 200
    assert first.json() == second.json()

    entries = first.json()["entries"]
    assert len(entries) >= 9
    ranked = [(entry["total_xp"], entry["user_id"]) for entry in entries]
    expected = sorted(ranked, key=lambda item: (-item[0], item[1]))
    assert ranked == expected
    assert [entry["rank"] for entry in entries] == list(range(1, len(entries) + 1))
    current = [entry for entry in entries if entry["is_current_user"]]
    assert len(current) == 1
    assert current[0]["username"] == "demo_learner"
    assert current[0]["total_xp"] == 30
