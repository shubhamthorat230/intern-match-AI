#!/usr/bin/env python3
"""
FastAPI Backend for InternMatch AI
Provides REST API endpoints for internship matching and recommendations
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import List, Optional
from pydantic import BaseModel
import os
import uvicorn

# Import core logic modules
from gemini_integration import GeminiInternshipAI
from spreadsheet_integration import SpreadsheetInternshipLoader
from data_fetchers import fetch_adzuna_jobs, fetch_remotive_jobs, get_gsoc_organizations

# Initialize FastAPI app
app = FastAPI(
    title="InternMatch AI API",
    description="AI-powered internship matching and recommendation system",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI and data loaders
gemini_ai = GeminiInternshipAI()
spreadsheet_loader = SpreadsheetInternshipLoader()

# Pydantic models for request/response
class UserPreferences(BaseModel):
    tech_stack: List[str] = []
    domains: List[str] = []
    experience: str = "Beginner"
    remote_only: bool = False
    paid_only: bool = False
    gsoc_only: bool = False
    keywords: List[str] = []

class InternshipMatch(BaseModel):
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
    url: str
    source: str
    match_score: Optional[int] = None
    company_url: Optional[str] = None

# Health check endpoint
@app.get("/")
async def root():
    return {
        "message": "InternMatch AI API is running",
        "version": "2.0.0",
        "status": "healthy"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "InternMatch AI"}

# Gemini AI endpoints
@app.post("/api/gemini/suggestions")
async def get_gemini_suggestions(preferences: UserPreferences):
    """Generate AI-powered internship suggestions using Gemini"""
    try:
        user_prefs = preferences.dict()
        suggestions = gemini_ai.generate_internship_suggestions(user_prefs)
        return {"success": True, "count": len(suggestions), "suggestions": suggestions}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini AI error: {str(e)}")

@app.post("/api/gemini/insights")
async def get_career_insights(preferences: UserPreferences):
    """Get personalized career insights from Gemini AI"""
    try:
        user_prefs = preferences.dict()
        insights = gemini_ai.generate_career_insights(user_prefs)
        return {"success": True, "insights": insights}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gemini AI error: {str(e)}")

# Data source endpoints
@app.get("/api/internships/spreadsheet")
async def get_spreadsheet_internships(
    file_path: str = Query(default="web_dev_internships_cleaned.csv")
):
    """Load internships from spreadsheet data"""
    try:
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="Spreadsheet file not found")
        
        internships = spreadsheet_loader.load_from_file(file_path)
        return {
            "success": True,
            "count": len(internships),
            "source": "spreadsheet",
            "internships": internships
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error loading spreadsheet: {str(e)}")

@app.get("/api/internships/adzuna")
async def get_adzuna_internships(
    tech: str = Query(default="python"),
    location: str = Query(default="us")
):
    """Fetch internships from Adzuna API"""
    try:
        internships = fetch_adzuna_jobs(tech, location)
        return {
            "success": True,
            "count": len(internships),
            "source": "adzuna",
            "internships": internships
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Adzuna API error: {str(e)}")

@app.get("/api/internships/remotive")
async def get_remotive_internships():
    """Fetch remote internships from Remotive API"""
    try:
        internships = fetch_remotive_jobs()
        return {
            "success": True,
            "count": len(internships),
            "source": "remotive",
            "internships": internships
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Remotive API error: {str(e)}")

# Main matching endpoint
@app.post("/api/match")
async def match_internships(preferences: UserPreferences):
    """
    Main endpoint: Match internships based on user preferences
    Combines data from multiple sources and ranks by relevance
    """
    try:
        user_prefs = preferences.dict()
        all_matches = []
        
        # 1. Load spreadsheet data
        try:
            if os.path.exists('web_dev_internships_cleaned.csv'):
                spreadsheet_jobs = spreadsheet_loader.load_from_file('web_dev_internships_cleaned.csv')
                all_matches.extend(spreadsheet_jobs)
        except Exception as e:
            print(f"Spreadsheet loading error: {e}")
        
        # 2. Fetch from Adzuna
        try:
            if user_prefs.get('tech_stack'):
                tech = user_prefs['tech_stack'][0].lower()
                adzuna_jobs = fetch_adzuna_jobs(tech)
                all_matches.extend(adzuna_jobs)
        except Exception as e:
            print(f"Adzuna API error: {e}")
        
        # 3. Fetch from Remotive
        try:
            remotive_jobs = fetch_remotive_jobs()
            all_matches.extend(remotive_jobs)
        except Exception as e:
            print(f"Remotive API error: {e}")
        
        # 4. Get Gemini AI suggestions
        try:
            ai_suggestions = gemini_ai.generate_internship_suggestions(user_prefs)
            all_matches.extend(ai_suggestions)
        except Exception as e:
            print(f"Gemini AI error: {e}")
        
        # 5. Apply filters and calculate match scores
        filtered_matches = apply_filters(all_matches, user_prefs)
        ranked_matches = calculate_match_scores(filtered_matches, user_prefs)
        
        return {
            "success": True,
            "total_matches": len(ranked_matches),
            "preferences": user_prefs,
            "matches": ranked_matches[:50]  # Return top 50 matches
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Matching error: {str(e)}")

# Helper functions
def apply_filters(internships: List[dict], preferences: dict) -> List[dict]:
    """Apply user filters to internship list"""
    filtered = internships
    
    if preferences.get('remote_only'):
        filtered = [i for i in filtered if 'remote' in i.get('location', '').lower() or i.get('type', '').lower() == 'remote']
    
    if preferences.get('paid_only'):
        filtered = [i for i in filtered if i.get('stipend', '').lower() not in ['unpaid', 'volunteer', '']]
    
    if preferences.get('gsoc_only'):
        filtered = [i for i in filtered if i.get('source', '') == 'GSoC']
    
    return filtered

def calculate_match_scores(internships: List[dict], preferences: dict) -> List[dict]:
    """Calculate match scores based on user preferences"""
    scored_internships = []
    
    for internship in internships:
        score = 0
        
        # Tech stack matching (40%)
        if preferences.get('tech_stack'):
            tech_matches = sum(1 for tech in preferences['tech_stack'] 
                             if tech.lower() in str(internship.get('required_tech', [])).lower())
            tech_score = (tech_matches / len(preferences['tech_stack'])) * 40
            score += tech_score
        
        # Domain matching (30%)
        if preferences.get('domains'):
            domain_matches = sum(1 for domain in preferences['domains'] 
                               if domain.lower() in str(internship.get('domains', [])).lower())
            domain_score = (domain_matches / len(preferences['domains'])) * 30
            score += domain_score
        
        # Experience level matching (20%)
        if preferences.get('experience'):
            if internship.get('experience_level', '').lower() == preferences['experience'].lower():
                score += 20
        
        # Location preference (10%)
        if preferences.get('remote_only') and 'remote' in internship.get('location', '').lower():
            score += 10
        
        internship['match_score'] = int(score)
        scored_internships.append(internship)
    
    # Sort by match score (descending)
    scored_internships.sort(key=lambda x: x.get('match_score', 0), reverse=True)
    
    return scored_internships

# Run the server
if __name__ == "__main__":
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        log_level="info"
    )


# Feedback endpoint
@app.post("/api/feedback")
async def submit_feedback(feedback: dict):
    """Submit user feedback"""
    try:
        # Log feedback (in production, save to database or send email)
        print(f"📝 Feedback received:")
        print(f"   From: {feedback.get('name')} ({feedback.get('email')})")
        print(f"   Category: {feedback.get('category')}")
        print(f"   Subject: {feedback.get('subject')}")
        print(f"   Message: {feedback.get('message')}")
        
        # In production, you would:
        # 1. Save to database
        # 2. Send email notification
        # 3. Create support ticket
        
        return {
            "success": True,
            "message": "Feedback submitted successfully. We'll get back to you soon!"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error submitting feedback: {str(e)}")
