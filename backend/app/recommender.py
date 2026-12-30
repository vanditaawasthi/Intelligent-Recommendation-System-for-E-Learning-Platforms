"""TF-IDF + cosine similarity course recommender using pandas and scikit-learn."""

from __future__ import annotations

import math
from typing import cast

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from .catalog import GOAL_METADATA, SampleCatalog
from .schemas import (
    Course,
    DifficultyLevel,
    MatchTier,
    RecommendationExplanation,
    RecommendedCourse,
    RecommendRequest,
    ScoreBreakdown,
)

DIFFICULTY_RANK: dict[DifficultyLevel, int] = {
    "Beginner": 1,
    "Intermediate": 2,
    "Advanced": 3,
}

SCORING_WEIGHTS: dict[str, float] = {
    "tfidfSimilarity": 0.58,
    "difficultyMatch": 0.22,
    "paceCompatibility": 0.20,
}


def _humanize_goal_id(goal_id: str) -> str:
    return goal_id.replace("-", " ")


def _build_course_document(row: pd.Series) -> str:
    """Build weighted text representation of a course for TF-IDF vectorization."""
    goal_ids = cast(list[str], row["targetGoals"])
    goal_phrases: list[str] = []
    for goal_id in goal_ids:
        goal_phrases.append(_humanize_goal_id(goal_id))
        meta = GOAL_METADATA.get(goal_id)
        if meta:
            goal_phrases.append(str(meta["title"]))

    skills = cast(list[str], row["skills"])
    skills_text = " ".join(skills)
    goals_text = " ".join(goal_phrases)

    # Repeat high-signal metadata fields so career goal & skill tokens carry stronger weight.
    parts = [
        str(row["title"]),
        str(row["category"]),
        goals_text,
        goals_text,
        skills_text,
        skills_text,
        str(row["summary"]),
    ]
    return " ".join(parts)


def _difficulty_score(user_level: DifficultyLevel, course_level: DifficultyLevel) -> tuple[int, int]:
    delta = DIFFICULTY_RANK[course_level] - DIFFICULTY_RANK[user_level]
    if delta == 0:
        return 100, delta
    if delta == 1:
        return 78, delta
    if delta == -1:
        return 72, delta
    return 44, delta


def _study_time_score(daily_study_minutes: int, weekly_hours: float) -> tuple[int, float]:
    weekly_capacity = max((daily_study_minutes * 7) / 60.0, 1.0)
    pace_ratio = weekly_hours / weekly_capacity
    if pace_ratio <= 0.85:
        return 98, pace_ratio
    if pace_ratio <= 1.10:
        return 90, pace_ratio
    if pace_ratio <= 1.35:
        return 76, pace_ratio
    if pace_ratio <= 1.70:
        return 62, pace_ratio
    return 48, pace_ratio


def _scale_cosine_to_percent(raw_scores: np.ndarray) -> np.ndarray:
    """
    Monotonically map raw TF-IDF cosine similarities to a readable 0–100 scale.

    Uses both absolute magnitude and relative catalog spread so distinct learner
    profiles produce meaningfully separated percentages without distorting ranking.
    """
    max_sim = float(np.max(raw_scores)) if raw_scores.size else 0.0
    if max_sim <= 1e-9:
        return np.zeros_like(raw_scores, dtype=float)

    relative = np.clip(raw_scores / max_sim, 0.0, 1.0)
    # Blend relative rank strength with a sqrt-boosted absolute cosine signal.
    absolute = np.clip(np.sqrt(np.clip(raw_scores, 0.0, 1.0)) / 0.82, 0.0, 1.0)
    blended = 0.65 * relative + 0.35 * absolute
    return np.clip(np.round(blended * 100.0), 0.0, 100.0)


def _assign_match_tier(match_score: int, level_delta: int) -> MatchTier:
    if match_score >= 86:
        return "Top Pick"
    if match_score >= 74:
        return "Strong Fit"
    if level_delta == 1 and match_score >= 60:
        return "Stretch Goal"
    return "Good Fit"


class CourseRecommender:
    """Content-based recommender built with pandas, TfidfVectorizer, and cosine similarity."""

    def __init__(self, catalog: SampleCatalog) -> None:
        self.catalog = catalog
        self.courses_by_id: dict[str, Course] = {c.id: c for c in catalog.courses}
        self.df = catalog.dataframe.copy()

        self.df["search_document"] = self.df.apply(_build_course_document, axis=1)
        self.vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            stop_words="english",
            sublinear_tf=True,
            token_pattern=r"(?u)\b[\w+#/.&-]{2,}\b",
        )
        self.course_matrix = self.vectorizer.fit_transform(self.df["search_document"].tolist())

    def _build_query_document(self, request: RecommendRequest) -> str:
        goal_meta = GOAL_METADATA.get(request.career_goal, {})
        goal_title = str(goal_meta.get("title", _humanize_goal_id(request.career_goal)))
        core_skills = cast(list[str], goal_meta.get("core_skills", []))

        parts = [
            _humanize_goal_id(request.career_goal),
            goal_title,
            goal_title,
            # Core role skills give strong cold-start signal even if learner submits no skills.
            " ".join(core_skills),
        ]
        if request.skills:
            explicit_skills = " ".join(request.skills)
            parts.extend([explicit_skills, explicit_skills])

        return " ".join(parts)

    def recommend(self, request: RecommendRequest) -> list[RecommendedCourse]:
        query_doc = self._build_query_document(request)
        query_vector = self.vectorizer.transform([query_doc])
        raw_cosines = cosine_similarity(query_vector, self.course_matrix).flatten()
        tfidf_scores = _scale_cosine_to_percent(raw_cosines)

        goal_meta = GOAL_METADATA.get(request.career_goal, {})
        goal_title = str(goal_meta.get("title", _humanize_goal_id(request.career_goal)))
        goal_core_skills_lower = {
            s.lower() for s in cast(list[str], goal_meta.get("core_skills", []))
        }
        user_skills_lower = {s.lower() for s in request.skills}

        scored_rows: list[dict[str, object]] = []
        for idx, row in self.df.iterrows():
            row_idx = int(idx) if isinstance(idx, (int, np.integer)) else 0
            course = self.courses_by_id[str(row["id"])]
            raw_cos = float(np.clip(raw_cosines[row_idx], 0.0, 1.0))
            tfidf_pct = int(round(float(tfidf_scores[row_idx])))

            diff_pct, level_delta = _difficulty_score(request.difficulty, course.difficulty)
            pace_pct, pace_ratio = _study_time_score(
                request.daily_study_minutes, course.weeklyHours
            )

            weighted = (
                SCORING_WEIGHTS["tfidfSimilarity"] * tfidf_pct
                + SCORING_WEIGHTS["difficultyMatch"] * diff_pct
                + SCORING_WEIGHTS["paceCompatibility"] * pace_pct
            )
            match_score = int(max(0, min(100, round(weighted))))

            estimated_days = max(
                1, math.ceil((course.durationHours * 60.0) / request.daily_study_minutes)
            )
            matched_skills = [s for s in course.skills if s.lower() in user_skills_lower]
            skill_gaps_filled = [
                s
                for s in course.skills
                if s.lower() not in user_skills_lower and s.lower() in goal_core_skills_lower
            ]

            reasons: list[str] = [
                f"TF-IDF cosine similarity of {raw_cos:.2f} ({tfidf_pct}/100 relevance) against your {goal_title} goal and skills."
            ]

            if skill_gaps_filled:
                reasons.append(
                    f"Closes {len(skill_gaps_filled)} target skill gap{'s' if len(skill_gaps_filled) != 1 else ''}: {', '.join(skill_gaps_filled[:3])}."
                )
            elif matched_skills:
                reasons.append(
                    f"Builds directly on your existing skills: {', '.join(matched_skills[:3])}."
                )
            elif request.career_goal in course.targetGoals:
                reasons.append(
                    f"Directly aligned with the {goal_title} track."
                )

            if level_delta == 0:
                reasons.append(
                    f"Exact difficulty match for your {request.difficulty} level ({diff_pct}/100)."
                )
            elif level_delta == 1:
                reasons.append(
                    f"{course.difficulty} is one step above {request.difficulty} — treated as a guided stretch ({diff_pct}/100)."
                )
            elif level_delta == -1:
                reasons.append(
                    f"{course.difficulty} is one step below {request.difficulty} — useful as a fast refresher ({diff_pct}/100)."
                )
            else:
                reasons.append(
                    f"Difficulty gap ({course.difficulty} vs {request.difficulty}) reduced its ranking factor ({diff_pct}/100)."
                )

            weekly_capacity = (request.daily_study_minutes * 7) / 60.0
            if pace_ratio <= 1.10:
                reasons.append(
                    f"Fits inside {request.daily_study_minutes} min/day (~{weekly_capacity:.1f} hrs/wk): finishes in ~{estimated_days} days."
                )
            else:
                reasons.append(
                    f"Requires {course.weeklyHours:g} hrs/wk (above your ~{weekly_capacity:.1f} hrs/wk pace), taking ~{estimated_days} days."
                )

            if raw_cos >= 0.30 and level_delta == 0:
                headline = f"Strong TF-IDF & {request.difficulty} match for {goal_title}"
            elif skill_gaps_filled:
                headline = f"High relevance — fills {skill_gaps_filled[0]} gap"
            elif raw_cos >= 0.18:
                headline = f"Relevant {course.difficulty.lower()} course for {goal_title}"
            else:
                headline = f"Broader elective adjusted for pace & difficulty"

            scored_rows.append(
                {
                    "course": course,
                    "match_score": match_score,
                    "raw_cos": raw_cos,
                    "rating": course.rating if course.rating is not None else -1.0,
                    "level_delta": level_delta,
                    "explanation": RecommendationExplanation(
                        headline=headline,
                        reasons=reasons,
                        skillGapsFilled=skill_gaps_filled,
                        matchedSkills=matched_skills,
                        estimatedDaysAtPace=estimated_days,
                        cosineSimilarity=round(raw_cos, 4),
                        scoreBreakdown=ScoreBreakdown(
                            tfidfSimilarity=tfidf_pct,
                            difficultyMatch=diff_pct,
                            paceCompatibility=pace_pct,
                        ),
                    ),
                }
            )

        # Deterministic ranking using match score, raw cosine similarity, then course rating.
        scored_df = pd.DataFrame(scored_rows).sort_values(
            by=["match_score", "raw_cos", "rating"],
            ascending=[False, False, False],
        )

        if request.top_k is not None:
            scored_df = scored_df.head(request.top_k)

        recommendations: list[RecommendedCourse] = []
        for rank, record in enumerate(scored_df.to_dict(orient="records"), start=1):
            course = cast(Course, record["course"])
            match_score = int(record["match_score"])
            level_delta = int(record["level_delta"])
            explanation = cast(RecommendationExplanation, record["explanation"])

            recommendations.append(
                RecommendedCourse(
                    **course.model_dump(),
                    matchScore=match_score,
                    rank=rank,
                    matchTier=_assign_match_tier(match_score, level_delta),
                    explanation=explanation,
                )
            )

        return recommendations
