#!/usr/bin/env python3
"""
Script to help you get real Adzuna API credentials and test real internship data
"""

import requests
import os
import webbrowser
import time

def check_credentials():
    """Check if real API credentials are set"""
    app_id = os.getenv('ADZUNA_APP_ID', 'test')
    api_key = os.getenv('ADZUNA_API_KEY', 'test')
    
    if app_id == 'test' or api_key == 'test':
        return False, app_id, api_key
    return True, app_id, api_key

def get_credentials_instructions():
    """Show instructions to get real API credentials"""
    print("🔑 Getting Real Adzuna API Credentials")
    print("=" * 50)
    print()
    print("1. Go to: https://developer.adzuna.com/")
    print("2. Click 'Sign Up' or 'Get API Key'")
    print("3. Fill out the registration form")
    print("4. Verify your email")
    print("5. Get your credentials:")
    print("   - App ID (numbers)")
    print("   - API Key (letters/numbers)")
    print()
    print("6. Set them as environment variables:")
    print("   export ADZUNA_APP_ID='your_app_id'")
    print("   export ADZUNA_API_KEY='your_api_key'")
    print()
    print("7. Restart this script")
    print()
    
    # Open the registration page
    try:
        webbrowser.open('https://developer.adzuna.com/')
        print("✅ Opened Adzuna Developer Portal in your browser")
    except:
        print("❌ Could not open browser automatically")
    
    return False

def test_real_api(app_id, api_key):
    """Test the real Adzuna API with actual credentials"""
    print("🧪 Testing Real Adzuna API")
    print("=" * 30)
    
    # Test different search queries
    test_queries = [
        "python internship",
        "javascript intern", 
        "data science graduate",
        "software engineering entry level"
    ]
    
    for query in test_queries:
        print(f"\n🔍 Searching: {query}")
        
        url = "https://api.adzuna.com/v1/api/jobs/us/search/1"
        params = {
            'app_id': app_id,
            'app_key': api_key,
            'what': query,
            'results_per_page': 10,
            'sort_by': 'date'
        }
        
        try:
            response = requests.get(url, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                results = data.get('results', [])
                
                print(f"✅ Found {len(results)} jobs")
                
                # Show first few results
                for i, job in enumerate(results[:3]):
                    title = job.get('title', 'No title')
                    company = job.get('company', {}).get('display_name', 'Unknown')
                    location = job.get('location', {}).get('display_name', 'Unknown')
                    salary_min = job.get('salary_min')
                    salary_max = job.get('salary_max')
                    
                    salary = "Not specified"
                    if salary_min and salary_max:
                        salary = f"${salary_min:,.0f} - ${salary_max:,.0f}"
                    elif salary_min:
                        salary = f"${salary_min:,.0f}+"
                    
                    print(f"   {i+1}. {title}")
                    print(f"      Company: {company}")
                    print(f"      Location: {location}")
                    print(f"      Salary: {salary}")
                
            elif response.status_code == 401:
                print("❌ Authentication failed - check your credentials")
                return False
            elif response.status_code == 429:
                print("⚠️  Rate limit exceeded - wait a moment")
                time.sleep(2)
            else:
                print(f"❌ API error: {response.status_code}")
                
        except Exception as e:
            print(f"❌ Request failed: {e}")
    
    return True

def main():
    print("🚀 InternMatch AI - Real Data Setup")
    print("=" * 40)
    print()
    
    # Check if credentials are set
    has_real_creds, app_id, api_key = check_credentials()
    
    if not has_real_creds:
        print("❌ Using test credentials - no real data available")
        print()
        get_credentials_instructions()
        return
    
    print("✅ Real API credentials found!")
    print(f"   App ID: {app_id}")
    print(f"   API Key: {api_key[:8]}...")
    print()
    
    # Test the real API
    if test_real_api(app_id, api_key):
        print("\n🎉 Success! Your API credentials work!")
        print("\nNext steps:")
        print("1. Restart your API server: python3 api_server.py")
        print("2. Open index.html in your browser")
        print("3. Search for internships with real data!")
        
        # Test local server if running
        try:
            response = requests.get('http://localhost:8080/api/adzuna-jobs?tech=python', timeout=5)
            if response.status_code == 200:
                data = response.json()
                if data.get('jobs'):
                    print(f"\n✅ Local server working: {len(data['jobs'])} jobs found")
                else:
                    print(f"\n⚠️  Local server running but no jobs found")
            else:
                print(f"\n❌ Local server error: {response.status_code}")
        except:
            print("\n⚠️  Local server not running - start with: python3 api_server.py &")
    else:
        print("\n❌ API test failed - check your credentials")

if __name__ == "__main__":
    main()