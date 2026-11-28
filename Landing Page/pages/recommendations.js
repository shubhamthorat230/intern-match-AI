// Recommendations Page - Enhanced Search and Filters
class RecommendationsPage {
    constructor() {
        this.filters = this.loadFilters();
        this.results = [];
        this.viewMode = 'grid';
        this.sortBy = 'match';
        this.init();
    }

    loadFilters() {
        return JSON.parse(localStorage.getItem('lastFilters') || JSON.stringify({
            tech_stack: [],
            domains: [],
            experience: 'Beginner',
            remote_only: false,
            paid_only: false,
            gsoc_only: false,
            keywords: [],
            location: '',
            stipend_min: 0
        }));
    }

    init() {
        setTimeout(() => {
            this.attachEventListeners();
            this.loadSavedFilters();
        }, 100);
    }

    render() {
        return `
            <div class="recommendations-container">
                <!-- Filters Sidebar -->
                <div class="filters-sidebar">
                    <div class="filters-header">
                        <h3><i class="fas fa-filter"></i> Filters</h3>
                        <button class="btn-text" onclick="window.recommendationsPage.resetFilters()">
                            Reset
                        </button>
                    </div>

                    <!-- Search Bar -->
                    <div class="filter-group">
                        <label>Search</label>
                        <div class="search-input">
                            <i class="fas fa-search"></i>
                            <input type="text" id="searchInput" placeholder="Search internships...">
                        </div>
                    </div>

                    <!-- Tech Stack -->
                    <div class="filter-group">
                        <label>Tech Stack</label>
                        <div class="tech-chips" id="techChips">
                            ${this.renderTechChips()}
                        </div>
                    </div>

                    <!-- Domains -->
                    <div class="filter-group">
                        <label>Domains</label>
                        <div class="domain-chips" id="domainChips">
                            ${this.renderDomainChips()}
                        </div>
                    </div>

                    <!-- Experience Level -->
                    <div class="filter-group">
                        <label>Experience Level</label>
                        <select id="experienceSelect" class="filter-select">
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                    </div>

                    <!-- Location -->
                    <div class="filter-group">
                        <label>Location</label>
                        <input type="text" id="locationInput" class="filter-input" placeholder="Any location">
                    </div>

                    <!-- Stipend Range -->
                    <div class="filter-group">
                        <label>Min Stipend: $<span id="stipendValue">0</span></label>
                        <input type="range" id="stipendRange" min="0" max="5000" step="100" value="0" class="filter-range">
                    </div>

                    <!-- Toggle Filters -->
                    <div class="filter-group">
                        <label class="filter-checkbox">
                            <input type="checkbox" id="remoteOnly">
                            <span>Remote Only</span>
                        </label>
                        <label class="filter-checkbox">
                            <input type="checkbox" id="paidOnly">
                            <span>Paid Only</span>
                        </label>
                        <label class="filter-checkbox">
                            <input type="checkbox" id="gsocOnly">
                            <span>GSoC Only</span>
                        </label>
                    </div>

                    <!-- Search Button -->
                    <button class="btn-primary btn-block" onclick="window.recommendationsPage.search()">
                        <i class="fas fa-search"></i> Find Matches
                    </button>
                </div>

                <!-- Results Area -->
                <div class="results-area">
                    <!-- Results Header -->
                    <div class="results-header">
                        <div class="results-info">
                            <h2>Recommendations</h2>
                            <p id="resultsCount">0 matches found</p>
                        </div>
                        <div class="results-controls">
                            <div class="view-toggle">
                                <button class="view-btn active" data-view="grid" onclick="window.recommendationsPage.setView('grid')">
                                    <i class="fas fa-th"></i>
                                </button>
                                <button class="view-btn" data-view="list" onclick="window.recommendationsPage.setView('list')">
                                    <i class="fas fa-list"></i>
                                </button>
                            </div>
                            <select class="sort-select" id="sortSelect" onchange="window.recommendationsPage.sort(this.value)">
                                <option value="match">Best Match</option>
                                <option value="date">Newest</option>
                                <option value="company">Company A-Z</option>
                            </select>
                        </div>
                    </div>

                    <!-- Results Grid -->
                    <div id="resultsContainer" class="results-grid">
                        <div class="empty-state">
                            <i class="fas fa-search fa-3x"></i>
                            <h3>Start Your Search</h3>
                            <p>Select your preferences and click "Find Matches" to discover internships</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderTechChips() {
        const techs = ['JavaScript', 'Python', 'Java', 'React', 'Node.js', 'TypeScript', 'Go', 'Rust', 'C++', 'Swift'];
        return techs.map(tech => `
            <div class="chip" data-value="${tech}" onclick="window.recommendationsPage.toggleChip(this, 'tech')">
                ${tech}
            </div>
        `).join('');
    }

    renderDomainChips() {
        const domains = ['Web Development', 'Mobile Development', 'Data Science', 'Machine Learning', 'DevOps', 'Cybersecurity'];
        return domains.map(domain => `
            <div class="chip" data-value="${domain}" onclick="window.recommendationsPage.toggleChip(this, 'domain')">
                ${domain}
            </div>
        `).join('');
    }

    attachEventListeners() {
        document.getElementById('stipendRange')?.addEventListener('input', (e) => {
            document.getElementById('stipendValue').textContent = e.target.value;
        });
    }

    loadSavedFilters() {
        // Apply saved filters to UI
        document.getElementById('experienceSelect').value = this.filters.experience;
        document.getElementById('remoteOnly').checked = this.filters.remote_only;
        document.getElementById('paidOnly').checked = this.filters.paid_only;
        document.getElementById('gsocOnly').checked = this.filters.gsoc_only;
    }

    toggleChip(element, type) {
        element.classList.toggle('active');
        const value = element.dataset.value;
        const key = type === 'tech' ? 'tech_stack' : 'domains';
        
        if (element.classList.contains('active')) {
            if (!this.filters[key].includes(value)) {
                this.filters[key].push(value);
            }
        } else {
            this.filters[key] = this.filters[key].filter(v => v !== value);
        }
    }

    async search() {
        showLoading();
        
        // Collect filters
        this.filters.experience = document.getElementById('experienceSelect').value;
        this.filters.remote_only = document.getElementById('remoteOnly').checked;
        this.filters.paid_only = document.getElementById('paidOnly').checked;
        this.filters.gsoc_only = document.getElementById('gsocOnly').checked;
        this.filters.location = document.getElementById('locationInput').value;
        this.filters.stipend_min = parseInt(document.getElementById('stipendRange').value);
        
        // Save filters
        localStorage.setItem('lastFilters', JSON.stringify(this.filters));
        
        try {
            const response = await fetch('http://localhost:8000/api/match', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(this.filters)
            });
            
            const data = await response.json();
            this.results = data.matches || [];
            
            // Save to history
            const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
            history.unshift({
                timestamp: Date.now(),
                tech: this.filters.tech_stack,
                count: this.results.length,
                avgScore: this.results.length > 0 
                    ? Math.round(this.results.reduce((sum, r) => sum + (r.match_score || 0), 0) / this.results.length)
                    : 0
            });
            localStorage.setItem('searchHistory', JSON.stringify(history.slice(0, 10)));
            
            this.displayResults();
            showToast(`Found ${this.results.length} matches!`, 'success');
        } catch (error) {
            showToast('Failed to fetch recommendations', 'error');
            console.error(error);
        } finally {
            hideLoading();
        }
    }

    displayResults() {
        const container = document.getElementById('resultsContainer');
        document.getElementById('resultsCount').textContent = `${this.results.length} matches found`;
        
        if (this.results.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox fa-3x"></i>
                    <h3>No Results Found</h3>
                    <p>Try adjusting your filters</p>
                </div>
            `;
            return;
        }
        
        container.className = this.viewMode === 'grid' ? 'results-grid' : 'results-list';
        container.innerHTML = this.results.map(internship => this.renderCard(internship)).join('');
    }

    renderCard(internship) {
        const isSaved = this.isSaved(internship.id);
        return `
            <div class="internship-card ${this.viewMode === 'list' ? 'list-view' : ''}">
                <div class="card-header">
                    <div class="match-badge">${internship.match_score || 0}% Match</div>
                    <button class="save-btn ${isSaved ? 'saved' : ''}" onclick="window.recommendationsPage.toggleSave('${internship.id}')">
                        <i class="fas fa-bookmark"></i>
                    </button>
                </div>
                <div class="card-body">
                    <h3>${internship.company}</h3>
                    <h4>${internship.position}</h4>
                    <div class="card-meta">
                        <span><i class="fas fa-map-marker-alt"></i> ${internship.location}</span>
                        <span><i class="fas fa-clock"></i> ${internship.duration}</span>
                        <span><i class="fas fa-dollar-sign"></i> ${internship.stipend}</span>
                    </div>
                    <div class="tech-tags">
                        ${(internship.required_tech || internship.requiredTech || []).slice(0, 4).map(tech => 
                            `<span class="tech-tag">${tech}</span>`
                        ).join('')}
                    </div>
                    <p class="card-description">${internship.description}</p>
                </div>
                <div class="card-footer">
                    <button class="btn-primary" onclick="window.open('${internship.url}', '_blank')">
                        <i class="fas fa-external-link-alt"></i> Apply Now
                    </button>
                    ${internship.company_url ? `
                        <button class="btn-secondary" onclick="window.open('${internship.company_url}', '_blank')">
                            <i class="fas fa-building"></i> Company
                        </button>
                    ` : ''}
                </div>
            </div>
        `;
    }

    isSaved(id) {
        const saved = JSON.parse(localStorage.getItem('savedInternships') || '[]');
        return saved.some(s => s.id === id);
    }

    toggleSave(id) {
        const saved = JSON.parse(localStorage.getItem('savedInternships') || '[]');
        const internship = this.results.find(r => r.id === id);
        
        if (!internship) return;
        
        const index = saved.findIndex(s => s.id === id);
        if (index > -1) {
            saved.splice(index, 1);
            showToast('Removed from saved', 'info');
        } else {
            saved.push({ ...internship, savedAt: Date.now() });
            showToast('Saved successfully!', 'success');
        }
        
        localStorage.setItem('savedInternships', JSON.stringify(saved));
        this.displayResults();
        updateSavedCount();
    }

    setView(mode) {
        this.viewMode = mode;
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === mode);
        });
        this.displayResults();
    }

    sort(by) {
        this.sortBy = by;
        if (by === 'match') {
            this.results.sort((a, b) => (b.match_score || 0) - (a.match_score || 0));
        } else if (by === 'date') {
            this.results.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
        } else if (by === 'company') {
            this.results.sort((a, b) => a.company.localeCompare(b.company));
        }
        this.displayResults();
    }

    resetFilters() {
        this.filters = {
            tech_stack: [],
            domains: [],
            experience: 'Beginner',
            remote_only: false,
            paid_only: false,
            gsoc_only: false,
            keywords: [],
            location: '',
            stipend_min: 0
        };
        document.querySelectorAll('.chip').forEach(chip => chip.classList.remove('active'));
        document.getElementById('experienceSelect').value = 'Beginner';
        document.getElementById('remoteOnly').checked = false;
        document.getElementById('paidOnly').checked = false;
        document.getElementById('gsocOnly').checked = false;
        document.getElementById('locationInput').value = '';
        document.getElementById('stipendRange').value = 0;
        document.getElementById('stipendValue').textContent = '0';
        showToast('Filters reset', 'info');
    }
}
