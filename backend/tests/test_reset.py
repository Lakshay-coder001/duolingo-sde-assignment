"""Demo progress reset restores the seeded Skill 1 starting state."""

from fastapi.testclient import TestClient


def _path_skills(client: TestClient) -> list[dict[str, object]]:
    """Return flattened path skills for the seeded course."""
    courses = client.get("/api/v1/courses").json()["courses"]
    path = client.get(f"/api/v1/courses/{courses[0]['id']}/path").json()
    return [skill for unit in path["units"] for skill in unit["skills"]]


def test_reset_restores_seeded_demo_progress(seeded_client: TestClient) -> None:
    """Playing, changing the goal, and resetting must return the initial demo state."""
    skills = _path_skills(seeded_client)
    food_lesson_id = skills[1]["lessons"][0]["id"]
    start = seeded_client.post("/api/v1/sessions", json={"lesson_id": food_lesson_id})
    assert start.status_code == 200

    goal = seeded_client.patch("/api/v1/me/goal", json={"daily_xp_goal": 50})
    assert goal.status_code == 200
    practice = seeded_client.post("/api/v1/hearts/practice")
    assert practice.status_code in {200, 409}

    reset = seeded_client.post("/api/v1/me/reset")
    assert reset.status_code == 200
    stats = reset.json()
    assert stats["total_xp"] == 30
    assert stats["current_streak"] == 1
    assert stats["longest_streak"] == 1
    assert stats["hearts"] == 5
    assert stats["max_hearts"] == 5
    assert stats["gems"] == 500
    assert stats["daily_xp_goal"] == 20
    assert stats["today_xp"] == 30

    restored_skills = _path_skills(seeded_client)
    completed = [skill for skill in restored_skills if skill["status"] == "completed"]
    available = [skill for skill in restored_skills if skill["status"] == "available"]
    locked = [skill for skill in restored_skills if skill["status"] == "locked"]
    assert len(completed) == 1
    assert completed[0]["code"] == "unit-1-greetings"
    assert available[0]["code"] == "unit-1-food"
    assert len(locked) == len(restored_skills) - 2

    progress = seeded_client.get("/api/v1/me/progress").json()
    assert progress["completed_lesson_ids"]
    resume = seeded_client.post("/api/v1/sessions", json={"lesson_id": food_lesson_id})
    assert resume.status_code == 200
    assert resume.json()["session"]["current_exercise_index"] == 0
    assert resume.json()["attempts"] == []


def test_reset_is_idempotent(seeded_client: TestClient) -> None:
    """A second reset on an already seeded learner leaves the same starting stats."""
    first = seeded_client.post("/api/v1/me/reset")
    second = seeded_client.post("/api/v1/me/reset")
    assert first.status_code == 200
    assert second.status_code == 200
    assert first.json()["total_xp"] == 30
    assert second.json() == first.json()
