#!/usr/bin/env python3
"""
Data fetching utilities for InternMatch AI
Handles fetching internship data from various APIs
"""

import requests
import os
from typing import List, Dict, Optional
import re

# API Configuration
ADZUNA_APP_ID = os.getenv('ADZUNA_APP_ID', '2abbcd2d')
ADZUNA_API_KEY = os.getenv('ADZUNA_API_KEY', '81260b710d53b47785bad0e946eabb85')
ADZUNA_BASE_URL = 'https://api.adzuna.com/v1/api/jobs'

REMOTIVE_BASE_URL = 'https://remotive.io/api/remote-jobs'

def fetch_adzuna_jobs(tech: str = "python", location: str = "us", max_results: int = 20) -> List[Dict]:
    """
    Fetch internship jobs from Adzuna API
    
    Args:
        tech: Technology keyword to search for
        location: Country code (us, gb, ca, etc.)
        max_results: Maximum number of results to return
    
    Returns:
        List of internship dictionaries
    """
    try:
        url = f"{ADZUNA_BASE_URL}/{location}/search/1"
        params = {
            'app_id': ADZUNA_APP_ID,
            'app_key': ADZUNA_API_KEY,
            'what': f'{tech} internship',
            'results_per_page': max_results,
            'sort_by': 'date'
        }
        
        response = requests.get(url, params=params, timeout=15)
        
        if response.status_code == 200:
            data = response.json()
            results = data.get('results', [])
            
            internships = []
            for job in results:
                # Filter for internship-related positions
                title = job.get('title', '').lower()
                if any(keyword in title for keyword in ['intern', 'graduate', 'entry', 'junior', 'trainee']):
                    internship = transform_adzuna_job(job)
                    internships.append(internship)
            
            return internships[:max_results]
        else:
            print(f"Adzuna API error: Status {response.status_code}")
            return []
            
    except Exception as e:
        print(f"Error fetching Adzuna jobs: {e}")
        return []

def transform_adzuna_job(job: Dict) -> Dict:
    """Transform Adzuna job data to our standard format"""
    company = job.get('company', {})
    location_data = job.get('location', {})
    
    # Extract salary information
    salary_min = job.get('salary_min')
    salary_max = job.get('salary_max')
    
    if salary_min and salary_max:
        stipend = f"${salary_min:,.0f} - ${salary_max:,.0f}"
    elif salary_min:
        stipend = f"${salary_min:,.0f}+"
    else:
        stipend = "Competitive"
    
    # Extract technologies from description
    description = job.get('description', '')
    tech_keywords = extract_technologies(description + ' ' + job.get('title', ''))
    
    return {
        'id': f"adzuna_{job.get('id', '')}",
        'company': company.get('display_name', 'Unknown Company'),
        'position': job.get('title', 'Internship Position'),
        'location': location_data.get('display_name', 'Not specified'),
        'type': 'Remote' if 'remote' in job.get('title', '').lower() else 'On-site',
        'duration': '3-6 months',
        'stipend': stipend,
        'required_tech': tech_keywords,
        'domains': extract_domains(description + ' ' + job.get('title', '')),
        'experience_level': 'Beginner',
        'description': clean_html(description)[:300] + '...',
        'url': job.get('redirect_url', '#'),
        'source': 'Adzuna',
        'company_url': ''
    }

def fetch_remotive_jobs(max_results: int = 20) -> List[Dict]:
    """
    Fetch remote internship jobs from Remotive API
    
    Args:
        max_results: Maximum number of results to return
    
    Returns:
        List of internship dictionaries
    """
    try:
        response = requests.get(REMOTIVE_BASE_URL, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            jobs = data.get('jobs', [])
            
            internships = []
            for job in jobs:
                title = job.get('title', '').lower()
                description = job.get('description', '').lower()
                
                # Filter for internship-related positions
                if any(keyword in title or keyword in description 
                      for keyword in ['intern', 'graduate', 'entry', 'junior', 'trainee']):
                    internship = transform_remotive_job(job)
                    internships.append(internship)
                    
                    if len(internships) >= max_results:
                        break
            
            return internships
        else:
            print(f"Remotive API error: Status {response.status_code}")
            return []
            
    except Exception as e:
        print(f"Error fetching Remotive jobs: {e}")
        return []

def transform_remotive_job(job: Dict) -> Dict:
    """Transform Remotive job data to our standard format"""
    description = job.get('description', '')
    title = job.get('title', '')
    
    tech_keywords = extract_technologies(description + ' ' + title)
    domains = extract_domains(description + ' ' + title)
    
    return {
        'id': f"remotive_{job.get('id', '')}",
        'company': job.get('company_name', 'Unknown Company'),
        'position': title,
        'location': 'Remote',
        'type': 'Remote',
        'duration': 'Varies',
        'stipend': job.get('salary', 'Competitive'),
        'required_tech': tech_keywords if tech_keywords else ['General'],
        'domains': domains if domains else ['General'],
        'experience_level': determine_experience_level(title, description),
        'description': clean_html(description)[:300] + '...',
        'url': job.get('url', '#'),
        'source': 'Remotive',
        'company_url': ''
    }

def extract_technologies(text: str) -> List[str]:
    """Extract technology keywords from text"""
    tech_keywords = [
        'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'TypeScript',
        'Go', 'Rust', 'C++', 'Swift', 'Kotlin', 'SQL', 'HTML', 'CSS',
        'Angular', 'Vue', 'Django', 'Flask', 'Spring', 'Docker', 'Kubernetes',
        'AWS', 'Azure', 'GCP', 'MongoDB', 'PostgreSQL', 'Redis', 'GraphQL'
    ]
    
    found_tech = []
    text_lower = text.lower()
    
    for tech in tech_keywords:
        if tech.lower() in text_lower:
            found_tech.append(tech)
    
    return found_tech if found_tech else ['General']

def extract_domains(text: str) -> List[str]:
    """Extract relevant domains from text"""
    domain_keywords = {
        'Web Development': ['web', 'frontend', 'backend', 'fullstack', 'react', 'javascript', 'html', 'css'],
        'Mobile Development': ['mobile', 'ios', 'android', 'swift', 'kotlin', 'react native', 'flutter'],
        'Data Science': ['data', 'analytics', 'scientist', 'analysis', 'pandas', 'numpy'],
        'Machine Learning': ['machine learning', 'ml', 'ai', 'artificial intelligence', 'tensorflow', 'pytorch'],
        'DevOps': ['devops', 'infrastructure', 'deployment', 'cloud', 'docker', 'kubernetes'],
        'Cybersecurity': ['security', 'cyber', 'infosec', 'penetration', 'vulnerability'],
        'Cloud Computing': ['cloud', 'aws', 'azure', 'gcp', 'serverless'],
        'Game Development': ['game', 'gaming', 'unity', 'unreal', 'graphics'],
        'Blockchain': ['blockchain', 'crypto', 'web3', 'smart contract', 'ethereum']
    }
    
    found_domains = []
    text_lower = text.lower()
    
    for domain, keywords in domain_keywords.items():
        if any(keyword in text_lower for keyword in keywords):
            found_domains.append(domain)
    
    return found_domains if found_domains else ['General']

def determine_experience_level(title: str, description: str) -> str:
    """Determine experience level from job content"""
    text = f"{title} {description}".lower()
    
    if any(word in text for word in ['senior', 'lead', 'principal', 'architect']):
        return 'Advanced'
    elif any(word in text for word in ['junior', 'entry', 'intern', 'graduate', 'trainee']):
        return 'Beginner'
    else:
        return 'Intermediate'

def clean_html(text: str) -> str:
    """Remove HTML tags from text"""
    clean = re.compile('<.*?>')
    return re.sub(clean, '', text)

# GSoC Organizations Data
def get_gsoc_organizations() -> List[Dict]:
    """Get Google Summer of Code organizations"""
    return [
        {
            'id': 'gsoc_apache',
            'company': 'Apache Software Foundation',
            'position': 'Google Summer of Code Contributor',
            'location': 'Remote',
            'type': 'Remote',
            'duration': '12 weeks (Summer)',
            'stipend': '$1500-$6600 (based on location)',
            'required_tech': ['Java', 'Python', 'C++', 'JavaScript', 'Scala'],
            'domains': ['Web Development', 'Data Science', 'Cloud Computing', 'DevOps'],
            'experience_level': 'Intermediate',
            'description': 'Open source software projects for web servers, big data, and cloud computing',
            'url': 'https://summerofcode.withgoogle.com/programs/2024/organizations/apache-software-foundation',
            'source': 'GSoC',
            'company_url': 'https://apache.org'
        },
        {
            'id': 'gsoc_mozilla',
            'company': 'Mozilla',
            'position': 'Google Summer of Code Contributor',
            'location': 'Remote',
            'type': 'Remote',
            'duration': '12 weeks (Summer)',
            'stipend': '$1500-$6600 (based on location)',
            'required_tech': ['JavaScript', 'Rust', 'Python', 'C++', 'TypeScript'],
            'domains': ['Web Development', 'Cybersecurity', 'AI/ML', 'Mobile Development'],
            'experience_level': 'Intermediate',
            'description': 'Internet health and privacy-focused projects including Firefox and Thunderbird',
            'url': 'https://summerofcode.withgoogle.com/programs/2024/organizations/mozilla',
            'source': 'GSoC',
            'company_url': 'https://mozilla.org'
        },
        {
            'id': 'gsoc_tensorflow',
            'company': 'TensorFlow',
            'position': 'Google Summer of Code Contributor',
            'location': 'Remote',
            'type': 'Remote',
            'duration': '12 weeks (Summer)',
            'stipend': '$1500-$6600 (based on location)',
            'required_tech': ['Python', 'C++', 'JavaScript', 'Swift', 'Java'],
            'domains': ['Machine Learning', 'AI/ML', 'Data Science'],
            'experience_level': 'Advanced',
            'description': 'Machine learning and AI framework development and ecosystem',
            'url': 'https://summerofcode.withgoogle.com/programs/2024/organizations/tensorflow',
            'source': 'GSoC',
            'company_url': 'https://tensorflow.org'
        }
    ]
