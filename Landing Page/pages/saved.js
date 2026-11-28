// Saved Internships Page
class SavedInternshipsPage {
    constructor() {
        this.saved = JSON.parse(localStorage.getItem('savedInternships') || '[]');
        this.filtered = [...this.saved];
        this.init();
    }

    init() {
        setTimeout(() => this.attachEventListeners(), 100);
    }

    render() {
        return `
            <div class="saved-container">
                <div class="page-header">
                    <div>
                        <h1><i class="fas fa-bookmark"></i> Saved Internships</h1>
                        <p>${this.saved.length} internships saved</p>
                    </div>
                    <div class="header-actions">
                        <button class="btn-secondary" onclick="window.savedPage.exportCSV()">
                            <i class="fas fa-file-csv"></i> Export CSV
                        </button>
                        <button class="btn-secondary" onclick="window.savedPage.exportPDF()">
                            <i class="fas fa-file-pdf"></i> Export PDF
                        </button>
                        ${this.saved.length > 0 ? `
                            <button class="btn-danger" onclick="window.savedPage.clearAll()">
                                <i class="fas fa-trash"></i> Clear All
                            </button>
                        ` : ''}
                    </div>
                </div>

                ${this.saved.length > 0 ? `
                    <div class="saved-filters">
                        <input type="text" id="savedSearch" placeholder="Search saved internships..." class="search-input">
                        <select id="savedSort" class="filter-select" onchange="window.savedPage.sort(this.value)">
                            <option value="recent">Recently Saved</option>
                            <option value="company">Company A-Z</option>
                            <option value="match">Best Match</option>
                        </select>
                    </div>
                ` : ''}

                <div id="savedGrid" class="saved-grid">
                    ${this.renderSavedItems()}
                </div>
            </div>
        `;
    }

    renderSavedItems() {
        if (this.filtered.length === 0) {
            return `
                <div class="empty-state-large">
                    <i class="fas fa-bookmark fa-4x"></i>
                    <h2>No Saved Internships</h2>
                    <p>Start saving internships from the recommendations page</p>
                    <button class="btn-primary" onclick="window.location.hash='recommendations'">
                        <i class="fas fa-search"></i> Find Internships
                    </button>
                </div>
            `;
        }

        return this.filtered.map(item => `
            <div class="saved-card">
                <div class="saved-card-header">
                    <div class="match-badge">${item.match_score || 0}% Match</div>
                    <div class="saved-actions">
                        <button class="btn-icon" onclick="window.savedPage.toggleApplied('${item.id}')" title="${item.applied ? 'Mark as not applied' : 'Mark as applied'}">
                            <i class="fas fa-check-circle ${item.applied ? 'text-success' : ''}"></i>
                        </button>
                        <button class="btn-icon" onclick="window.savedPage.remove('${item.id}')" title="Remove">
                            <i class="fas fa-trash text-danger"></i>
                        </button>
                    </div>
                </div>
                <div class="saved-card-body">
                    <h3>${item.company}</h3>
                    <h4>${item.position}</h4>
                    <div class="card-meta">
                        <span><i class="fas fa-map-marker-alt"></i> ${item.location}</span>
                        <span><i class="fas fa-clock"></i> ${item.duration}</span>
                        <span><i class="fas fa-dollar-sign"></i> ${item.stipend}</span>
                    </div>
                    <div class="tech-tags">
                        ${(item.required_tech || item.requiredTech || []).slice(0, 5).map(tech => 
                            `<span class="tech-tag">${tech}</span>`
                        ).join('')}
                    </div>
                    ${item.applied ? '<div class="applied-badge"><i class="fas fa-check"></i> Applied</div>' : ''}
                    <div class="saved-date">Saved ${this.formatDate(item.savedAt)}</div>
                </div>
                <div class="saved-card-footer">
                    <button class="btn-primary" onclick="window.open('${item.url}', '_blank')">
                        <i class="fas fa-external-link-alt"></i> Apply Now
                    </button>
                    ${item.company_url ? `
                        <button class="btn-secondary" onclick="window.open('${item.company_url}', '_blank')">
                            <i class="fas fa-building"></i> Company
                        </button>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    attachEventListeners() {
        const searchInput = document.getElementById('savedSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => this.search(e.target.value));
        }
    }

    search(query) {
        query = query.toLowerCase();
        this.filtered = this.saved.filter(item => 
            item.company.toLowerCase().includes(query) ||
            item.position.toLowerCase().includes(query) ||
            item.location.toLowerCase().includes(query)
        );
        this.updateGrid();
    }

    sort(by) {
        if (by === 'recent') {
            this.filtered.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
        } else if (by === 'company') {
            this.filtered.sort((a, b) => a.company.localeCompare(b.company));
        } else if (by === 'match') {
            this.filtered.sort((a, b) => (b.match_score || 0) - (a.match_score || 0));
        }
        this.updateGrid();
    }

    toggleApplied(id) {
        const item = this.saved.find(s => s.id === id);
        if (item) {
            item.applied = !item.applied;
            localStorage.setItem('savedInternships', JSON.stringify(this.saved));
            this.filtered = [...this.saved];
            this.updateGrid();
            showToast(item.applied ? 'Marked as applied' : 'Unmarked', 'success');
        }
    }

    remove(id) {
        if (confirm('Remove this internship from saved?')) {
            this.saved = this.saved.filter(s => s.id !== id);
            this.filtered = this.filtered.filter(s => s.id !== id);
            localStorage.setItem('savedInternships', JSON.stringify(this.saved));
            this.updateGrid();
            updateSavedCount();
            showToast('Removed from saved', 'info');
        }
    }

    clearAll() {
        if (confirm(`Clear all ${this.saved.length} saved internships?`)) {
            localStorage.setItem('savedInternships', '[]');
            this.saved = [];
            this.filtered = [];
            this.updateGrid();
            updateSavedCount();
            showToast('All saved internships cleared', 'info');
        }
    }

    updateGrid() {
        document.getElementById('savedGrid').innerHTML = this.renderSavedItems();
    }

    exportCSV() {
        const headers = ['Company', 'Position', 'Location', 'Duration', 'Stipend', 'Match Score', 'Applied', 'URL'];
        const rows = this.saved.map(item => [
            item.company,
            item.position,
            item.location,
            item.duration,
            item.stipend,
            item.match_score || 0,
            item.applied ? 'Yes' : 'No',
            item.url
        ]);

        const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `saved-internships-${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('CSV exported successfully', 'success');
    }

    exportPDF() {
        showToast('PDF export feature coming soon!', 'info');
        // TODO: Implement PDF export using jsPDF library
    }

    formatDate(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / 86400000);
        
        if (days === 0) return 'today';
        if (days === 1) return 'yesterday';
        if (days < 7) return `${days} days ago`;
        if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
        return date.toLocaleDateString();
    }
}
