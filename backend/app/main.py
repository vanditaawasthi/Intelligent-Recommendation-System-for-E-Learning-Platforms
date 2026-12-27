"""LearnLens AI — Python FastAPI Recommendation Backend."""

from __future__ import annotations

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .catalog import load_sample_catalog
from .recommender import SCORING_WEIGHTS, CourseRecommender
from .schemas import (
    CatalogResponse,
    RecommendRequest,
    RecommendResponse,
    RecommendResponseMeta,
)

catalog = load_sample_catalog()
recommender = CourseRecommender(catalog)

# Allow any local Vite/preview port on localhost or 127.0.0.1 (e.g., 5173, 5174, 4173)
# while keeping non-local origins blocked unless explicitly provided via CORS_ORIGINS.
LOCAL_DEV_ORIGIN_REGEX = r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$"
extra_origins = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "").split(",")
    if origin.strip()
]

app = FastAPI(
    title="LearnLens AI Recommendation API",
    version="0.2.0",
    description=(
        "FastAPI recommendation service powered by pandas and scikit-learn "
        "(TF-IDF + cosine similarity with difficulty and daily study-time ranking factors). "
        "Uses a clearly labeled sample course catalog."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=extra_origins,
    allow_origin_regex=LOCAL_DEV_ORIGIN_REGEX,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, object]:
    """Quick readiness check for local dev and frontend diagnostics."""
    return {
        "status": "ok",
        "service": "learnlens-ai-api",
        "isSampleData": catalog.is_sample_data,
        "datasetLabel": catalog.dataset_label,
        "courseCount": len(catalog.courses),
    }


@app.get("/courses", response_model=CatalogResponse)
def get_courses() -> CatalogResponse:
    """Return the reusable sample course catalog."""
    return CatalogResponse(
        isSampleData=catalog.is_sample_data,
        datasetLabel=catalog.dataset_label,
        notice=catalog.notice,
        totalCourses=len(catalog.courses),
        courses=catalog.courses,
    )


@app.post("/recommend", response_model=RecommendResponse)
def recommend_courses(payload: RecommendRequest) -> RecommendResponse:
    """Rank courses for a learner profile using TF-IDF, cosine similarity, difficulty, and study time."""
    ranked = recommender.recommend(payload)
    return RecommendResponse(
        recommendations=ranked,
        meta=RecommendResponseMeta(
            isSampleData=catalog.is_sample_data,
            datasetLabel=catalog.dataset_label,
            algorithm="TF-IDF + Cosine Similarity (pandas & scikit-learn)",
            weights=SCORING_WEIGHTS,
            totalCandidates=len(catalog.courses),
            returnedCount=len(ranked),
        ),
    )
