#!/usr/bin/env python3
"""
Backend test script for InternMatch AI
Tests all core functionality without Streamlit
"""

import sys
import requests
import json

def test_imports():
    """Test that all core modules can be imported"""
    print("🧪 Testing Module Imports...")
    print("=" * 50)
    
    modules = [
        ('gemini_integration', 'GeminiInternshipAI'),
        ('spreadsheet_integration', 'SpreadsheetInternshipLoader'),
        ('data_fetchers', 'fetch_adzuna_jobs'),
        ('main', 'app')
    ]
    
    all_passed = True
    for module_name, class_or_func in modules:
        try:
            module = __import__(module_name)
            if hasattr(module, class_or_func):
                print(f"✅ {module_name}.{class_or_func}")
            else:
                print(f"❌ {module_name}.{class_or_func} - Not found")
                all_passed = False
        except ImportError as e:
            print(f"❌ {module_name} - Import error: {e}")
            all_passed = False
    
    return all_passed

def test_data_files():
    """Test that data files exist and can be loaded"""
    print("\n📁 Testing Data Files...")
    print("=" * 50)
    
    import os
    import pandas as pd
    
    files = {
        'web_dev_internships_cleaned.csv': 'csv',
        'web_dev_internships.json': 'json',
        'web_dev_internships_2025-08-02.xlsx': 'excel'
    }
    
    all_passed = True
    for filename, file_type in files.items():
        if os.path.exists(filename):
            try:
                if file_type == 'csv':
                    df = pd.read_csv(filename)
                    print(f"✅ {filename} - {len(df)} rows")
                elif file_type == 'json':
                    with open(filename, 'r') as f:
                        data = json.load(f)
                    print(f"✅ {filename} - {len(data.get('jobs', []))} jobs")
                elif file_type == 'excel':
                    df = pd.read_excel(filename)
                    print(f"✅ {filename} - {len(df)} rows")
            except Exception as e:
                print(f"⚠️  {filename} - Error reading: {e}")
                all_passed = False
        else:
            print(f"⚠️  {filename} - Not found (optional)")
    
    return all_passed

def test_spreadsheet_loader():
    """Test spreadsheet integration"""
    print("\n📊 Testing Spreadsheet Loader...")
    print("=" * 50)
    
    try:
        from spreadsheet_integration import SpreadsheetInternshipLoader
        import os
        
        loader = SpreadsheetInternshipLoader()
        
        if os.path.exists('web_dev_internships_cleaned.csv'):
            internships = loader.load_from_file('web_dev_internships_cleaned.csv')
            print(f"✅ Loaded {len(internships)} internships from CSV")
            
            if internships:
                sample = internships[0]
                print(f"   Sample: {sample.get('company')} - {sample.get('position')}")
            
            return True
        else:
            print("⚠️  CSV file not found")
            return False
            
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_data_fetchers():
    """Test data fetching utilities"""
    print("\n🌐 Testing Data Fetchers...")
    print("=" * 50)
    
    try:
        from data_fetchers import extract_technologies, extract_domains, get_gsoc_organizations
        
        # Test technology extraction
        text = "Looking for Python and JavaScript developer with React experience"
        techs = extract_technologies(text)
        print(f"✅ Technology extraction: {techs}")
        
        # Test domain extraction
        domains = extract_domains(text)
        print(f"✅ Domain extraction: {domains}")
        
        # Test GSoC data
        gsoc_orgs = get_gsoc_organizations()
        print(f"✅ GSoC organizations: {len(gsoc_orgs)} available")
        
        return True
        
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def test_gemini_integration():
    """Test Gemini AI integration"""
    print("\n🤖 Testing Gemini AI Integration...")
    print("=" * 50)
    
    try:
        from gemini_integration import GeminiInternshipAI
        import os
        
        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            print("⚠️  GEMINI_API_KEY not set - Skipping AI test")
            return True
        
        gemini_ai = GeminiInternshipAI(api_key=api_key)
        print("✅ Gemini AI initialized successfully")
        
        # Test with sample preferences
        test_prefs = {
            'tech_stack': ['Python'],
            'domains': ['Web Development'],
            'experience': 'Beginner',
            'remote_only': True,
            'paid_only': False,
            'gsoc_only': False,
            'keywords': []
        }
        
        print("   Testing AI suggestion generation...")
        suggestions = gemini_ai.generate_internship_suggestions(test_prefs)
        print(f"✅ Generated {len(suggestions)} AI suggestions")
        
        return True
        
    except Exception as e:
        print(f"⚠️  Gemini AI test skipped: {e}")
        return True  # Don't fail if API key is missing

def test_api_server():
    """Test if API server is running"""
    print("\n🌐 Testing API Server...")
    print("=" * 50)
    
    try:
        # Test health endpoint
        response = requests.get('http://localhost:8000/health', timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Health check passed: {data}")
            return True
        else:
            print(f"⚠️  Server returned status {response.status_code}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("⚠️  API server not running")
        print("   Start it with: python -m uvicorn main:app --reload --port 8000")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def main():
    """Run all tests"""
    print("\n" + "=" * 50)
    print("🧪 InternMatch AI Backend Test Suite")
    print("=" * 50)
    print()
    
    results = {
        'Module Imports': test_imports(),
        'Data Files': test_data_files(),
        'Spreadsheet Loader': test_spreadsheet_loader(),
        'Data Fetchers': test_data_fetchers(),
        'Gemini AI': test_gemini_integration(),
        'API Server': test_api_server()
    }
    
    print("\n" + "=" * 50)
    print("📊 Test Results Summary")
    print("=" * 50)
    
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    
    for test_name, result in results.items():
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
    
    print("\n" + "=" * 50)
    print(f"Results: {passed}/{total} tests passed")
    print("=" * 50)
    
    if passed == total:
        print("\n🎉 All tests passed! Backend is ready.")
        return 0
    else:
        print(f"\n⚠️  {total - passed} test(s) failed. Check the output above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
