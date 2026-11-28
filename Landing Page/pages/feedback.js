// Feedback Form Page
class FeedbackPage {
    constructor() {
        this.init();
    }

    init() {
        setTimeout(() => this.attachEventListeners(), 100);
    }

    render() {
        return `
            <div class="feedback-container">
                <div class="feedback-header">
                    <h1><i class="fas fa-comment-dots"></i> Send Us Feedback</h1>
                    <p>Help us improve InternMatch AI with your suggestions and feedback</p>
                </div>

                <div class="feedback-grid">
                    <div class="feedback-form-section">
                        <form id="feedbackForm" class="feedback-form">
                            <div class="form-group">
                                <label>Your Name *</label>
                                <input type="text" id="feedbackName" required placeholder="John Doe">
                            </div>

                            <div class="form-group">
                                <label>Email Address *</label>
                                <input type="email" id="feedbackEmail" required placeholder="john@example.com">
                            </div>

                            <div class="form-group">
                                <label>Category *</label>
                                <select id="feedbackCategory" required>
                                    <option value="">Select a category</option>
                                    <option value="feature">Feature Request</option>
                                    <option value="bug">Bug Report</option>
                                    <option value="improvement">Improvement Suggestion</option>
                                    <option value="data">Request New Data Source</option>
                                    <option value="general">General Feedback</option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label>Subject *</label>
                                <input type="text" id="feedbackSubject" required placeholder="Brief description">
                            </div>

                            <div class="form-group">
                                <label>Message *</label>
                                <textarea id="feedbackMessage" rows="6" required placeholder="Tell us more about your feedback..."></textarea>
                                <div class="char-count">
                                    <span id="charCount">0</span> / 1000 characters
                                </div>
                            </div>

                            <div class="form-group">
                                <label>Attachment (optional)</label>
                                <div class="file-upload">
                                    <input type="file" id="feedbackFile" accept="image/*,.pdf,.doc,.docx">
                                    <label for="feedbackFile" class="file-upload-label">
                                        <i class="fas fa-paperclip"></i>
                                        <span>Attach File</span>
                                    </label>
                                    <div id="fileName" class="file-name"></div>
                                </div>
                            </div>

                            <div class="form-actions">
                                <button type="button" class="btn-secondary" onclick="window.feedbackPage.resetForm()">
                                    <i class="fas fa-undo"></i> Reset
                                </button>
                                <button type="submit" class="btn-primary">
                                    <i class="fas fa-paper-plane"></i> Submit Feedback
                                </button>
                            </div>
                        </form>
                    </div>

                    <div class="feedback-info-section">
                        <div class="info-card">
                            <h3><i class="fas fa-lightbulb"></i> Feature Requests</h3>
                            <p>Have an idea for a new feature? We'd love to hear it! Your suggestions help us make InternMatch AI better for everyone.</p>
                        </div>

                        <div class="info-card">
                            <h3><i class="fas fa-bug"></i> Bug Reports</h3>
                            <p>Found a bug? Please let us know with as much detail as possible so we can fix it quickly.</p>
                        </div>

                        <div class="info-card">
                            <h3><i class="fas fa-database"></i> Data Sources</h3>
                            <p>Know of an internship platform we should integrate? Suggest new data sources to expand our database.</p>
                        </div>

                        <div class="info-card">
                            <h3><i class="fas fa-envelope"></i> Contact Us</h3>
                            <p>For urgent matters, email us at:</p>
                            <a href="mailto:support@internmatch.ai" class="contact-link">
                                support@internmatch.ai
                            </a>
                        </div>

                        <div class="info-card">
                            <h3><i class="fas fa-clock"></i> Response Time</h3>
                            <p>We typically respond within 24-48 hours. Thank you for your patience!</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        const form = document.getElementById('feedbackForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        const messageInput = document.getElementById('feedbackMessage');
        if (messageInput) {
            messageInput.addEventListener('input', (e) => {
                const count = e.target.value.length;
                document.getElementById('charCount').textContent = count;
                if (count > 1000) {
                    e.target.value = e.target.value.substring(0, 1000);
                }
            });
        }

        const fileInput = document.getElementById('feedbackFile');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                const fileNameDiv = document.getElementById('fileName');
                if (file) {
                    fileNameDiv.textContent = `📎 ${file.name} (${this.formatFileSize(file.size)})`;
                } else {
                    fileNameDiv.textContent = '';
                }
            });
        }
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('feedbackName').value,
            email: document.getElementById('feedbackEmail').value,
            category: document.getElementById('feedbackCategory').value,
            subject: document.getElementById('feedbackSubject').value,
            message: document.getElementById('feedbackMessage').value,
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent
        };

        showLoading();

        try {
            const response = await fetch('http://localhost:8000/api/feedback', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                showToast('Feedback submitted successfully! Thank you!', 'success');
                this.resetForm();
                
                // Save to local history
                const history = JSON.parse(localStorage.getItem('feedbackHistory') || '[]');
                history.unshift({
                    ...formData,
                    id: Date.now()
                });
                localStorage.setItem('feedbackHistory', JSON.stringify(history.slice(0, 10)));
            } else {
                throw new Error('Failed to submit feedback');
            }
        } catch (error) {
            console.error('Feedback submission error:', error);
            showToast('Failed to submit feedback. Please try again or email us directly.', 'error');
        } finally {
            hideLoading();
        }
    }

    resetForm() {
        document.getElementById('feedbackForm').reset();
        document.getElementById('charCount').textContent = '0';
        document.getElementById('fileName').textContent = '';
    }

    formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    }
}
