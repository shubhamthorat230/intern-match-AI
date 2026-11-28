from __future__ import annotations

import logging
import tempfile
from pathlib import Path

import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from .schemas import RecommendationRequest, RecommendationResponse
from .services.recommendation_service import RecommendationService

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="InternMatch AI API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

recommendation_service = RecommendationService()


@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/internships")
def list_internships(limit: int = 50):
    return recommendation_service.list_internships(limit=limit)


@app.post("/recommend", response_model=RecommendationResponse)
def recommend(payload: RecommendationRequest):
    try:
        return recommendation_service.recommend(payload.preferences)
    except Exception as exc:  # pragma: no cover - surface backend issues
        logger.exception("Recommendation failed")
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="File name missing.")

    suffix = Path(file.filename).suffix
    if suffix.lower() not in {".csv", ".xlsx"}:
        raise HTTPException(status_code=400, detail="Only CSV or XLSX files supported.")

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = Path(tmp.name)

    try:
        if suffix.lower() == ".csv":
            df = pd.read_csv(tmp_path)
        else:
            df = pd.read_excel(tmp_path)
        ingested = len(df.index)
        logger.info("Uploaded %s rows from %s", ingested, file.filename)
    finally:
        tmp_path.unlink(missing_ok=True)

    return {"message": f"Uploaded {ingested} rows from {file.filename}"}

