// API Client for Backend Communication
class APIClient {
    constructor() {
        this.baseURL = 'http://localhost:8000';
        this.timeout = 15000;
    }

    async request(endpoint, options = {}) {
        const url = this.baseURL + endpoint;
        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);
            
            const response = await fetch(url, {
                ...config,
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            return await response.json();
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('Request timeout');
            }
            throw error;
        }
    }

    // GET request
    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    // POST request
    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // Health Check
    async healthCheck() {
        return this.get('/health');
    }

    // Match Internships
    async matchInternships(preferences) {
        return this.post('/api/match', preferences);
    }

    // Get Spreadsheet Data
    async getSpreadsheetData(filePath = 'web_dev_internships_cleaned.csv') {
        return this.get(`/api/internships/spreadsheet?file_path=${filePath}`);
    }

    // Get Adzuna Jobs
    async getAdzunaJobs(tech = 'python', location = 'us') {
        return this.get(`/api/internships/adzuna?tech=${tech}&location=${location}`);
    }

    // Get Remotive Jobs
    async getRemotiveJobs() {
        return this.get('/api/internships/remotive');
    }

    // Get Gemini AI Suggestions
    async getGeminiSuggestions(preferences) {
        return this.post('/api/gemini/suggestions', preferences);
    }

    // Get Career Insights
    async getCareerInsights(preferences) {
        return this.post('/api/gemini/insights', preferences);
    }

    // Submit Feedback
    async submitFeedback(feedback) {
        return this.post('/api/feedback', feedback);
    }
}

// Create global API instance
const api = new APIClient();
