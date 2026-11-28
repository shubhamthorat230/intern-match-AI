#!/usr/bin/env python3
"""
Gemini AI integration for InternMatch AI
Provides AI-generated internship suggestions and career insights
"""

import google.generativeai as genai
import json
import os
from typing import List, Dict, Any
import requests
from datetime import datetime

class GeminiInternshipAI:
    def __init__(self, api_key: str = None):
        """Initialize Gemini AI with API key"""
        self.api_key = api_key or os.getenv('GEMINI_API_KEY') or 'AIzaSyAN4OaP0lhvLJsr5G-wmbANOa9gtV2DQOM'
        if not self.api_key:
            raise ValueError("Gemini API key is required. Set GEMINI_API_KEY environment variable or pass it directly.")
        
        genai.configure(api_key=self.api_key)
        self.model = genai.GenerativeModel('gemini-1.5-flash')
    
    def generate_internship_suggestions(self, user_prefs: Dict) -> List[Dict]:
        """Generate AI-powered internship suggestions based on user preferences"""
        try:
            # Create a detailed prompt for Gemini
            prompt = self._create_internship_prompt(user_prefs)
            
            response = self.model.generate_content(prompt)
            
            # Parse the response and convert to internship format
            suggestions = self._parse_gemini_response(response.text, user_prefs)
            
            return suggestions
            
        except Exception as e:
            print(f"Gemini API error: {e}")
            return []
    
    def _create_internship_prompt(self, user_prefs: Dict) -> str:
        """Create a detailed prompt for Gemini to generate internship suggestions"""
        tech_stack = ", ".join(user_prefs.get('tech_stack', []))
        domains = ", ".join(user_prefs.get('domains', []))
        experience = user_prefs.get('experience', 'Beginner')
        keywords = ", ".join(user_prefs.get('keywords', []))
        
        prompt = f"""
        You are an expert career advisor specializing in tech internships. Generate 6-8 highly relevant and realistic internship opportunities for a student with this profile:

        🎯 STUDENT PROFILE:
        • Tech Stack: {tech_stack or 'General programming'}
        • Preferred Domains: {domains or 'General technology'}
        • Experience Level: {experience}
        • Additional Interests: {keywords or 'None specified'}
        • Remote Preference: {'Yes' if user_prefs.get('remote_only') else 'No preference'}
        • Paid Preference: {'Yes' if user_prefs.get('paid_only') else 'No preference'}

        🚀 REQUIREMENTS:
        Create diverse internship opportunities including:
        - Mix of startups, mid-size companies, and established tech companies
        - Variety of roles matching their tech stack and domains
        - Different experience levels and growth opportunities
        - Both remote and hybrid options (unless remote-only specified)
        - Realistic compensation ranges for internships
        - Current industry trends and technologies

        📋 FORMAT RESPONSE AS JSON:
        [
          {{
            "company": "Realistic company name (can be fictional but believable)",
            "position": "Specific internship title matching their skills",
            "location": "Remote, Hybrid, or specific city",
            "duration": "Duration in months (3-6 typical)",
            "stipend": "Realistic monthly/hourly rate or 'Competitive'",
            "required_tech": ["List of 2-4 relevant technologies"],
            "domains": ["1-2 relevant domains"],
            "description": "Compelling 2-3 sentence description of role and company",
            "learning_outcomes": ["Skill 1", "Skill 2", "Skill 3"],
            "application_tips": "Specific advice for applying to this role",
            "match_reasoning": "Why this matches their profile"
          }}
        ]

        Make the suggestions realistic, diverse, and tailored to their skill level. Include both startups and established companies.
        """
        
        return prompt
    
    def _parse_gemini_response(self, response_text: str, user_prefs: Dict) -> List[Dict]:
        """Parse Gemini's response and convert to our internship format"""
        try:
            # Extract JSON from the response
            json_start = response_text.find('[')
            json_end = response_text.rfind(']') + 1
            
            if json_start == -1 or json_end == 0:
                # If no JSON found, try to extract structured data manually
                return self._fallback_parse(response_text, user_prefs)
            
            json_str = response_text[json_start:json_end]
            gemini_suggestions = json.loads(json_str)
            
            # Convert to our internship format
            internships = []
            for i, suggestion in enumerate(gemini_suggestions):
                internship = {
                    'id': f"gemini_ai_{i}_{int(datetime.now().timestamp())}",
                    'company': suggestion.get('company', 'AI Generated Company'),
                    'position': suggestion.get('position', 'Software Intern'),
                    'location': suggestion.get('location', 'Remote'),
                    'type': 'Remote' if 'remote' in suggestion.get('location', '').lower() else 'On-site',
                    'duration': suggestion.get('duration', '3-6 months'),
                    'stipend': suggestion.get('stipend', 'Competitive'),
                    'required_tech': suggestion.get('required_tech', user_prefs.get('tech_stack', ['General'])),
                    'domains': suggestion.get('domains', user_prefs.get('domains', ['General'])),
                    'experience_level': user_prefs.get('experience', 'Beginner'),
                    'description': suggestion.get('description', 'AI-generated internship opportunity'),
                    'learning_outcomes': suggestion.get('learning_outcomes', []),
                    'application_tips': suggestion.get('application_tips', ''),
                    'match_reasoning': suggestion.get('match_reasoning', ''),
                    'url': '#',  # AI-generated, no real URL
                    'source': 'Gemini AI',
                    'ai_generated': True
                }
                internships.append(internship)
            
            return internships
            
        except json.JSONDecodeError as e:
            print(f"JSON parsing error: {e}")
            return self._fallback_parse(response_text, user_prefs)
        except Exception as e:
            print(f"Response parsing error: {e}")
            return []
    
    def _fallback_parse(self, response_text: str, user_prefs: Dict) -> List[Dict]:
        """Fallback parsing when JSON extraction fails"""
        # Create a basic AI-generated internship based on user preferences
        return [{
            'id': f"gemini_fallback_{int(datetime.now().timestamp())}",
            'company': 'AI Recommended Company',
            'position': f"{user_prefs.get('domains', ['Software'])[0]} Intern",
            'location': 'Remote',
            'type': 'Remote',
            'duration': '3-6 months',
            'stipend': 'Competitive',
            'required_tech': user_prefs.get('tech_stack', ['General']),
            'domains': user_prefs.get('domains', ['General']),
            'experience_level': user_prefs.get('experience', 'Beginner'),
            'description': f"AI-generated internship opportunity in {', '.join(user_prefs.get('domains', ['technology']))} based on your preferences.",
            'url': '#',
            'source': 'Gemini AI',
            'ai_generated': True
        }]
    
    def generate_career_insights(self, user_prefs: Dict, existing_matches: List[Dict]) -> Dict:
        """Generate career insights and recommendations using Gemini"""
        try:
            tech_stack = ", ".join(user_prefs.get('tech_stack', []))
            domains = ", ".join(user_prefs.get('domains', []))
            
            prompt = f"""
            As a career advisor, provide insights for a student with:
            Tech Stack: {tech_stack or 'General programming'}
            Domains: {domains or 'General technology'}
            Experience: {user_prefs.get('experience', 'Beginner')}
            
            They found {len(existing_matches)} internship matches. Provide:
            1. Career path recommendations (2-3 paths)
            2. Skills to develop next (3-4 skills)
            3. Industry trends relevant to their interests
            4. Tips for internship applications
            5. Long-term career advice
            
            Format as JSON:
            {{
              "career_paths": ["Path 1", "Path 2"],
              "skills_to_develop": ["Skill 1", "Skill 2"],
              "industry_trends": ["Trend 1", "Trend 2"],
              "application_tips": ["Tip 1", "Tip 2"],
              "long_term_advice": "Comprehensive career advice"
            }}
            """
            
            response = self.model.generate_content(prompt)
            
            # Parse JSON response
            json_start = response.text.find('{')
            json_end = response.text.rfind('}') + 1
            
            if json_start != -1 and json_end > json_start:
                json_str = response.text[json_start:json_end]
                insights = json.loads(json_str)
                return insights
            
            return self._default_insights()
            
        except Exception as e:
            print(f"Career insights error: {e}")
            return self._default_insights()
    
    def _default_insights(self) -> Dict:
        """Default career insights when AI generation fails"""
        return {
            "career_paths": [
                "Full-stack Web Developer",
                "Software Engineer",
                "Data Analyst"
            ],
            "skills_to_develop": [
                "Version control (Git)",
                "Problem-solving",
                "Communication skills",
                "Testing and debugging"
            ],
            "industry_trends": [
                "Remote work is becoming standard",
                "AI/ML integration in all fields",
                "Cloud-first development"
            ],
            "application_tips": [
                "Build a strong portfolio on GitHub",
                "Customize your resume for each application",
                "Practice coding interviews"
            ],
            "long_term_advice": "Focus on continuous learning and building real projects to demonstrate your skills."
        }
    
    def enhance_job_descriptions(self, internships: List[Dict]) -> List[Dict]:
        """Enhance existing job descriptions with AI insights"""
        enhanced_internships = []
        
        for internship in internships[:5]:  # Limit to first 5 to avoid API limits
            try:
                prompt = f"""
                Enhance this internship description with additional insights:
                
                Company: {internship.get('company')}
                Position: {internship.get('position')}
                Tech: {', '.join(internship.get('required_tech', []))}
                Domain: {', '.join(internship.get('domains', []))}
                
                Original description: {internship.get('description', '')[:200]}
                
                Provide:
                1. What skills you'll likely develop
                2. Potential career progression
                3. Why this role is valuable
                
                Keep it concise (2-3 sentences each).
                """
                
                response = self.model.generate_content(prompt)
                
                # Add AI enhancement to the internship
                enhanced_internship = internship.copy()
                enhanced_internship['ai_enhancement'] = response.text
                enhanced_internships.append(enhanced_internship)
                
            except Exception as e:
                print(f"Enhancement error for {internship.get('company')}: {e}")
                enhanced_internships.append(internship)
        
        # Add remaining internships without enhancement
        enhanced_internships.extend(internships[5:])
        
        return enhanced_internships

# Example usage and testing
if __name__ == "__main__":
    # Test the Gemini integration
    try:
        # You need to set your Gemini API key
        gemini_ai = GeminiInternshipAI()
        
        # Test user preferences
        test_prefs = {
            'tech_stack': ['JavaScript', 'React', 'Python'],
            'domains': ['Web Development', 'Data Science'],
            'experience': 'Beginner',
            'remote_only': True,
            'paid_only': True,
            'keywords': ['startup', 'fintech']
        }
        
        print("Testing Gemini internship suggestions...")
        suggestions = gemini_ai.generate_internship_suggestions(test_prefs)
        print(f"Generated {len(suggestions)} suggestions")
        
        for suggestion in suggestions:
            print(f"- {suggestion['company']}: {suggestion['position']}")
        
        print("\nTesting career insights...")
        insights = gemini_ai.generate_career_insights(test_prefs, suggestions)
        print(f"Career paths: {insights.get('career_paths', [])}")
        
    except Exception as e:
        print(f"Test failed: {e}")
        print("Make sure to set your GEMINI_API_KEY environment variable")