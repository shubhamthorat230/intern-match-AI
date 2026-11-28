# Getting Real Adzuna API Credentials

## Step 1: Sign Up for Adzuna API
1. Go to https://developer.adzuna.com/
2. Click "Sign Up" or "Get API Key"
3. Fill out the registration form
4. Verify your email address
5. You'll receive your API credentials:
   - App ID (e.g., "12345678")
   - API Key (e.g., "abcdef123456789")

## Step 2: Set Your Credentials
Replace the test credentials in your environment:

### Option A: Environment Variables (Recommended)
```bash
export ADZUNA_APP_ID="your_real_app_id"
export ADZUNA_API_KEY="your_real_api_key"
```

### Option B: Direct in Code (for testing)
Edit api_server.py lines 16-17:
```python
ADZUNA_APP_ID = "your_real_app_id"
ADZUNA_API_KEY = "your_real_api_key"
```

## Step 3: Restart the Server
```bash
pkill -f api_server.py
python3 api_server.py &
```

## API Limits
- Free tier: 1,000 calls/month
- Rate limit: 1 call/second
- Perfect for internship searching!

## Countries Supported
- US: /us/search/1
- UK: /gb/search/1  
- CA: /ca/search/1
- AU: /au/search/1
- And many more!