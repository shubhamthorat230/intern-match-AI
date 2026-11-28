#!/usr/bin/env python3
"""
API server to fetch internship jobs from multiple sources including Adzuna API and Gemini AI
This bypasses CORS issues by running on the backend
"""

import requests
import json
from http.server import HTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import threading
import time
import os
from gemini_integration import GeminiInternshipAI
from spreadsheet_integration import SpreadsheetInternshipLoader

# Adzuna API Configuration
ADZUNA_APP_ID = os.getenv('ADZUNA_APP_ID', '2abbcd2d')  # Your real App ID
ADZUNA_API_KEY = os.getenv('ADZUNA_API_KEY', '81260b710d53b47785bad0e946eabb85')  # Your real API Key
ADZUNA_BASE_URL = 'https://api.adzuna.com/v1/api/jobs'

class InternshipAPIHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        parsed_path = urlparse(self.path)
        query_params = parse_qs(parsed_path.query)
        
        # Enable CORS
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        
        if parsed_path.path == '/api/adzuna-jobs':
            self.fetch_adzuna_jobs(query_params)
        elif parsed_path.path == '/api/unstop-jobs':
            self.fetch_unstop_jobs(query_params)
        elif parsed_path.path == '/api/internshala-jobs':
            self.fetch_internshala_jobs(query_params)
        elif parsed_path.path == '/api/all-internships':
            self.fetch_all_internships(query_params)
        elif parsed_path.path == '/api/gemini-suggestions':
            self.fetch_gemini_suggestions(query_params)
        elif parsed_path.path == '/api/gemini-insights':
            self.fetch_gemini_insights(query_params)
        elif parsed_path.path == '/api/enhanced-internships':
            self.fetch_enhanced_internships(query_params)
        elif parsed_path.path == '/api/spreadsheet-jobs':
            self.fetch_spreadsheet_jobs(query_params)
        elif parsed_path.path == '/api/web-dev-internships':
            self.serve_web_dev_internships()
        elif parsed_path.path == '/api/remotive-jobs':
            try:
                # Fetch from Remotive API
                response = requests.get('https://remotive.io/api/remote-jobs', timeout=10)
                if response.status_code == 200:
                    data = response.json()
                    
                    # Filter for internship-related jobs
                    internships = []
                    for job in data.get('jobs', []):
                        title = job.get('title', '').lower()
                        description = job.get('description', '').lower()
                        
                        # Check for internship keywords (broader search)
                        internship_keywords = [
                            'intern', 'junior', 'entry', 'graduate', 'trainee', 'new grad',
                            'entry-level', 'entry level', 'student', 'apprentice', 'fresher',
                            'beginner', 'starting', 'early career'
                        ]
                        if any(keyword in title or keyword in description for keyword in internship_keywords):
                            internships.append(job)
                    
                    # Log results - no sample data fallback
                    print(f"Found {len(internships)} real internships from Remotive API")
                    
                    # Return filtered results
                    result = {'jobs': internships, 'total': len(internships)}
                    self.wfile.write(json.dumps(result).encode())
                else:
                    # Return error response
                    error = {'error': f'API returned status {response.status_code}', 'jobs': []}
                    self.wfile.write(json.dumps(error).encode())
                    
            except Exception as e:
                # Return error response
                error = {'error': str(e), 'jobs': []}
                self.wfile.write(json.dumps(error).encode())
        else:
            # Return 404 for other paths
            self.send_response(404)
            self.end_headers()
            self.wfile.write(b'{"error": "Not found"}')
    
    def do_OPTIONS(self):
        # Handle preflight requests
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
    
    def fetch_adzuna_jobs(self, query_params):
        """Fetch internship jobs from Adzuna API"""
        try:
            # Extract search parameters
            tech_stack = query_params.get('tech', [''])[0]
            location = query_params.get('location', ['us'])[0]  # Default to US
            include_india = query_params.get('include_india', ['true'])[0].lower() == 'true'
            
            # Much broader search approach - cast a wide net
            if tech_stack:
                # Search for the technology without restrictive terms
                query = tech_stack
            else:
                # Search for any entry-level opportunities
                query = 'developer OR engineer OR analyst OR coordinator'
            
            # Search multiple countries including India
            countries_to_search = [location]  # Start with requested location
            if include_india and location != 'in':
                countries_to_search.append('in')  # Add India
            
            all_internships = []
            
            for country in countries_to_search:
                print(f"Fetching from Adzuna {country.upper()} with query: {query}")
                
                # Adzuna API endpoint for specific country
                url = f"{ADZUNA_BASE_URL}/{country}/search/1"
                
                # Adjust salary ranges based on country
                if country == 'in':  # India
                    params = {
                        'app_id': ADZUNA_APP_ID,
                        'app_key': ADZUNA_API_KEY,
                        'what': query,
                        'results_per_page': 50,
                        'sort_by': 'date',
                        'salary_min': 200000,  # ₹2 lakh (entry-level in India)
                        'salary_max': 800000   # ₹8 lakh (good for entry-level)
                    }
                else:  # US and other countries
                    params = {
                        'app_id': ADZUNA_APP_ID,
                        'app_key': ADZUNA_API_KEY,
                        'what': query,
                        'results_per_page': 50,
                        'sort_by': 'date',
                        'salary_min': 20000,   # $20K (entry-level in US)
                        'salary_max': 80000    # $80K (good for entry-level)
                    }
                
                try:
                    response = requests.get(url, params=params, timeout=10)
                    
                    if response.status_code == 200:
                        data = response.json()
                        jobs = data.get('results', [])
                        country_internships = self.process_adzuna_jobs(jobs, country)
                        all_internships.extend(country_internships)
                        print(f"Found {len(country_internships)} internships from {country.upper()}")
                    else:
                        print(f"Adzuna {country.upper()} API error: {response.status_code}")
                        
                except Exception as e:
                    print(f"Error fetching from {country.upper()}: {e}")
                    continue
            
            print(f"Total found: {len(all_internships)} real internships from all countries")
            result = {'jobs': all_internships, 'total': len(all_internships)}
            self.wfile.write(json.dumps(result).encode())
                
        except Exception as e:
            print(f"Adzuna API exception: {e}")
            error = {'error': f'Adzuna API failed: {str(e)}. Please check your credentials.', 'jobs': []}
            self.wfile.write(json.dumps(error).encode())
    
    def process_adzuna_jobs(self, jobs, country):
        """Process Adzuna jobs for a specific country"""
        internships = []
        
        for job in jobs:
            title = job.get('title', '').lower()
            description = job.get('description', '').lower()
            salary_min = job.get('salary_min', 0)
            salary_max = job.get('salary_max', 0)
            
            # Much broader filtering - include more positions
            is_suitable = False
            
            # 1. Direct internship/entry-level keywords
            entry_keywords = ['intern', 'graduate', 'entry', 'junior', 'trainee', 'student', 'associate', 'assistant', 'coordinator', 'fresher']
            if any(keyword in title or keyword in description for keyword in entry_keywords):
                is_suitable = True
            
            # 2. Salary-based filtering (adjust for country)
            elif not is_suitable:
                if country == 'in':  # India - salary in INR
                    if salary_min and 200000 <= salary_min <= 800000:  # ₹2L - ₹8L
                        is_suitable = True
                    elif salary_max and 250000 <= salary_max <= 1000000:  # ₹2.5L - ₹10L
                        is_suitable = True
                else:  # US and other countries - salary in USD
                    if salary_min and 25000 <= salary_min <= 75000:  # $25K - $75K
                        is_suitable = True
                    elif salary_max and 30000 <= salary_max <= 80000:  # $30K - $80K
                        is_suitable = True
            
            # 3. Tech roles that are often entry-level friendly
            if not is_suitable and any(role in title for role in ['developer', 'programmer', 'analyst', 'engineer', 'designer', 'specialist']):
                # Exclude senior/lead positions
                if not any(senior in title for senior in ['senior', 'lead', 'principal', 'director', 'manager', 'head']):
                    is_suitable = True
            
            if is_suitable:
                # Format salary based on country
                if country == 'in':
                    salary_formatted = self.format_indian_salary(job.get('salary_min'), job.get('salary_max'))
                else:
                    salary_formatted = self.format_salary(job.get('salary_min'), job.get('salary_max'))
                
                internships.append({
                    'id': f"adzuna_{country}_{job.get('id', '')}",
                    'title': job.get('title', ''),
                    'company_name': job.get('company', {}).get('display_name', 'Unknown Company'),
                    'category': job.get('category', {}).get('label', 'General'),
                    'location': job.get('location', {}).get('display_name', 'Not specified'),
                    'salary': salary_formatted,
                    'description': job.get('description', '')[:500] + '...',
                    'url': job.get('redirect_url', '#'),
                    'publication_date': job.get('created', ''),
                    'country': country.upper(),
                    'source': f'Adzuna ({country.upper()})'
                })
        
        return internships
    
    def format_salary(self, min_salary, max_salary):
        """Format salary information for US/Global markets"""
        if min_salary and max_salary:
            return f"${min_salary:,.0f} - ${max_salary:,.0f}"
        elif min_salary:
            return f"${min_salary:,.0f}+"
        elif max_salary:
            return f"Up to ${max_salary:,.0f}"
        else:
            return "Competitive"
    
    def format_indian_salary(self, min_salary, max_salary):
        """Format salary information for Indian market"""
        if min_salary and max_salary:
            return f"₹{min_salary:,.0f} - ₹{max_salary:,.0f}"
        elif min_salary:
            return f"₹{min_salary:,.0f}+"
        elif max_salary:
            return f"Up to ₹{max_salary:,.0f}"
        else:
            return "Competitive"
    
    def fetch_unstop_jobs(self, query_params):
        """Fetch REAL internship jobs from Unstop API"""
        try:
            tech_stack = query_params.get('tech', [''])[0]
            
            print(f"Fetching REAL data from Unstop API with tech: {tech_stack}")
            
            # Try to fetch real data from Unstop's API
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json',
                'Referer': 'https://unstop.com/'
            }
            
            # Unstop's actual API endpoint
            url = "https://unstop.com/api/public/opportunity/search-new"
            params = {
                'opportunity': 'internships',
                'category': 'technology',
                'page': 1,
                'per_page': 20
            }
            
            response = requests.get(url, headers=headers, params=params, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                real_internships = []
                
                # Parse real Unstop data
                opportunities = data.get('data', {}).get('data', [])
                for opp in opportunities:
                    if 'intern' in opp.get('title', '').lower():
                        real_internships.append({
                            'id': f"unstop_real_{opp.get('id')}",
                            'title': opp.get('title'),
                            'company_name': opp.get('organisation', {}).get('name', 'Unknown'),
                            'location': opp.get('city', 'Remote'),
                            'salary': opp.get('stipend', 'Not specified'),
                            'description': opp.get('description', '')[:500],
                            'url': f"https://unstop.com/internships/{opp.get('slug')}",
                            'deadline': opp.get('end_date'),
                            'source': 'Unstop'
                        })
                
                print(f"Found {len(real_internships)} REAL internships from Unstop")
                result = {'jobs': real_internships, 'total': len(real_internships)}
                self.wfile.write(json.dumps(result).encode())
            else:
                print(f"Unstop API returned {response.status_code} - No real data available")
                result = {'jobs': [], 'total': 0, 'error': 'No real Unstop data available'}
                self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Unstop API exception: {e}")
            result = {'jobs': [], 'total': 0, 'error': f'Unstop API failed: {str(e)}'}
            self.wfile.write(json.dumps(result).encode())
    
    def fetch_internshala_jobs(self, query_params):
        """Fetch REAL internship jobs from Internshala"""
        try:
            tech_stack = query_params.get('tech', [''])[0]
            
            print(f"Fetching REAL data from Internshala with tech: {tech_stack}")
            
            # Try to fetch real data from Internshala
            headers = {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json',
                'Referer': 'https://internshala.com/'
            }
            
            # Internshala search URL (they use different structure)
            category = 'programming' if tech_stack else 'programming'
            url = f"https://internshala.com/internships/{category}-internships"
            
            # Note: Internshala has strong anti-bot protection
            # This will likely fail, so we return empty results for real data only
            try:
                response = requests.get(url, headers=headers, timeout=10)
                if response.status_code == 200:
                    # Would need HTML parsing here for real implementation
                    print("Internshala requires HTML parsing - not implemented for real scraping")
                    result = {'jobs': [], 'total': 0, 'error': 'Internshala real-time scraping not implemented'}
                    self.wfile.write(json.dumps(result).encode())
                else:
                    print(f"Internshala returned {response.status_code} - No real data available")
                    result = {'jobs': [], 'total': 0, 'error': 'No real Internshala data available'}
                    self.wfile.write(json.dumps(result).encode())
            except:
                print("Internshala API/scraping failed - returning empty results")
                result = {'jobs': [], 'total': 0, 'error': 'Internshala access blocked or failed'}
                self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Internshala API exception: {e}")
            result = {'jobs': [], 'total': 0, 'error': f'Internshala API failed: {str(e)}'}
            self.wfile.write(json.dumps(result).encode())
    
    def fetch_all_internships(self, query_params):
        """Fetch REAL internships from all sources combined - NO SAMPLE DATA"""
        try:
            print("Fetching REAL data from all internship sources...")
            
            all_internships = []
            tech_stack = query_params.get('tech', [''])[0]
            
            # 1. Get REAL Adzuna jobs
            try:
                adzuna_url = f"http://localhost:8080/api/adzuna-jobs?tech={tech_stack}"
                adzuna_response = requests.get(adzuna_url, timeout=10)
                if adzuna_response.status_code == 200:
                    adzuna_data = adzuna_response.json()
                    real_adzuna_jobs = adzuna_data.get('jobs', [])
                    all_internships.extend(real_adzuna_jobs)
                    print(f"Added {len(real_adzuna_jobs)} REAL Adzuna jobs")
            except Exception as e:
                print(f"Adzuna fetch failed: {e}")
            
            # 2. Get REAL Unstop jobs
            try:
                unstop_url = f"http://localhost:8080/api/unstop-jobs?tech={tech_stack}"
                unstop_response = requests.get(unstop_url, timeout=10)
                if unstop_response.status_code == 200:
                    unstop_data = unstop_response.json()
                    real_unstop_jobs = unstop_data.get('jobs', [])
                    all_internships.extend(real_unstop_jobs)
                    print(f"Added {len(real_unstop_jobs)} REAL Unstop jobs")
            except Exception as e:
                print(f"Unstop fetch failed: {e}")
            
            # 3. Get REAL Internshala jobs
            try:
                internshala_url = f"http://localhost:8080/api/internshala-jobs?tech={tech_stack}"
                internshala_response = requests.get(internshala_url, timeout=10)
                if internshala_response.status_code == 200:
                    internshala_data = internshala_response.json()
                    real_internshala_jobs = internshala_data.get('jobs', [])
                    all_internships.extend(real_internshala_jobs)
                    print(f"Added {len(real_internshala_jobs)} REAL Internshala jobs")
            except Exception as e:
                print(f"Internshala fetch failed: {e}")
            
            # 4. Get REAL Remotive jobs
            try:
                remotive_url = "http://localhost:8080/api/remotive-jobs"
                remotive_response = requests.get(remotive_url, timeout=10)
                if remotive_response.status_code == 200:
                    remotive_data = remotive_response.json()
                    real_remotive_jobs = remotive_data.get('jobs', [])
                    all_internships.extend(real_remotive_jobs)
                    print(f"Added {len(real_remotive_jobs)} REAL Remotive jobs")
            except Exception as e:
                print(f"Remotive fetch failed: {e}")
            
            print(f"Found {len(all_internships)} TOTAL REAL internships from all sources")
            result = {'jobs': all_internships, 'total': len(all_internships)}
            self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Combined API exception: {e}")
            error = {'error': f'Combined API failed: {str(e)}', 'jobs': []}
            self.wfile.write(json.dumps(error).encode())
    
    def fetch_gemini_suggestions(self, query_params):
        """Fetch AI-generated internship suggestions from Gemini"""
        try:
            # Parse user preferences from query params
            user_prefs = {
                'tech_stack': query_params.get('tech_stack', [''])[0].split(',') if query_params.get('tech_stack', [''])[0] else [],
                'domains': query_params.get('domains', [''])[0].split(',') if query_params.get('domains', [''])[0] else [],
                'experience': query_params.get('experience', ['Beginner'])[0],
                'remote_only': query_params.get('remote_only', ['true'])[0].lower() == 'true',
                'paid_only': query_params.get('paid_only', ['false'])[0].lower() == 'true',
                'keywords': query_params.get('keywords', [''])[0].split(',') if query_params.get('keywords', [''])[0] else []
            }
            
            print(f"Generating Gemini AI suggestions for: {user_prefs}")
            
            # Initialize Gemini AI
            gemini_ai = GeminiInternshipAI()
            suggestions = gemini_ai.generate_internship_suggestions(user_prefs)
            
            print(f"Generated {len(suggestions)} AI suggestions")
            result = {'jobs': suggestions, 'total': len(suggestions), 'source': 'Gemini AI'}
            self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Gemini suggestions error: {e}")
            error = {'error': f'Gemini AI failed: {str(e)}. Make sure GEMINI_API_KEY is set.', 'jobs': []}
            self.wfile.write(json.dumps(error).encode())
    
    def fetch_gemini_insights(self, query_params):
        """Fetch career insights from Gemini AI"""
        try:
            # Parse user preferences
            user_prefs = {
                'tech_stack': query_params.get('tech_stack', [''])[0].split(',') if query_params.get('tech_stack', [''])[0] else [],
                'domains': query_params.get('domains', [''])[0].split(',') if query_params.get('domains', [''])[0] else [],
                'experience': query_params.get('experience', ['Beginner'])[0],
                'keywords': query_params.get('keywords', [''])[0].split(',') if query_params.get('keywords', [''])[0] else []
            }
            
            # Get existing matches count
            matches_count = int(query_params.get('matches_count', ['0'])[0])
            
            print(f"Generating career insights for: {user_prefs}")
            
            # Initialize Gemini AI
            gemini_ai = GeminiInternshipAI()
            insights = gemini_ai.generate_career_insights(user_prefs, [])  # Empty matches for now
            
            result = {'insights': insights, 'matches_count': matches_count}
            self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Gemini insights error: {e}")
            error = {'error': f'Gemini insights failed: {str(e)}', 'insights': {}}
            self.wfile.write(json.dumps(error).encode())
    
    def fetch_enhanced_internships(self, query_params):
        """Fetch and enhance existing internships with Gemini AI"""
        try:
            tech_stack = query_params.get('tech', [''])[0]
            
            # First get regular internships
            all_internships = []
            
            # Get from multiple sources
            try:
                adzuna_url = f"http://localhost:8080/api/adzuna-jobs?tech={tech_stack}"
                adzuna_response = requests.get(adzuna_url, timeout=10)
                if adzuna_response.status_code == 200:
                    adzuna_data = adzuna_response.json()
                    all_internships.extend(adzuna_data.get('jobs', []))
            except:
                pass
            
            try:
                remotive_url = "http://localhost:8080/api/remotive-jobs"
                remotive_response = requests.get(remotive_url, timeout=10)
                if remotive_response.status_code == 200:
                    remotive_data = remotive_response.json()
                    all_internships.extend(remotive_data.get('jobs', []))
            except:
                pass
            
            # Now get Gemini suggestions
            user_prefs = {
                'tech_stack': [tech_stack] if tech_stack else [],
                'domains': [],
                'experience': 'Beginner',
                'remote_only': True,
                'paid_only': False,
                'keywords': []
            }
            
            try:
                gemini_ai = GeminiInternshipAI()
                ai_suggestions = gemini_ai.generate_internship_suggestions(user_prefs)
                all_internships.extend(ai_suggestions)
                print(f"Added {len(ai_suggestions)} AI-generated suggestions")
            except Exception as e:
                print(f"AI suggestions failed: {e}")
            
            print(f"Total enhanced internships: {len(all_internships)}")
            result = {'jobs': all_internships, 'total': len(all_internships)}
            self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Enhanced internships error: {e}")
            error = {'error': f'Enhanced internships failed: {str(e)}', 'jobs': []}
            self.wfile.write(json.dumps(error).encode())
    
    def fetch_spreadsheet_jobs(self, query_params):
        """Fetch internship jobs from uploaded spreadsheet"""
        try:
            file_path = query_params.get('file_path', [''])[0]
            if not file_path:
                # If no file path provided, try to load from default template
                file_path = 'internship_template.csv'
            
            if not os.path.exists(file_path):
                error = {'error': f'Spreadsheet file not found: {file_path}', 'jobs': []}
                self.wfile.write(json.dumps(error).encode())
                return
            
            print(f"Loading spreadsheet data from: {file_path}")
            
            # Load spreadsheet data
            loader = SpreadsheetInternshipLoader()
            spreadsheet_jobs = loader.load_from_file(file_path)
            
            print(f"Loaded {len(spreadsheet_jobs)} jobs from spreadsheet")
            result = {'jobs': spreadsheet_jobs, 'total': len(spreadsheet_jobs), 'source': 'Spreadsheet'}
            self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Spreadsheet loading error: {e}")
            error = {'error': f'Spreadsheet loading failed: {str(e)}', 'jobs': []}
            self.wfile.write(json.dumps(error).encode())
    
    def serve_web_dev_internships(self):
        """Serve your 489 web dev internships data for HTML page"""
        try:
            print("Serving web dev internships data for HTML page...")
            
            # Load your web dev internships data
            loader = SpreadsheetInternshipLoader()
            web_dev_jobs = loader.load_from_file('web_dev_internships_cleaned.csv')
            
            # Convert to format expected by HTML page
            html_format_jobs = []
            for job in web_dev_jobs:
                html_job = {
                    'id': job['id'],
                    'company': job['company'],
                    'position': job['position'],
                    'location': job['location'],
                    'type': job['type'],
                    'duration': job['duration'],
                    'stipend': job['stipend'],
                    'requiredTech': job['required_tech'],  # Note: HTML expects 'requiredTech'
                    'domains': job['domains'],
                    'experienceLevel': job['experience_level'],  # Note: HTML expects 'experienceLevel'
                    'description': job['description'],
                    'url': job['url'],
                    'company_url': job.get('company_url', ''),
                    'source': 'Your Spreadsheet Data'
                }
                html_format_jobs.append(html_job)
            
            print(f"Converted {len(html_format_jobs)} web dev internships for HTML page")
            
            result = {
                'jobs': html_format_jobs,
                'total': len(html_format_jobs),
                'source': 'Web Dev Spreadsheet',
                'message': f'Successfully loaded {len(html_format_jobs)} web development internships'
            }
            
            self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Web dev internships serving error: {e}")
            error = {'error': f'Failed to load web dev internships: {str(e)}', 'jobs': []}
            self.wfile.write(json.dumps(error).encode())
    
    def log_message(self, format, *args):
        # Custom logging
        print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] {format % args}")

def start_server(port=8080):
    """Start the API server"""
    server_address = ('', port)
    httpd = HTTPServer(server_address, InternshipAPIHandler)
    print(f"🚀 Internship API Server running on http://localhost:{port}")
    print(f"📡 Adzuna API endpoint: http://localhost:{port}/api/adzuna-jobs")
    print(f"📡 Remotive API endpoint: http://localhost:{port}/api/remotive-jobs")
    print("Press Ctrl+C to stop the server")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n🛑 Server stopped")
        httpd.server_close()

if __name__ == '__main__':
    start_server()