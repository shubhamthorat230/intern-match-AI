from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import List, Tuple

import pandas as pd

from ..schemas import Internship, RecommendationResponse, UserPreferences

logger = logging.getLogger(__name__)

DATASET_PATH = (
    Path(__file__).resolve().parents[2]
    / "Landing Page"
    / "web_dev_internships_cleaned.csv"
)


class RecommendationService:
    """Lightweight service that wraps the existing CSV + scoring logic."""

    def __init__(self):
        self._dataset: List[Internship] = []
        self._load_dataset()

    def _load_dataset(self) -> None:
        if not DATASET_PATH.exists():
            logger.warning("Dataset file %s not found", DATASET_PATH)
            self._dataset = []
            return

        df = pd.read_csv(DATASET_PATH)
        df.fillna("", inplace=True)

        internships: List[Internship] = []
        for record in df.to_dict(orient="records"):
            internships.append(self._normalize_record(record))

        self._dataset = internships
        logger.info("Loaded %s internships from %s", len(self._dataset), DATASET_PATH)

    def _normalize_record(self, record: dict) -> Internship:
        tech_stack = self._split_field(
            record.get("tech_stack") or record.get("required_tech")
        )
        domains = self._split_field(record.get("domain") or record.get("domains"))

        return Internship(
            id=str(record.get("id") or f"spreadsheet_{len(self._dataset)}"),
            company=record.get("company", "Unknown Company"),
            position=record.get("position", record.get("title", "Internship Position")),
            location=record.get("location", "Remote"),
            type="Remote" if "remote" in record.get("location", "").lower() else "On-site",
            duration=record.get("duration", "3-6 months"),
            stipend=record.get("salary", record.get("stipend", "Competitive")),
            required_tech=tech_stack or ["General"],
            domains=domains or ["General"],
            experience_level=record.get("experience_level", "Beginner"),
            description=(record.get("description") or "No description provided")[
                :420
            ],
            url=record.get("url") or record.get("apply_link") or "#",
            company_url=record.get("company_url", ""),
            source=record.get("source", "Spreadsheet Data"),
        )

    @staticmethod
    def _split_field(value: str) -> List[str]:
        if not value:
            return []
        if isinstance(value, list):
            return value
        try:
            parsed = json.loads(value)
            if isinstance(parsed, list):
                return parsed
        except json.JSONDecodeError:
            pass

        parts = [part.strip() for part in value.replace(";", ",").split(",")]
        return [part for part in parts if part]

    def list_internships(self, limit: int = 50) -> List[Internship]:
        return self._dataset[:limit]

    def recommend(self, preferences: UserPreferences) -> RecommendationResponse:
        filtered = self._apply_filters(self._dataset, preferences)
        scored = [self._score_internship(internship, preferences) for internship in filtered]

        scored.sort(key=lambda item: item[1], reverse=True)
        matches = [item[0] for item in scored]

        return RecommendationResponse(matches=matches, total=len(matches))

    def _apply_filters(
        self, internships: List[Internship], preferences: UserPreferences
    ) -> List[Internship]:
        results = internships

        if preferences.remote_only:
            results = [
                item
                for item in results
                if item.location.lower().startswith("remote") or item.type.lower() == "remote"
            ]

        if preferences.paid_only:
            results = [item for item in results if item.stipend and "unpaid" not in item.stipend.lower()]

        if preferences.gsoc_only:
            results = [item for item in results if item.source.lower() == "gsoc"]

        if preferences.keywords:
            keyword_set = {kw.lower() for kw in preferences.keywords}
            results = [
                item
                for item in results
                if any(keyword in item.description.lower() for keyword in keyword_set)
            ]

        return results

    def _score_internship(
        self, internship: Internship, preferences: UserPreferences
    ) -> Tuple[Internship, float]:
        score = 0.0

        score += self._score_list_overlap(
            internship.required_tech, preferences.tech_stack, weight=40
        )
        score += self._score_list_overlap(
            internship.domains, preferences.domains, weight=30
        )

        if preferences.experience:
            if internship.experience_level.lower() == preferences.experience.lower():
                score += 15
            else:
                score += 7.5

        if preferences.remote_only and internship.type.lower() == "remote":
            score += 10

        if preferences.keywords:
            matches = sum(
                1
                for keyword in preferences.keywords
                if keyword.lower() in internship.description.lower()
            )
            score += min(5, matches * 2)

        return internship, min(score, 100.0)

    @staticmethod
    def _score_list_overlap(options: List[str], targets: List[str], weight: float) -> float:
        if not targets:
            return weight * 0.5
        if not options:
            return 0.0

        overlap = len(set(opt.lower() for opt in options) & set(t.lower() for t in targets))
        total = max(len(options), len(targets))
        if total == 0:
            return 0.0
        return (overlap / total) * weight

