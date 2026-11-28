# Gemini AI Integration Setup Guide

## Overview
InternMatch AI now includes Google Gemini AI integration to provide:
- AI-generated internship suggestions tailored to your profile
- Personalized career insights and recommendations
- Enhanced job descriptions with AI-powered analysis
- Industry trends and application tips

## Setup Instructions

### 1. Get Gemini API Key
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. Set Environment Variable
Set your Gemini API key as an environment variable:

**Linux/Mac:**
```bash
export GEMINI_API_KEY="your_api_key_here"
```

**Windows:**
```cmd
set GEMINI_API_KEY=your_api_key_here
```

**Or create a `.env` file:**
```
GEMINI_API_KEY=your_api_key_here
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Run the Application
```bash
# Start the API server (includes Gemini endpoints)
python api_server.py

# In another terminal, serve the frontend
python -m http.server 3000
```

## New Features

### AI-Powered Internship Suggestions
- **Endpoint:** `http://localhost:8080/api/gemini-suggestions`
- **Description:** Generates personalized internship opportunities based on your tech stack, domains, and experience level
- **Parameters:** tech_stack, domains, experience, remote_only, paid_only, keywords

### Career Insights
- **Endpoint:** `http://localhost:8080/api/gemini-insights`
- **Description:** Provides career path recommendations, skills to develop, industry trends, and application tips
- **Parameters:** tech_stack, domains, experience, keywords, matches_count

### Enhanced Internships
- **Endpoint:** `http://localhost:8080/api/enhanced-internships`
- **Description:** Combines real job data with AI-generated suggestions for comprehensive results
- **Parameters:** tech (technology focus)

## How It Works

1. **User Input Processing:** Your preferences (tech stack, domains, experience) are sent to Gemini AI
2. **AI Analysis:** Gemini analyzes your profile and generates relevant suggestions
3. **Result Integration:** AI suggestions are combined with real job data from Adzuna, Remotive, and other sources
4. **Personalized Insights:** Career advice and industry insights are generated based on your specific interests

## Features in the UI

### AI Career Insights Panel
When you search for internships, you'll see a new AI-powered insights panel showing:
- 🚀 **Career Paths:** Recommended career trajectories
- 📚 **Skills to Develop:** Next skills to learn
- 📈 **Industry Trends:** Current market trends
- 💡 **Application Tips:** Personalized advice
- 🎯 **Long-term Advice:** Strategic career guidance

### Enhanced Results
- AI-generated internship suggestions are marked with "Gemini AI" source
- Results include both real job postings and AI-generated opportunities
- Enhanced matching algorithm considers AI insights

## Troubleshooting

### Common Issues

1. **"Gemini API key is required" Error**
   - Make sure GEMINI_API_KEY environment variable is set
   - Verify your API key is valid and active

2. **"Gemini AI failed" Error**
   - Check your internet connection
   - Verify API key permissions
   - Check if you've exceeded API quota

3. **No AI Suggestions Appearing**
   - AI suggestions will show as "Gemini AI" source in results
   - If API fails, regular job results will still appear
   - Check browser console for error messages

### API Limits
- Gemini API has rate limits and quotas
- Free tier: 60 requests per minute
- If limits are exceeded, the app falls back to regular job sources

## Example Usage

```javascript
// Frontend integration example
const userPrefs = {
    tech_stack: ['JavaScript', 'React', 'Python'],
    domains: ['Web Development', 'Data Science'],
    experience: 'Beginner',
    remote_only: true,
    paid_only: true,
    keywords: ['startup', 'fintech']
};

// This will now include AI suggestions automatically
const matches = await internMatchAI.findMatches();
```

## Benefits

1. **Personalized Recommendations:** AI understands your unique profile
2. **Career Guidance:** Get insights beyond just job listings
3. **Market Intelligence:** Stay updated on industry trends
4. **Application Strategy:** Receive targeted advice for better success rates
5. **Comprehensive Results:** Combine real jobs with AI-generated opportunities

## Privacy & Data

- Your preferences are sent to Google's Gemini API for processing
- No personal information is stored permanently
- API calls are made server-side to protect your API key
- All data processing follows Google's AI usage policies

## Support

If you encounter issues:
1. Check the console logs for detailed error messages
2. Verify your API key setup
3. Ensure all dependencies are installed
4. Check network connectivity

The application will continue to work without Gemini AI if the integration fails, falling back to regular job sources.