
"""Tests for the LearnLens AI FastAPI TF-IDF recommendation backend."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint_reports_real_catalog() -> None:
    response = client.get("/health")
    assert response.status_code == 200

    body = response.json()

    assert body["status"] == "ok"
    assert body["isSampleData"] is False
    assert body["datasetLabel"] == "LearnLens AI Curated Course Catalog"
    assert body["courseCount"] == 30


def test_courses_endpoint_returns_real_catalog() -> None:
    response = client.get("/courses")
    assert response.status_code == 200

    body = response.json()
    courses = body["courses"]

    assert body["isSampleData"] is False
    assert body["datasetLabel"] == "LearnLens AI Curated Course Catalog"
    assert body["totalCourses"] == len(courses) == 30

    assert len({course["id"] for course in courses}) == 30

    assert all(
        course["courseUrl"].startswith("https://")
        for course in courses
    )

    assert sum(c["priceLabel"] == "Free" for c in courses) == 18
    assert sum(c["priceLabel"] == "Paid" for c in courses) == 12

    for goal in [
        "ml-engineer",
        "data-scientist",
        "fullstack-dev",
        "cloud-devops",
        "ai-product-builder",
        "cybersecurity-analyst",
    ]:
        assert sum(c["primaryCareerGoal"] == goal for c in courses) == 5


def test_recommend_for_ml_engineer_profile() -> None:
    response = client.post(
        "/recommend",
        json={
            "career_goal": "ml-engineer",
            "skills": ["Python", "Statistics"],
            "difficulty": "Intermediate",
            "daily_study_minutes": 60,
        },
    )

    assert response.status_code == 200

    body = response.json()

    assert body["meta"]["isSampleData"] is False
    assert "TF-IDF" in body["meta"]["algorithm"]

    recs = body["recommendations"]

    assert len(recs) == body["meta"]["totalCandidates"] == 30

    assert recs[0]["rank"] == 1

    assert all(
        recs[i]["matchScore"] >= recs[i + 1]["matchScore"]
        for i in range(len(recs) - 1)
    )

    assert any(
        c["primaryCareerGoal"] == "ml-engineer"
        for c in recs[:3]
    )

    assert all(
        0 <= c["matchScore"] <= 100 for c in recs
    )

    explanation = recs[0]["explanation"]

    assert 0.0 <= explanation["cosineSimilarity"] <= 1.0

    assert any(
        "TF-IDF cosine similarity" in reason
        for reason in explanation["reasons"]
    )

    assert explanation["estimatedDaysAtPace"] >= 1


def test_recommend_for_fullstack_profile_differs_from_cybersecurity() -> None:
    fullstack_response = client.post(
        "/recommend",
        json={
            "career_goal": "fullstack-dev",
            "skills": ["JavaScript", "React", "TypeScript"],
            "difficulty": "Intermediate",
            "daily_study_minutes": 90,
        },
    )

    cyber_response = client.post(
        "/recommend",
        json={
            "career_goal": "cybersecurity-analyst",
            "skills": ["Linux", "Networking"],
            "difficulty": "Beginner",
            "daily_study_minutes": 30,
        },
    )

    assert fullstack_response.status_code == 200
    assert cyber_response.status_code == 200

    fullstack = fullstack_response.json()["recommendations"]
    cyber = cyber_response.json()["recommendations"]

    assert fullstack[0]["id"] != cyber[0]["id"]

    assert "fullstack-dev" in fullstack[0]["targetGoals"]

    assert "cybersecurity-analyst" in cyber[0]["targetGoals"]


def test_difficulty_factor_influences_ranking_and_scores() -> None:
    results = {}

    for level in ["Beginner", "Intermediate", "Advanced"]:
        response = client.post(
            "/recommend",
            json={
                "career_goal": "data-scientist",
                "skills": ["Python"],
                "difficulty": level,
                "daily_study_minutes": 60,
            },
        )

        assert response.status_code == 200

        results[level] = {
            c["id"]: c
            for c in response.json()["recommendations"]
        }

    def difficulty_score(level: str, course_id: str) -> int:
        return results[level][course_id]["explanation"][
            "scoreBreakdown"
        ]["difficultyMatch"]

    assert (
        difficulty_score("Beginner", "real-cs50-python")
        > difficulty_score("Intermediate", "real-cs50-python")
        > difficulty_score("Advanced", "real-cs50-python")
    )

    assert (
        difficulty_score("Intermediate", "real-inria-sklearn")
        > difficulty_score("Beginner", "real-inria-sklearn")
    )

    assert (
        difficulty_score("Intermediate", "real-inria-sklearn")
        > difficulty_score("Advanced", "real-inria-sklearn")
    )


def test_study_time_factor_updates_pace_score_and_days() -> None:
    short_response = client.post(
        "/recommend",
        json={
            "career_goal": "ml-engineer",
            "skills": ["Python"],
            "difficulty": "Intermediate",
            "daily_study_minutes": 30,
        },
    )

    long_response = client.post(
        "/recommend",
        json={
            "career_goal": "ml-engineer",
            "skills": ["Python"],
            "difficulty": "Intermediate",
            "daily_study_minutes": 120,
        },
    )

    assert short_response.status_code == 200
    assert long_response.status_code == 200

    short_pace = short_response.json()["recommendations"]
    long_pace = long_response.json()["recommendations"]

    s_course = next(
        c for c in short_pace
        if c["id"] == "real-fastai-practical-dl"
    )

    l_course = next(
        c for c in long_pace
        if c["id"] == "real-fastai-practical-dl"
    )

    assert (
        l_course["explanation"]["scoreBreakdown"]["paceCompatibility"]
        > s_course["explanation"]["scoreBreakdown"]["paceCompatibility"]
    )

    assert (
        l_course["explanation"]["estimatedDaysAtPace"]
        < s_course["explanation"]["estimatedDaysAtPace"]
    )


def test_cold_start_empty_skills_and_top_k_limit() -> None:
    response = client.post(
        "/recommend",
        json={
            "career_goal": "cloud-devops",
            "skills": [],
            "difficulty": "Beginner",
            "daily_study_minutes": 60,
            "top_k": 3,
        },
    )

    assert response.status_code == 200

    body = response.json()

    assert len(body["recommendations"]) == 3
    assert body["meta"]["returnedCount"] == 3
    assert body["recommendations"][0]["explanation"]["cosineSimilarity"] > 0


@pytest.mark.parametrize("bad_minutes", [5, 0, -30, 1000])
def test_validation_rejects_invalid_study_minutes(
    bad_minutes: int,
) -> None:
    response = client.post(
        "/recommend",
        json={
            "career_goal": "ml-engineer",
            "skills": ["Python"],
            "difficulty": "Intermediate",
            "daily_study_minutes": bad_minutes,
        },
    )

    assert response.status_code == 422


def test_validation_rejects_unknown_career_goal() -> None:
    response = client.post(
        "/recommend",
        json={
            "career_goal": "astronaut",
            "skills": ["Python"],
            "difficulty": "Beginner",
            "daily_study_minutes": 60,
        },
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    "origin",
    [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:4173",
    ],
)
def test_cors_preflight_allows_local_vite_origins(
    origin: str,
) -> None:
    response = client.options(
        "/recommend",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 200

    assert response.headers.get(
        "access-control-allow-origin"
    ) == origin


def test_cors_preflight_blocks_external_origin() -> None:
    response = client.options(
        "/recommend",
        headers={
            "Origin": "https://untrusted.example.com",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )

    assert response.status_code == 400

    assert "access-control-allow-origin" not in response.headers
