"""Tests for the LearnLens AI FastAPI TF-IDF recommendation backend."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint_reports_sample_catalog() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["isSampleData"] is True
    assert body["courseCount"] > 0


def test_courses_endpoint_returns_labeled_sample_catalog() -> None:
    response = client.get("/courses")
    assert response.status_code == 200
    body = response.json()
    assert body["isSampleData"] is True
    assert "Sample" in body["datasetLabel"]
    assert body["totalCourses"] == len(body["courses"])
    assert body["totalCourses"] >= 10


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
    assert body["meta"]["isSampleData"] is True
    assert "TF-IDF" in body["meta"]["algorithm"]

    recs = body["recommendations"]
    assert len(recs) == body["meta"]["totalCandidates"]
    assert recs[0]["rank"] == 1
    assert all(
        recs[i]["matchScore"] >= recs[i + 1]["matchScore"]
        for i in range(len(recs) - 1)
    )

    top_ids = [c["id"] for c in recs[:3]]
    assert "crs-ml-core" in top_ids or "crs-pytorch-dl" in top_ids

    explanation = recs[0]["explanation"]
    assert 0.0 <= explanation["cosineSimilarity"] <= 1.0
    assert any("TF-IDF cosine similarity" in reason for reason in explanation["reasons"])
    assert explanation["estimatedDaysAtPace"] >= 1


def test_recommend_for_fullstack_profile_differs_from_cybersecurity() -> None:
    fullstack = client.post(
        "/recommend",
        json={
            "career_goal": "fullstack-dev",
            "skills": ["JavaScript", "React", "TypeScript"],
            "difficulty": "Intermediate",
            "daily_study_minutes": 90,
        },
    ).json()["recommendations"]

    cyber = client.post(
        "/recommend",
        json={
            "career_goal": "cybersecurity-analyst",
            "skills": ["Linux", "Networking"],
            "difficulty": "Beginner",
            "daily_study_minutes": 30,
        },
    ).json()["recommendations"]

    assert fullstack[0]["id"] != cyber[0]["id"]
    assert fullstack[0]["id"] in {"crs-react-ts", "crs-node-api", "crs-ai-product"}
    assert cyber[0]["id"] in {"crs-linux-net", "crs-sec-ops"}


def test_difficulty_factor_influences_ranking_and_scores() -> None:
    beginner = client.post(
        "/recommend",
        json={
            "career_goal": "data-scientist",
            "skills": ["Python"],
            "difficulty": "Beginner",
            "daily_study_minutes": 60,
        },
    ).json()["recommendations"]

    advanced = client.post(
        "/recommend",
        json={
            "career_goal": "data-scientist",
            "skills": ["Python"],
            "difficulty": "Advanced",
            "daily_study_minutes": 60,
        },
    ).json()["recommendations"]

    b_by_id = {c["id"]: c for c in beginner}
    a_by_id = {c["id"]: c for c in advanced}

    assert (
        b_by_id["crs-python-ds"]["explanation"]["scoreBreakdown"]["difficultyMatch"]
        > a_by_id["crs-python-ds"]["explanation"]["scoreBreakdown"]["difficultyMatch"]
    )
    assert (
        a_by_id["crs-system-design"]["explanation"]["scoreBreakdown"]["difficultyMatch"]
        > b_by_id["crs-system-design"]["explanation"]["scoreBreakdown"]["difficultyMatch"]
    )


def test_study_time_factor_updates_pace_score_and_days() -> None:
    short_pace = client.post(
        "/recommend",
        json={
            "career_goal": "ml-engineer",
            "skills": ["Python"],
            "difficulty": "Intermediate",
            "daily_study_minutes": 30,
        },
    ).json()["recommendations"]

    long_pace = client.post(
        "/recommend",
        json={
            "career_goal": "ml-engineer",
            "skills": ["Python"],
            "difficulty": "Intermediate",
            "daily_study_minutes": 120,
        },
    ).json()["recommendations"]

    s_course = next(c for c in short_pace if c["id"] == "crs-pytorch-dl")
    l_course = next(c for c in long_pace if c["id"] == "crs-pytorch-dl")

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
def test_validation_rejects_invalid_study_minutes(bad_minutes: int) -> None:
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
def test_cors_preflight_allows_local_vite_origins(origin: str) -> None:
    response = client.options(
        "/recommend",
        headers={
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == origin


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
