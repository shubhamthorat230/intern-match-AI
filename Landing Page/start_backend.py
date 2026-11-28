#!/usr/bin/env python3
"""
Backend startup script for InternMatch AI
Starts the FastAPI server with proper configuration
"""

import os
import sys
import subprocess
from pathlib import Path

def check_dependencies():
    """Check if required dependencies are installed"""
    print("🔍 Checking dependencies...")
    
    required_packages = {
        'fastapi': 'fastapi',
        'uvicorn': 'uvicorn',
        'pydantic': 'pydantic',
        'requests': 'requests',
        'pandas': 'pandas',
        'google.generativeai': 'google-generativeai'
    }
    
    missing = []
    for import_name, package_name in required_packages.items():
        try:
            if '.' in import_name:
                parts = import_name.split('.')
                __import__(parts[0])
            else:
                __import__(import_name)
            print(f"✅ {package_name}")
        except ImportError:
            print(f"❌ {package_name} - MISSING")
            missing.append(package_name)
    
    if missing:
        print(f"\n⚠️  Missing packages: {', '.join(missing)}")
        print("Installing missing packages...")
        subprocess.run([sys.executable, "-m", "pip", "install", "-r", "requirements.txt"])
        print("\n✅ Dependencies installed. Please restart the script.")
        return False
    
    return True

def check_data_files():
    """Check if required data files exist"""
    print("\n📁 Checking data files...")
    
    data_files = [
        'web_dev_internships_cleaned.csv',
        'web_dev_internships.json'
    ]
    
    for file in data_files:
        if Path(file).exists():
            print(f"✅ {file}")
        else:
            print(f"⚠️  {file} - Not found (optional)")

def check_api_keys():
    """Check if API keys are configured"""
    print("\n🔑 Checking API keys...")
    
    gemini_key = os.getenv('GEMINI_API_KEY')
    adzuna_id = os.getenv('ADZUNA_APP_ID')
    adzuna_key = os.getenv('ADZUNA_API_KEY')
    
    if gemini_key:
        print("✅ Gemini API key configured")
    else:
        print("⚠️  Gemini API key not set (AI features will be limited)")
    
    if adzuna_id and adzuna_key:
        print("✅ Adzuna API credentials configured")
    else:
        print("⚠️  Adzuna API credentials not set (using fallback data)")
    
    print("\n💡 Tip: Copy .env.example to .env and add your API keys")

def start_server():
    """Start the FastAPI server"""
    print("\n🚀 Starting InternMatch AI Backend...")
    print("=" * 50)
    
    port = int(os.getenv('PORT', 8000))
    host = os.getenv('HOST', '0.0.0.0')
    
    print(f"\n📍 Server will run at: http://localhost:{port}")
    print(f"📍 API docs available at: http://localhost:{port}/docs")
    print(f"📍 Alternative docs at: http://localhost:{port}/redoc")
    print("\n⏹️  Press CTRL+C to stop the server\n")
    
    try:
        import uvicorn
        uvicorn.run(
            "main:app",
            host=host,
            port=port,
            reload=True,
            log_level="info"
        )
    except KeyboardInterrupt:
        print("\n\n👋 Server stopped")
    except Exception as e:
        print(f"\n❌ Error starting server: {e}")
        sys.exit(1)

def main():
    """Main startup function"""
    print("=" * 50)
    print("🚀 InternMatch AI - Backend Startup")
    print("=" * 50)
    print()
    
    # Check dependencies
    if not check_dependencies():
        print("\n⚠️  Please install dependencies and try again")
        return
    
    # Check data files
    check_data_files()
    
    # Check API keys
    check_api_keys()
    
    # Start server
    start_server()

if __name__ == "__main__":
    main()
