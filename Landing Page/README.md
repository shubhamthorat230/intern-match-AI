# InternMatch AI 🚀

An intelligent internship matching platform powered by Google Gemini AI that helps students find perfect tech internships based on their skills and interests.

## 🏗️ Architecture

**Modern FastAPI Backend + React-Ready Frontend**

```
Frontend (React/HTML) ←→ FastAPI REST API ←→ AI & Data Sources
```

## Features

### 1. User Input Form
- **Tech Stack Selection**: Choose from popular technologies (JavaScript, Python, React, etc.)
- **Domain Preferences**: Select areas of interest (Web Dev, ML, Data Science, etc.)
- **Experience Level**: Beginner, Intermediate, or Advanced
- **Filters**: Remote only, paid positions, GSoC only
- **Keywords**: Additional search terms for targeted results

### 2. AI-Powered Enhancement (NEW!)
- **Gemini AI Integration**: Google's advanced AI generates personalized internship suggestions
- **Career Insights**: AI-powered career path recommendations and skill development advice
- **Industry Intelligence**: Real-time trends and application tips tailored to your profile
- **Enhanced Matching**: AI analyzes your preferences to suggest opportunities you might miss

### 3. Multiple Data Sources
- **Adzuna API**: Comprehensive job search with internship filtering across multiple countries
- **Remotive API**: Real-time remote job listings filtered for internships
- **Google Summer of Code**: Curated list of GSoC organizations with tech stacks
- **Gemini AI**: AI-generated internship opportunities based on your profile
- **Smart Filtering**: Keyword-based matching and relevance scoring

### 3. Intelligent Matching
- **Match Score Algorithm**: Weighted scoring based on:
  - Tech stack overlap (40%)
  - Domain alignment (30%) 
  - Experience level fit (20%)
  - Location preference (10%)
- **Advanced Filtering**: Apply user preferences and requirements
- **Ranking System**: Sort results by match percentage

### 4. Rich UI Output
- **Streamlit Dashboard**: Clean, interactive interface
- **Match Cards**: Detailed internship information with scores
- **Source Badges**: Distinguish between Remotive and GSoC opportunities
- **Apply Links**: Direct links to application pages

## Quick Start

### Backend Setup

```bash
# Install dependencies
pip install -r requirements.txt

# Start the FastAPI backend
python -m uvicorn main:app --reload --port 8000

# Or use the startup script
python start_backend.py
```

### Access the API
- **API Base**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

### Frontend Options
1. **React Frontend**: Connect to the API at `http://localhost:8000`
2. **Static HTML**: Open `index.html` in your browser (already configured)

## Usage

1. **Set Your Preferences**: Use the sidebar to select your tech stack, domains, and filters
2. **Find Matches**: Click "Find My Perfect Internships" to search
3. **Review Results**: Browse matched opportunities with scores and details
4. **Apply**: Click apply buttons to visit official application pages

## Data Sources

- **Adzuna API**: Comprehensive job search API with excellent internship coverage
- **Remotive Jobs API**: Live remote job listings filtered for internships  
- **GSoC Organizations**: Curated database of Google Summer of Code participating organizations
- **Fallback Data**: Sample internships when APIs are unavailable

### Getting Real Adzuna API Access

For production use with real Adzuna data:

1. Sign up at [Adzuna Developer Portal](https://developer.adzuna.com/)
2. Get your free API credentials (App ID and API Key)
3. Set environment variables:
   ```bash
   export ADZUNA_APP_ID="your_app_id"
   export ADZUNA_API_KEY="your_api_key"
   ```
4. Restart the API server

The current demo uses sample data when API credentials aren't available.

## Tech Stack

- **Backend**: Python, FastAPI, Uvicorn
- **Frontend**: HTML, CSS, JavaScript (React-ready)
- **AI**: Google Gemini AI
- **APIs**: Adzuna, Remotive, GSoC
- **Data Processing**: Pandas, Requests

## Architecture

```
User Input → Preference Processing → API Calls → Data Filtering → Match Scoring → Results Display
```

## Match Scoring Algorithm

The system calculates match scores using weighted criteria:

1. **Tech Stack Matching (40%)**: Overlap between user skills and job requirements
2. **Domain Alignment (30%)**: Relevance to user's preferred work areas  
3. **Experience Level (20%)**: Fit between user level and position requirements
4. **Location Preference (10%)**: Remote vs on-site preferences

## Future Enhancements

- [ ] Resume analysis and tips using GPT
- [ ] More data sources (AngelList, LinkedIn, etc.)
- [ ] User accounts and saved searches
- [ ] Email notifications for new matches
- [ ] Company culture and review integration

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT License - feel free to use and modify as needed.