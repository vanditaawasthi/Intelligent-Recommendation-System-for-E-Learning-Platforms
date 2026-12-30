"""Loader for the reusable clearly labeled sample course catalog."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

import pandas as pd

from .schemas import Course

DEFAULT_CATALOG_PATH = Path(__file__).resolve().parent.parent / "data" / "courses.json"

GOAL_METADATA: dict[str, dict[str, object]] = {
    "ml-engineer": {
        "title": "Machine Learning Engineer",
        "core_skills": [
            "Python",
            "Statistics",
            "Machine Learning",
            "Deep Learning",
            "PyTorch",
            "MLOps",
            "SQL",
        ],
    },
    "data-scientist": {
        "title": "Data Scientist",
        "core_skills": [
            "Python",
            "SQL",
            "Statistics",
            "Data Visualization",
            "Pandas",
            "Machine Learning",
            "A/B Testing",
        ],
    },
    "fullstack-dev": {
        "title": "Full-Stack Developer",
        "core_skills": [
            "JavaScript",
            "TypeScript",
            "React",
            "Node.js",
            "SQL",
            "REST APIs",
            "System Design",
        ],
    },
    "cloud-devops": {
        "title": "Cloud & DevOps Engineer",
        "core_skills": [
            "Linux",
            "Docker",
            "Kubernetes",
            "Cloud (AWS)",
            "CI/CD",
            "Python",
            "System Design",
        ],
    },
    "ai-product-builder": {
        "title": "AI Product Builder",
        "core_skills": [
            "Prompt Engineering",
            "LLMs & RAG",
            "Python",
            "React",
            "REST APIs",
            "Data Visualization",
            "Product Thinking",
        ],
    },
    "cybersecurity-analyst": {
        "title": "Cybersecurity Analyst",
        "core_skills": [
            "Linux",
            "Networking",
            "Security Fundamentals",
            "Python",
            "Cloud (AWS)",
            "Threat Modeling",
            "SQL",
        ],
    },
}


@dataclass(frozen=True)
class SampleCatalog:
    is_sample_data: bool
    dataset_label: str
    notice: str
    courses: list[Course]
    dataframe: pd.DataFrame


def load_sample_catalog(path: Path = DEFAULT_CATALOG_PATH) -> SampleCatalog:
    """Load and validate the sample course JSON file into a pandas DataFrame."""
    raw = json.loads(path.read_text(encoding="utf-8"))
    raw_courses = raw.get("courses", [])
    courses = [Course.model_validate(item) for item in raw_courses]
    df = pd.DataFrame([course.model_dump() for course in courses])

    return SampleCatalog(
        is_sample_data=bool(raw.get("isSampleData", True)),
        dataset_label=str(raw.get("datasetLabel", "Sample Prototype Catalog (Mock Data)")),
        notice=str(
            raw.get(
                "notice",
                "Sample course catalog for local development and prototype evaluation.",
            )
        ),
        courses=courses,
        dataframe=df,
    )
REAL_CATALOG_PATH = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "courses.json"
)


def load_course_catalog(
    path: Path = REAL_CATALOG_PATH
) -> SampleCatalog:

    catalog = load_sample_catalog(path)

    if catalog.is_sample_data:
        raise ValueError("The real course catalog is marked as sample data.")

    if not catalog.courses:
        raise ValueError("The course catalog is empty.")

    course_ids = [course.id for course in catalog.courses]

    if len(course_ids) != len(set(course_ids)):
        raise ValueError("Duplicate course IDs found.")

    for course in catalog.courses:
        if not course.courseUrl or not course.courseUrl.startswith("https://"):
            raise ValueError(f"Missing valid course URL: {course.title}")

    return catalog