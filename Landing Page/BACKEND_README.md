# InternMatch AI - FastAPI Backend

Modern REST API backend for the InternMatch AI internship matching platform.

## 🏗️ Architecture

```
Frontend (React/HTML) ←→ FastAPI Backend ←→ Data Sources
                                          ├── Gemini AI
                                          ├── Adzuna API
                                          ├── Remotive API
                                          ├── Spreadsheet Data
                                          └── GSoC Organizations
```

## 📁 Project Structure

```
Landing Page/
├── main.py                          # FastAPI application entry point
├── data_fetchers.py                 # Data fetching utilities
├── gemini_integration.py            # Gemini AI integration
├── spreadsheet_integration.py       # Spreadsheet data loader
├── linkedin_unstop_integration.py   # LinkedIn/Unstop integration
├── requirements.txt                 # Python dependencies
├── start_backend.py                 # Backend startup script
├── .env.example                     # Environment variables template
│
├── Data Files/
│   ├── web_dev_internships_cleaned.csv
│   ├── web_dev_internships.json
│   └── web_dev_internships_2025-08-02.xlsx
│
└── Frontend/
    ├── index.html
    ├── script.js
    └── styles.css
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure Environment Variables

```bash
cp .env.example .env
# Edit .env and add your API keys
```

### 3. Start the Backend

```bash
python start_backend.py
```

Or directly with uvicorn:

```bash
uvicorn main:app --reload --port 8000
```

### 4. Access the API

- **API Base URL**: http://localhost:8000
- **Interactive Docs**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc

## 📡 API Endpoints

### Health Check

```http
GET /
GET /health
```

Returns server status and version.

### Gemini AI Endpoints

#### Generate Internship Suggestions

```http
POST /api/gemini/suggestions
Content-Type: application/json

{
  "tech_stack": ["Python", "JavaScript"],
  "domains": ["Web Development", "Data Science"],
  "experience": "Beginner",
  "remote_only": true,
  "paid_only": false,
  "gsoc_only": false,
  "keywords": ["startup", "fintech"]
}
```

#### Get Career Insights

```http
POST /api/gemini/insights
Content-Type: application/json

{
  "tech_stack": ["React", "Node.js"],
  "domains": ["Web Development"],
  "experience": "Intermediate"
}
```

### Data Source Endpoints

#### Get Spreadsheet Internships

```http
GET /api/internships/spreadsheet?file_path=web_dev_internships_cleaned.csv
```

#### Get Adzuna Internships

```http
GET /api/internships/adzuna?tech=python&location=us
```

#### Get Remotive Internships

```http
GET /api/internships/remotive
```

### Main Matching Endpoint

#### Match Internships

```http
POST /api/match
Content-Type: application/json

{
  "tech_stack": ["Python", "JavaScript", "React"],
  "domains": ["Web Development", "Machine Learning"],
  "experience": "Beginner",
  "remote_only": true,
  "paid_only": false,
  "gsoc_only": false,
  "keywords": ["AI", "startup"]
}
```

**Response:**

```json
{
  "success": true,
  "total_matches": 45,
  "preferences": {...},
  "matches": [
    {
      "id": "spreadsheet_123",
      "company": "Tech Startup Inc",
      "position": "Software Engineering Intern",
      "location": "Remote",
      "type": "Remote",
      "duration": "3 months",
      "stipend": "$2000/month",
      "required_tech": ["Python", "React", "Node.js"],
      "domains": ["Web Development"],
      "experience_level": "Beginner",
      "description": "Exciting opportunity to work on...",
      "url": "https://linkedin.com/jobs/...",
      "source": "Spreadsheet Data",
      "match_score": 85,
      "company_url": "https://linkedin.com/company/..."
    }
  ]
}
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file with:

```env
# Required
GEMINI_API_KEY=your_gemini_api_key

# Optional (for enhanced features)
ADZUNA_APP_ID=your_adzuna_app_id
ADZUNA_API_KEY=your_adzuna_api_key

# Server
PORT=8000
HOST=0.0.0.0
```

### Getting API Keys

#### Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Add to `.env` file

#### Adzuna API Credentials
1. Visit [Adzuna Developer Portal](https://developer.adzuna.com/)
2. Sign up and get your App ID and API Key
3. Add to `.env` file

## 🧪 Testing the Backend

### Using curl

```bash
# Health check
curl http://localhost:8000/health

# Match internships
curl -X POST http://localhost:8000/api/match \
  -H "Content-Type: application/json" \
  -d '{
    "tech_stack": ["Python"],
    "domains": ["Web Development"],
    "experience": "Beginner",
    "remote_only": true
  }'
```

### Using Python

```python
import requests

# Match internships
response = requests.post(
    "http://localhost:8000/api/match",
    json={
        "tech_stack": ["Python", "JavaScript"],
        "domains": ["Web Development"],
        "experience": "Beginner",
        "remote_only": True
    }
)

data = response.json()
print(f"Found {data['total_matches']} matches")
```

### Using the Interactive Docs

1. Open http://localhost:8000/docs
2. Click on any endpoint
3. Click "Try it out"
4. Fill in the parameters
5. Click "Execute"

## 🔌 Connecting Frontend

### React Example

```javascript
const API_BASE_URL = 'http://localhost:8000';

async function matchInternships(preferences) {
  const response = await fetch(`${API_BASE_URL}/api/match`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(preferences),
  });
  
  const data = await response.json();
  return data.matches;
}

// Usage
const matches = await matchInternships({
  tech_stack: ['React', 'Node.js'],
  domains: ['Web Development'],
  experience: 'Beginner',
  remote_only: true
});
```

### Vanilla JavaScript Example

```javascript
fetch('http://localhost:8000/api/match', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    tech_stack: ['Python'],
    domains: ['Data Science'],
    experience: 'Beginner'
  })
})
.then(response => response.json())
.then(data => {
  console.log(`Found ${data.total_matches} matches`);
  data.matches.forEach(match => {
    console.log(`${match.company} - ${match.position}`);
  });
});
```

## 📊 Data Sources

### 1. Spreadsheet Data (489 internships)
- Source: `web_dev_internships_cleaned.csv`
- Contains: Real web development internships with LinkedIn links
- Format: CSV with company, position, location, URLs, etc.

### 2. Adzuna API
- Real-time job listings from multiple countries
- Filtered for internship positions
- Includes salary information

### 3. Remotive API
- Remote job listings
- Filtered for entry-level/internship positions
- Updated regularly

### 4. Gemini AI
- AI-generated personalized suggestions
- Based on user preferences and market trends
- Includes learning outcomes and career insights

### 5. GSoC Organizations
- Google Summer of Code participating organizations
- Open source internship opportunities
- Includes tech stack and domain information

## 🛠️ Development

### Running in Development Mode

```bash
uvicorn main:app --reload --port 8000
```

### Running in Production

```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Adding New Endpoints

1. Open `main.py`
2. Add your endpoint function:

```python
@app.get("/api/your-endpoint")
async def your_endpoint():
    return {"message": "Hello World"}
```

3. The server will auto-reload (in dev mode)

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Kill process on port 8000
lsof -ti:8000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :8000   # Windows
```

### Import Errors

```bash
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall
```

### API Key Issues

- Check `.env` file exists and has correct keys
- Verify API keys are valid
- Check for trailing spaces in keys

## 📝 License

MIT License - See LICENSE file for details

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues or questions:
- Check the [API Documentation](http://localhost:8000/docs)
- Review the troubleshooting section
- Open an issue on GitHub
