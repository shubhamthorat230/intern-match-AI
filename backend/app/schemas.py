from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field


class UserPreferences(BaseModel):
    tech_stack: List[str] = Field(default_factory=list)
    domains: List[str] = Field(default_factory=list)
    experience: str = "Beginner"
    remote_only: bool = True
    paid_only: bool = False
    gsoc_only: bool = False
    keywords: List[str] = Field(default_factory=list)


class RecommendationRequest(BaseModel):
    preferences: UserPreferences
    resume_text: Optional[str] = None


class Internship(BaseModel):
    id: str
    company: str
    position: str
    location: str
    type: str
    duration: str
    stipend: str
    required_tech: List[str]
    domains: List[str]
    experience_level: str
    description: str
    url: Optional[str] = "#"
    company_url: Optional[str] = ""
    source: str = "Dataset"


class RecommendationResponse(BaseModel):
    matches: List[Internship]
    total: int

