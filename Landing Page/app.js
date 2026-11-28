// InternMatch AI - Main Application Router
class InternMatchApp {
    constructor() {
        this.currentPage = 'dashboard';
        this.user = this.loadUser();
        this.savedInternships = JSON.parse(localStorage.getItem('savedInternships') || '[]');
        this.init();
    }

    init() {
        this.setupRouter();
        this.setupNavigation();
        this.loadPage(window.location.hash.slice(1) || 'dashboard');
    }

    setupRouter() {
        window.addEventListener('hashchange', () => {
            const page = window.location.hash.slice(1) || 'dashboard';
            this.loadPage(page);
        });
    }

    setupNavigation() {
        document.querySelectorAll('[data-page]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                window.location.hash = page;
            });
        });
    }

    loadPage(page) {
        this.currentPage = page;
        this.updateActiveNav(page);
        this.renderPage(page);
    }

    updateActiveNav(page) {
        document.querySelectorAll('[data-page]').forEach(link => {
            link.classList.toggle('active', link.dataset.page === page);
        });
    }

    renderPage(page) {
        const content = document.getElementById('app-content');
        const pages = {
            'dashboard': () => this.renderDashboard(),
            'recommendations': () => this.renderRecommendations(),
            'saved': () => this.renderSaved(),
            'profile': () => this.renderProfile(),
            'about': () => this.renderAbout(),
            'contact': () => this.renderContact(),
            'feedback': () => this.renderFeedback()
        };

        if (pages[page]) {
            content.innerHTML = pages[page]();
            this.initPageScripts(page);
        }
    }

    loadUser() {
        return JSON.parse(localStorage.getItem('user') || '{"name": "Guest", "email": ""}');
    }

    initPageScripts(page) {
        if (page === 'recommendations') {
            window.recommendationsPage = new RecommendationsPage();
        } else if (page === 'saved') {
            window.savedPage = new SavedInternshipsPage();
        } else if (page === 'dashboard') {
            window.dashboardPage = new DashboardPage();
        } else if (page === 'feedback') {
            window.feedbackPage = new FeedbackPage();
        }
    }

    renderDashboard() {
        return new DashboardPage().render();
    }

    renderRecommendations() {
        return new RecommendationsPage().render();
    }

    renderSaved() {
        return new SavedInternshipsPage().render();
    }

    renderProfile() {
        return new ProfilePage().render();
    }

    renderFeedback() {
        return new FeedbackPage().render();
    }

    renderAbout() {
        return `
            <div class="page-container">
                <div class="page-header">
                    <h1><i class="fas fa-info-circle"></i> About InternMatch AI</h1>
                    <p>Your AI-powered internship discovery platform</p>
                </div>
                
                <div class="content-section">
                    <div class="card">
                        <h2>Our Mission</h2>
                        <p>InternMatch AI is dedicated to helping students and early-career professionals find the perfect internship opportunities using artificial intelligence and machine learning.</p>
                    </div>
                    
                    <div class="card">
                        <h2>How It Works</h2>
                        <ol>
                            <li><strong>Build Your Profile:</strong> Tell us about your skills, interests, and preferences</li>
                            <li><strong>AI Matching:</strong> Our algorithm analyzes thousands of internships to find your best matches</li>
                            <li><strong>Get Recommendations:</strong> Receive personalized internship suggestions with match scores</li>
                            <li><strong>Apply Directly:</strong> One-click access to application pages</li>
                        </ol>
                    </div>
                    
                    <div class="card">
                        <h2>Data Sources</h2>
                        <ul>
                            <li>489+ Web Development Internships</li>
                            <li>Adzuna Job API</li>
                            <li>Remotive Remote Jobs</li>
                            <li>Google Summer of Code Organizations</li>
                            <li>Gemini AI-Generated Opportunities</li>
                        </ul>
                    </div>
                    
                    <div class="card">
                        <h2>Technology Stack</h2>
                        <p><strong>Frontend:</strong> HTML5, CSS3, JavaScript (ES6+)</p>
                        <p><strong>Backend:</strong> Python, FastAPI</p>
                        <p><strong>AI:</strong> Google Gemini AI</p>
                        <p><strong>Data:</strong> Multiple APIs and curated datasets</p>
                    </div>
                </div>
            </div>
        `;
    }

    renderContact() {
        return `
            <div class="page-container">
                <div class="page-header">
                    <h1><i class="fas fa-envelope"></i> Contact Us</h1>
                    <p>Get in touch with the InternMatch AI team</p>
                </div>
                
                <div class="contact-grid">
                    <div class="card">
                        <h3><i class="fas fa-envelope"></i> Email</h3>
                        <p>For general inquiries:</p>
                        <a href="mailto:support@internmatch.ai">support@internmatch.ai</a>
                        <p style="margin-top: 1rem;">For partnerships:</p>
                        <a href="mailto:partnerships@internmatch.ai">partnerships@internmatch.ai</a>
                    </div>
                    
                    <div class="card">
                        <h3><i class="fas fa-comment-dots"></i> Feedback</h3>
                        <p>Have suggestions or found a bug?</p>
                        <button class="btn-primary" onclick="window.location.hash='feedback'">
                            Send Feedback
                        </button>
                    </div>
                    
                    <div class="card">
                        <h3><i class="fab fa-github"></i> GitHub</h3>
                        <p>Check out our open-source project:</p>
                        <a href="https://github.com/internmatch-ai" target="_blank">github.com/internmatch-ai</a>
                    </div>
                    
                    <div class="card">
                        <h3><i class="fas fa-users"></i> Community</h3>
                        <p>Join our community:</p>
                        <a href="https://discord.gg/internmatch" target="_blank">Discord Server</a>
                    </div>
                </div>
                
                <div class="card" style="margin-top: 2rem;">
                    <h3>Frequently Asked Questions</h3>
                    <div class="faq-item">
                        <h4>Is InternMatch AI free to use?</h4>
                        <p>Yes! InternMatch AI is completely free for students and job seekers.</p>
                    </div>
                    <div class="faq-item">
                        <h4>How accurate are the match scores?</h4>
                        <p>Our AI algorithm considers multiple factors including skills, experience, and preferences to provide accurate match scores.</p>
                    </div>
                    <div class="faq-item">
                        <h4>Can I suggest new internship sources?</h4>
                        <p>Absolutely! Use our feedback form to suggest new data sources.</p>
                    </div>
                </div>
            </div>
        `;
    }
}

// Initialize app and UI interactions
document.addEventListener('DOMContentLoaded', () => {
    // Initialize main app
    window.app = new InternMatchApp();
    
    // User Menu Toggle
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.getElementById('userDropdown');
    const feedbackBtn = document.getElementById('feedbackBtn');
    
    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('active');
        });
        
        document.addEventListener('click', () => {
            userDropdown.classList.remove('active');
        });
    }
    
    if (feedbackBtn) {
        feedbackBtn.addEventListener('click', () => {
            window.location.hash = 'feedback';
        });
    }
    
    // Mobile menu toggle
    const mobileToggle = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }
});
