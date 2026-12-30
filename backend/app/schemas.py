
"""Pydantic schemas aligned with LearnLens AI frontend TypeScript contracts."""

from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field, field_validator

DifficultyLevel = Literal["Beginner", "Intermediate", "Advanced"]

CareerGoalId = Literal[
    "ml-engineer",
    "data-scientist",
    "fullstack-dev",
    "cloud-devops",
    "ai-product-builder",
    "cybersecurity-analyst",
]

PriceLabel = Literal["Free", "Free Audit", "Paid"]

RoadmapStageKey = Literal["foundation", "core", "applied", "capstone"]

CourseFormat = Literal[
    "Project-Based",
    "Video + Labs",
    "Guided Specialization",
    "Interactive Track",
]

AccentColor = Literal[
    "violet", "indigo", "cyan", "emerald", "fuchsia", "amber"
]

MatchTier = Literal[
    "Top Pick", "Strong Fit", "Good Fit", "Stretch Goal"
]


class Course(BaseModel):
    id: str
    title: str
    provider: str
    instructor: str | None = None
    category: str
    difficulty: DifficultyLevel
    durationHours: float = Field(gt=0)
    weeklyHours: float = Field(gt=0)
    rating: float | None = Field(default=None, ge=0, le=5)
    learnersCount: str | None = None
    priceLabel: PriceLabel
    skills: list[str]
    prerequisites: list[str]
    targetGoals: list[CareerGoalId]
    summary: str
    highlights: list[str]
    roadmapStage: RoadmapStageKey
    format: CourseFormat
    accentColor: AccentColor
    certificateIncluded: bool | None = None

    # Genuine course catalogue information
    courseUrl: str | None = None
    courseKind: str | None = None
    durationBasis: str | None = None
    weeklyHoursBasis: str | None = None
    priceNote: str | None = None
    certificateNote: str | None = None
    sourceCheckedAt: str | None = None
    primaryCareerGoal: CareerGoalId | None = None


class ScoreBreakdown(BaseModel):
    tfidfSimilarity: int = Field(ge=0, le=100)
    difficultyMatch: int = Field(ge=0, le=100)
    paceCompatibility: int = Field(ge=0, le=100)


class RecommendationExplanation(BaseModel):
    headline: str
    reasons: list[str]
    skillGapsFilled: list[str]
    matchedSkills: list[str]
    estimatedDaysAtPace: int = Field(ge=1)
    cosineSimilarity: float = Field(ge=0.0, le=1.0)
    scoreBreakdown: ScoreBreakdown


class RecommendedCourse(Course):
    matchScore: int = Field(ge=0, le=100)
    rank: int = Field(ge=1)
    matchTier: MatchTier
    explanation: RecommendationExplanation


class RecommendRequest(BaseModel):
    career_goal: CareerGoalId
    skills: list[str] = Field(default_factory=list)
    difficulty: DifficultyLevel
    daily_study_minutes: int = Field(ge=15, le=480)
    top_k: int | None = Field(default=None, ge=1, le=50)

    @field_validator("skills")
    @classmethod
    def clean_skills(cls, value: list[str]) -> list[str]:
        seen: set[str] = set()
        cleaned: list[str] = []

        for item in value:
            skill = item.strip()
            key = skill.lower()

            if skill and key not in seen:
                seen.add(key)
                cleaned.append(skill)

        return cleaned


class RecommendResponseMeta(BaseModel):
    isSampleData: bool = True
    datasetLabel: str
    algorithm: str
    weights: dict[str, float]
    totalCandidates: int
    returnedCount: int


class RecommendResponse(BaseModel):
    recommendations: list[RecommendedCourse]
    meta: RecommendResponseMeta


class CatalogResponse(BaseModel):
    isSampleData: bool = True
    datasetLabel: str
    notice: str
    totalCourses: int
    courses: list[Course]
