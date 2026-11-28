# 🚀 Quick Start Guide - InternMatch AI Backend

## ⚡ 30-Second Setup

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Start the backend
python -m uvicorn main:app --reload --port 8000

# 3. Open API docs
# Visit: http://localhost:8000/docs
```

## 🎯 Essential Commands

### Start Backend
```bash
python -m uvicorn main:app --reload --port 8000
```

### Test Backend
```bash
python test_backend.py
```

### Health Check
```bash
curl http://localhost:8000/health
```

## 📡 Key API Endpoints

### Match Internships
```bash
curl -X POST http://localhost:8000/api/match \
  -H "Content-Type: application/json" \
  -d '{
    "tech_stack": ["Python", "JavaScript"],
    "domains": ["Web Development"],
    "experience": "Beginner",
    "remote_only": true
  }'
```

### Get AI Suggestions
```bash
curl -X POST http://localhost:8000/api/gemini/suggestions \
  -H "Content-Type: application/json" \
  -d '{
    "tech_stack": ["React"],
    "domains": ["Web Development"],
    "experience": "Beginner"
  }'
```

### Load Spreadsheet Data
```bash
curl http://localhost:8000/api/internships/spreadsheet
```

## 🔌 Frontend Integration

### JavaScript/React
```javascript
const API_URL = 'http://localhost:8000';

// Match internships
const response = await fetch(`${API_URL}/api/match`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    tech_stack: ['Python'],
    domains: ['Web Development'],
    experience: 'Beginner',
    remote_only: true
  })
});

const data = await response.json();
console.log(`Found ${data.total_matches} matches`);
```

## 🔧 Configuration

### Environment Variables (.env)
```env
GEMINI_API_KEY=your_key_here
ADZUNA_APP_ID=your_app_id
ADZUNA_API_KEY=your_api_key
PORT=8000
```

## 📚 Documentation

- **API Docs**: http://localhost:8000/docs
- **Backend Guide**: `BACKEND_README.md`
- **Migration Info**: `MIGRATION_SUMMARY.md`
- **Full Deliverables**: `DELIVERABLES.md`

## ✅ Verification

```bash
# Run all tests
python test_backend.py

# Expected output:
# 🎉 All tests passed! Backend is ready.
```

## 🐛 Troubleshooting

### Port in use?
```bash
# Windows
netstat -ano | findstr :8000

# Use different port
python -m uvicorn main:app --reload --port 8001
```

### Import errors?
```bash
pip install -r requirements.txt --force-reinstall
```

## 🎉 You're Ready!

Backend is running at: **http://localhost:8000**

Start building your frontend! 🚀
