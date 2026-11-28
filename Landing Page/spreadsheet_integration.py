#!/usr/bin/env python3
"""
Spreadsheet Integration for InternMatch AI
Allows adding internship data from CSV/Excel files to enhance search results
"""

import pandas as pd
import json
import os
from typing import List, Dict, Any
from datetime import datetime
import re

class SpreadsheetInternshipLoader:
    def __init__(self):
        """Initialize the spreadsheet loader"""
        self.supported_formats = ['.csv', '.xlsx', '.xls']
        self.required_columns = ['company', 'position', 'location']
        
    def load_from_file(self, file_path: str) -> List[Dict]:
        """Load internship data from a spreadsheet file"""
        try:
            # Check file extension
            file_ext = os.path.splitext(file_path)[1].lower()
            if file_ext not in self.supported_formats:
                raise ValueError(f"Unsupported file format. Supported: {self.supported_formats}")
            
            # Read the file with better error handling
            if file_ext == '.csv':
                try:
                    df = pd.read_csv(file_path, encoding='utf-8')
                except UnicodeDecodeError:
                    # Try different encodings
                    for encoding in ['latin-1', 'iso-8859-1', 'cp1252']:
                        try:
                            df = pd.read_csv(file_path, encoding=encoding)
                            print(f"Successfully read CSV with {encoding} encoding")
                            break
                        except UnicodeDecodeError:
                            continue
                    else:
                        raise ValueError("Could not read CSV file with any supported encoding")
            else:  # Excel files
                try:
                    # Try with openpyxl engine first (for .xlsx)
                    if file_ext == '.xlsx':
                        df = pd.read_excel(file_path, engine='openpyxl')
                    else:  # .xls files
                        df = pd.read_excel(file_path, engine='xlrd')
                except Exception as excel_error:
                    print(f"Excel reading error: {excel_error}")
                    # Try with default engine as fallback
                    try:
                        df = pd.read_excel(file_path)
                    except Exception as fallback_error:
                        raise ValueError(f"Could not read Excel file: {fallback_error}")
            
            print(f"Loaded {len(df)} rows from {file_path}")
            
            # Validate required columns
            self._validate_columns(df)
            
            # Convert to internship format
            internships = self._convert_to_internship_format(df)
            
            print(f"Successfully converted {len(internships)} internships")
            return internships
            
        except Exception as e:
            print(f"Error loading spreadsheet: {e}")
            return []
    
    def _validate_columns(self, df: pd.DataFrame):
        """Validate that required columns exist"""
        df_columns = [col.lower().strip() for col in df.columns]
        missing_columns = []
        
        for required_col in self.required_columns:
            if not any(required_col in col for col in df_columns):
                missing_columns.append(required_col)
        
        if missing_columns:
            print(f"Warning: Missing recommended columns: {missing_columns}")
            print(f"Available columns: {list(df.columns)}")
            print("The system will try to work with available data.")
    
    def _convert_to_internship_format(self, df: pd.DataFrame) -> List[Dict]:
        """Convert DataFrame to internship format matching the existing system"""
        internships = []
        
        for index, row in df.iterrows():
            try:
                # Map common column variations to our format
                internship = self._map_row_to_internship(row, index)
                if internship:
                    internships.append(internship)
            except Exception as e:
                print(f"Error processing row {index}: {e}")
                continue
        
        return internships
    
    def _map_row_to_internship(self, row: pd.Series, index: int) -> Dict:
        """Map a single row to internship format"""
        # Helper function to find column value by multiple possible names
        def get_column_value(possible_names: List[str], default: str = '') -> str:
            for name in possible_names:
                for col in row.index:
                    if name.lower() in col.lower():
                        value = row[col]
                        return str(value) if pd.notna(value) else default
            return default
        
        # Extract basic information
        company = get_column_value(['company', 'organization', 'employer', 'firm'], 'Unknown Company')
        position = get_column_value(['position', 'title', 'role', 'job_title', 'job'], 'Internship Position')
        location = get_column_value(['location', 'city', 'place', 'address'], 'Not specified')
        
        # Extract additional details
        description = get_column_value(['description', 'details', 'summary', 'about'], 'No description provided')
        salary = get_column_value(['salary', 'stipend', 'pay', 'compensation', 'wage'], 'Competitive')
        duration = get_column_value(['duration', 'length', 'period', 'months'], '3-6 months')
        
        # Extract tech stack (can be comma-separated)
        tech_raw = get_column_value(['tech', 'technology', 'skills', 'stack', 'programming', 'languages'])
        
        # If no explicit tech column, try to extract from position title and description
        if not tech_raw or tech_raw.lower() in ['nan', 'none', '']:
            combined_text = f"{position} {description}".lower()
            tech_raw = self._extract_tech_from_text(combined_text)
        
        required_tech = self._parse_tech_stack(tech_raw)
        
        # Extract domains
        domain_raw = get_column_value(['domain', 'field', 'area', 'category', 'department'])
        
        # If no explicit domain column, try to extract from position title and description
        if not domain_raw or domain_raw.lower() in ['nan', 'none', '']:
            combined_text = f"{position} {description}".lower()
            domain_raw = self._extract_domain_from_text(combined_text)
        
        domains = self._parse_domains(domain_raw)
        
        # Extract other useful fields
        url = get_column_value(['url', 'link', 'website', 'apply_link', 'job_url'], '#')
        company_url = get_column_value(['company_url', 'company_link', 'company_website'], '')
        experience_level = get_column_value(['experience', 'level', 'seniority'], 'Beginner')
        
        # Check for remote work indicators
        is_remote_col = get_column_value(['is_remote', 'remote', 'work_from_home'])
        is_remote = (is_remote_col.lower() in ['true', '1', 'yes'] if is_remote_col else 
                    any(keyword in location.lower() for keyword in ['remote', 'anywhere', 'work from home']))
        
        # Create internship object
        internship = {
            'id': f"spreadsheet_{index}_{int(datetime.now().timestamp())}",
            'company': company,
            'position': position,
            'location': location,
            'type': 'Remote' if is_remote else 'On-site',
            'duration': duration,
            'stipend': salary,
            'required_tech': required_tech,
            'domains': domains,
            'experience_level': self._normalize_experience_level(experience_level),
            'description': description[:500] + ('...' if len(description) > 500 else ''),
            'url': url,
            'company_url': company_url,
            'source': 'Spreadsheet Data',
            'spreadsheet_data': True
        }
        
        return internship
    
    def _parse_tech_stack(self, tech_raw: str) -> List[str]:
        """Parse technology stack from string"""
        if not tech_raw or tech_raw.lower() in ['nan', 'none', '']:
            return ['General']
        
        # Common separators
        separators = [',', ';', '|', '/', '&', '+', '\n']
        
        # Split by separators
        tech_list = [tech_raw]
        for sep in separators:
            new_list = []
            for item in tech_list:
                new_list.extend(item.split(sep))
            tech_list = new_list
        
        # Clean and filter
        cleaned_tech = []
        for tech in tech_list:
            tech = tech.strip()
            if tech and len(tech) > 1:
                # Capitalize properly
                tech = self._capitalize_tech_name(tech)
                cleaned_tech.append(tech)
        
        return cleaned_tech[:6] if cleaned_tech else ['General']  # Limit to 6 technologies
    
    def _capitalize_tech_name(self, tech: str) -> str:
        """Properly capitalize technology names"""
        # Common tech name mappings
        tech_mappings = {
            'javascript': 'JavaScript',
            'typescript': 'TypeScript',
            'nodejs': 'Node.js',
            'reactjs': 'React',
            'react': 'React',
            'python': 'Python',
            'java': 'Java',
            'c++': 'C++',
            'c#': 'C#',
            'html': 'HTML',
            'css': 'CSS',
            'sql': 'SQL',
            'mongodb': 'MongoDB',
            'mysql': 'MySQL',
            'postgresql': 'PostgreSQL',
            'aws': 'AWS',
            'docker': 'Docker',
            'kubernetes': 'Kubernetes',
            'git': 'Git',
            'github': 'GitHub',
            'angular': 'Angular',
            'vue': 'Vue.js',
            'flutter': 'Flutter',
            'swift': 'Swift',
            'kotlin': 'Kotlin',
            'go': 'Go',
            'rust': 'Rust',
            'php': 'PHP',
            'ruby': 'Ruby',
            'scala': 'Scala'
        }
        
        tech_lower = tech.lower()
        return tech_mappings.get(tech_lower, tech.title())
    
    def _parse_domains(self, domain_raw: str) -> List[str]:
        """Parse domains from string"""
        if not domain_raw or domain_raw.lower() in ['nan', 'none', '']:
            return ['General']
        
        # Domain mappings
        domain_mappings = {
            'web': 'Web Development',
            'frontend': 'Web Development',
            'backend': 'Web Development',
            'fullstack': 'Web Development',
            'mobile': 'Mobile Development',
            'ios': 'Mobile Development',
            'android': 'Mobile Development',
            'data': 'Data Science',
            'analytics': 'Data Science',
            'ml': 'Machine Learning',
            'ai': 'Machine Learning',
            'machine learning': 'Machine Learning',
            'artificial intelligence': 'Machine Learning',
            'devops': 'DevOps',
            'cloud': 'Cloud Computing',
            'security': 'Cybersecurity',
            'cyber': 'Cybersecurity',
            'game': 'Game Development',
            'gaming': 'Game Development',
            'blockchain': 'Blockchain',
            'crypto': 'Blockchain'
        }
        
        # Find matching domains
        domains = []
        domain_lower = domain_raw.lower()
        
        for keyword, domain in domain_mappings.items():
            if keyword in domain_lower and domain not in domains:
                domains.append(domain)
        
        return domains if domains else ['General']
    
    def _extract_tech_from_text(self, text: str) -> str:
        """Extract technology keywords from job title and description"""
        tech_keywords = [
            'javascript', 'js', 'typescript', 'ts', 'react', 'reactjs', 'angular', 'vue', 'vuejs',
            'python', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust', 'swift', 'kotlin',
            'html', 'css', 'sass', 'scss', 'bootstrap', 'tailwind',
            'nodejs', 'node.js', 'express', 'django', 'flask', 'spring', 'laravel',
            'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch',
            'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins',
            'git', 'github', 'gitlab', 'jira', 'confluence',
            'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit-learn',
            'android', 'ios', 'flutter', 'react native', 'xamarin',
            'unity', 'unreal', 'blender', 'photoshop', 'figma'
        ]
        
        found_tech = []
        text_lower = text.lower()
        
        for tech in tech_keywords:
            if tech in text_lower:
                found_tech.append(tech)
        
        return ', '.join(found_tech) if found_tech else ''
    
    def _extract_domain_from_text(self, text: str) -> str:
        """Extract domain keywords from job title and description"""
        domain_keywords = {
            'web development': ['web', 'frontend', 'front-end', 'backend', 'back-end', 'fullstack', 'full-stack', 'html', 'css', 'javascript'],
            'mobile development': ['mobile', 'ios', 'android', 'app', 'flutter', 'react native', 'swift', 'kotlin'],
            'data science': ['data', 'analytics', 'analyst', 'scientist', 'pandas', 'numpy', 'tableau', 'powerbi'],
            'machine learning': ['ml', 'ai', 'machine learning', 'artificial intelligence', 'tensorflow', 'pytorch', 'deep learning'],
            'devops': ['devops', 'infrastructure', 'deployment', 'ci/cd', 'docker', 'kubernetes', 'jenkins'],
            'cloud computing': ['cloud', 'aws', 'azure', 'gcp', 'serverless', 'microservices'],
            'cybersecurity': ['security', 'cyber', 'infosec', 'penetration', 'vulnerability', 'encryption'],
            'game development': ['game', 'gaming', 'unity', 'unreal', 'graphics', '3d', 'animation'],
            'blockchain': ['blockchain', 'crypto', 'web3', 'smart contract', 'ethereum', 'bitcoin']
        }
        
        found_domains = []
        text_lower = text.lower()
        
        for domain, keywords in domain_keywords.items():
            if any(keyword in text_lower for keyword in keywords):
                found_domains.append(domain)
        
        return ', '.join(found_domains) if found_domains else ''
    
    def _normalize_experience_level(self, experience: str) -> str:
        """Normalize experience level to standard values"""
        if not experience or experience.lower() in ['nan', 'none']:
            return 'Beginner'
        
        experience_lower = experience.lower()
        
        if any(word in experience_lower for word in ['senior', 'lead', 'principal', 'expert', 'advanced']):
            return 'Advanced'
        elif any(word in experience_lower for word in ['intermediate', 'mid', 'middle']):
            return 'Intermediate'
        else:
            return 'Beginner'
    
    def save_sample_template(self, file_path: str = 'internship_template.csv'):
        """Create a sample CSV template for users"""
        sample_data = {
            'company': [
                'TechStart Inc',
                'DataFlow Solutions',
                'CloudTech Corp',
                'AI Innovations',
                'WebDev Studio'
            ],
            'position': [
                'Frontend Development Intern',
                'Data Science Intern',
                'Cloud Engineering Intern',
                'Machine Learning Intern',
                'Full Stack Developer Intern'
            ],
            'location': [
                'Remote',
                'San Francisco, CA',
                'New York, NY',
                'Remote',
                'Austin, TX'
            ],
            'description': [
                'Work on modern web applications using React and TypeScript',
                'Analyze large datasets and build predictive models using Python',
                'Learn cloud infrastructure with AWS and Docker',
                'Develop AI models using TensorFlow and PyTorch',
                'Build end-to-end web applications with modern tech stack'
            ],
            'tech_stack': [
                'JavaScript, React, TypeScript, HTML, CSS',
                'Python, SQL, Pandas, NumPy, Scikit-learn',
                'AWS, Docker, Kubernetes, Python, Linux',
                'Python, TensorFlow, PyTorch, Jupyter, Git',
                'JavaScript, Node.js, React, MongoDB, Express'
            ],
            'domain': [
                'Web Development',
                'Data Science',
                'Cloud Computing, DevOps',
                'Machine Learning, AI',
                'Web Development'
            ],
            'salary': [
                '$2000/month',
                '$2500/month',
                '$2200/month',
                '$2800/month',
                '$2300/month'
            ],
            'duration': [
                '3 months',
                '6 months',
                '4 months',
                '6 months',
                '3-6 months'
            ],
            'experience_level': [
                'Beginner',
                'Intermediate',
                'Beginner',
                'Intermediate',
                'Beginner'
            ],
            'url': [
                'https://techstart.com/careers',
                'https://dataflow.com/internships',
                'https://cloudtech.com/jobs',
                'https://ai-innovations.com/careers',
                'https://webdevstudio.com/internships'
            ]
        }
        
        df = pd.DataFrame(sample_data)
        df.to_csv(file_path, index=False)
        print(f"Sample template saved to {file_path}")
        return file_path

# Integration with existing API server
def add_spreadsheet_endpoint_to_server():
    """Instructions for adding spreadsheet endpoint to api_server.py"""
    endpoint_code = '''
    def fetch_spreadsheet_jobs(self, query_params):
        """Fetch internship jobs from uploaded spreadsheet"""
        try:
            file_path = query_params.get('file_path', [''])[0]
            if not file_path or not os.path.exists(file_path):
                error = {'error': 'Spreadsheet file not found', 'jobs': []}
                self.wfile.write(json.dumps(error).encode())
                return
            
            # Load spreadsheet data
            loader = SpreadsheetInternshipLoader()
            spreadsheet_jobs = loader.load_from_file(file_path)
            
            print(f"Loaded {len(spreadsheet_jobs)} jobs from spreadsheet")
            result = {'jobs': spreadsheet_jobs, 'total': len(spreadsheet_jobs)}
            self.wfile.write(json.dumps(result).encode())
            
        except Exception as e:
            print(f"Spreadsheet loading error: {e}")
            error = {'error': f'Spreadsheet loading failed: {str(e)}', 'jobs': []}
            self.wfile.write(json.dumps(error).encode())
    '''
    
    print("Add this method to your InternshipAPIHandler class in api_server.py:")
    print(endpoint_code)
    
    print("\nAlso add this to the do_GET method:")
    print("elif parsed_path.path == '/api/spreadsheet-jobs':")
    print("    self.fetch_spreadsheet_jobs(query_params)")

# Example usage
if __name__ == "__main__":
    # Create sample template
    loader = SpreadsheetInternshipLoader()
    template_file = loader.save_sample_template()
    print(f"Created sample template: {template_file}")
    
    # Test loading the template
    internships = loader.load_from_file(template_file)
    print(f"\nLoaded {len(internships)} internships from template:")
    
    for internship in internships[:2]:  # Show first 2
        print(f"- {internship['company']}: {internship['position']}")
        print(f"  Tech: {', '.join(internship['required_tech'])}")
        print(f"  Domain: {', '.join(internship['domains'])}")
        print()