# InternMatch AI Backend

FastAPI service that exposes the internship recommendation features for the new React frontend.

## Quick start

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # or source .venv/bin/activate on macOS/Linux
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The API will run on `http://localhost:8000`.

## Endpoints

- `GET /health` – sanity check
- `GET /internships?limit=50` – list cached internships
- `POST /recommend` – run the recommender using the same CSV + scoring logic as the Streamlit app
- `POST /upload` – upload a CSV/XLSX file to inspect (stub for now)

## Environment

The service loads `web_dev_internships_cleaned.csv` from the original Streamlit project to keep results identical. Update the file in `Landing Page/` and restart the API to refresh the dataset.

