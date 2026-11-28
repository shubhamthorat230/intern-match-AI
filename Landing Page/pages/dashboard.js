// Dashboard Page - Analytics and Overview
class DashboardPage {
    constructor() {
        this.stats = this.loadStats();
        this.recentMatches = [];
    }

    loadStats() {
        const saved = JSON.parse(localStorage.getItem('savedInternships') || '[]');
        const searchHistory = JSON.parse(localStorage.getItem('searchHistory') || '[]');
        
        return {
            totalMatches: searchHistory.reduce((sum, search) => sum + (search.count || 0), 0),
            avgMatch: searchHistory.length > 0 
                ? Math.round(searchHistory.reduce((sum, s) => sum + (s.avgScore || 0), 0) / searchHistory.length)
                : 0,
            saved: saved.length,
            applied: saved.filter(s => s.applied).length
        };
    }

    render() {
        return `
            <div class="dashboard-container">
                <!-- Welcome Banner -->
                <div class="welcome-banner">
                    <div class="welcome-content">
                        <h1>Welcome back, ${window.app?.user?.name || 'Guest'}! 👋</h1>
                        <p>Here's your internship search overview</p>
                    </div>
                    <button class="btn-primary" onclick="window.location.hash='recommendations'">
                        <i class="fas fa-search"></i> Find Internships
                    </button>
                </div>

                <!-- Stats Grid -->
                <div class="stats-grid">
                    <div class="stat-card stat-blue">
                        <div class="stat-icon">📊</div>
                        <div class="stat-info">
                            <div class="stat-value">${this.stats.totalMatches}</div>
                            <div class="stat-label">Total Matches</div>
                        </div>
                    </div>
                    <div class="stat-card stat-green">
                        <div class="stat-icon">🎯</div>
                        <div class="stat-info">
                            <div class="stat-value">${this.stats.avgMatch}%</div>
                            <div class="stat-label">Avg Match Score</div>
                        </div>
                    </div>
                    <div class="stat-card stat-purple">
                        <div class="stat-icon">💾</div>
                        <div class="stat-info">
                            <div class="stat-value">${this.stats.saved}</div>
                            <div class="stat-label">Saved</div>
                        </div>
                    </div>
                    <div class="stat-card stat-orange">
                        <div class="stat-icon">✅</div>
                        <div class="stat-info">
                            <div class="stat-value">${this.stats.applied}</div>
                            <div class="stat-label">Applied</div>
                        </div>
                    </div>
                </div>

                <!-- Charts Section -->
                <div class="charts-section">
                    <div class="chart-card">
                        <h3>Domain Distribution</h3>
                        <canvas id="domainChart"></canvas>
                    </div>
                    <div class="chart-card">
                        <h3>Recent Activity</h3>
                        <div class="activity-list">
                            ${this.renderActivityList()}
                        </div>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="quick-actions">
                    <h3>Quick Actions</h3>
                    <div class="action-grid">
                        <button class="action-btn" onclick="window.location.hash='recommendations'">
                            <i class="fas fa-search"></i>
                            <span>Search Internships</span>
                        </button>
                        <button class="action-btn" onclick="window.location.hash='saved'">
                            <i class="fas fa-bookmark"></i>
                            <span>View Saved</span>
                        </button>
                        <button class="action-btn" onclick="window.location.hash='profile'">
                            <i class="fas fa-user-edit"></i>
                            <span>Update Profile</span>
                        </button>
                        <button class="action-btn" onclick="window.location.hash='feedback'">
                            <i class="fas fa-comment"></i>
                            <span>Send Feedback</span>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    renderActivityList() {
        const history = JSON.parse(localStorage.getItem('searchHistory') || '[]').slice(0, 5);
        if (history.length === 0) {
            return '<div class="empty-state">No recent activity</div>';
        }
        return history.map(item => `
            <div class="activity-item">
                <div class="activity-icon">🔍</div>
                <div class="activity-details">
                    <div class="activity-title">Searched for ${item.tech?.join(', ') || 'internships'}</div>
                    <div class="activity-time">${this.formatTime(item.timestamp)}</div>
                </div>
                <div class="activity-count">${item.count} results</div>
            </div>
        `).join('');
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        const hours = Math.floor(diff / 3600000);
        if (hours < 1) return 'Just now';
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
    }
}
