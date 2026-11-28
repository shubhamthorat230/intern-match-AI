// Profile Builder Page
class ProfilePage {
    constructor() {
        this.profile = this.loadProfile();
        this.init();
    }

    loadProfile() {
        return JSON.parse(localStorage.getItem('userProfile') || JSON.stringify({
            name: '',
            email: '',
            phone: '',
            location: '',
            bio: '',
            skills: [],
            domains: [],
            experience: 'Beginner',
            resume: null,
            portfolio: '',
            github: '',
            linkedin: '',
            preferences: {
                remote: true,
                minStipend: 0,
                duration: 'Any'
            }
        }));
    }

    init() {
        setTimeout(() => this.attachEventListeners(), 100);
    }

    render() {
        return `
            <div class="profile-container">
                <div class="page-header">
                    <h1><i class="fas fa-user-circle"></i> Your Profile</h1>
                    <p>Build your profile to get better recommendations</p>
                </div>

                <div class="profile-grid">
                    <!-- Personal Information -->
                    <div class="profile-section">
                        <h3><i class="fas fa-user"></i> Personal Information</h3>
                        <div class="form-group">
                            <label>Full Name</label>
                            <input type="text" id="profileName" value="${this.profile.name}" placeholder="John Doe">
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="profileEmail" value="${this.profile.email}" placeholder="john@example.com">
                        </div>
                        <div class="form-group">
                            <label>Phone</label>
                            <input type="tel" id="profilePhone" value="${this.profile.phone}" placeholder="+1 234 567 8900">
                        </div>
                        <div class="form-group">
                            <label>Location</label>
                            <input type="text" id="profileLocation" value="${this.profile.location}" placeholder="San Francisco, CA">
                        </div>
                        <div class="form-group">
                            <label>Bio</label>
                            <textarea id="profileBio" rows="4" placeholder="Tell us about yourself...">${this.profile.bio}</textarea>
                        </div>
                    </div>

                    <!-- Skills & Experience -->
                    <div class="profile-section">
                        <h3><i class="fas fa-code"></i> Skills & Experience</h3>
                        <div class="form-group">
                            <label>Technical Skills</label>
                            <div class="skills-input">
                                <input type="text" id="skillInput" placeholder="Add a skill...">
                                <button class="btn-icon" onclick="window.profilePage.addSkill()">
                                    <i class="fas fa-plus"></i>
                                </button>
                            </div>
                            <div class="skills-list" id="skillsList">
                                ${this.profile.skills.map(skill => `
                                    <span class="skill-tag">
                                        ${skill}
                                        <i class="fas fa-times" onclick="window.profilePage.removeSkill('${skill}')"></i>
                                    </span>
                                `).join('')}
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Preferred Domains</label>
                            <div class="domain-checkboxes">
                                ${['Web Development', 'Mobile Development', 'Data Science', 'Machine Learning', 'DevOps', 'Cybersecurity'].map(domain => `
                                    <label class="checkbox-label">
                                        <input type="checkbox" value="${domain}" ${this.profile.domains.includes(domain) ? 'checked' : ''}>
                                        <span>${domain}</span>
                                    </label>
                                `).join('')}
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Experience Level</label>
                            <select id="profileExperience">
                                <option value="Beginner" ${this.profile.experience === 'Beginner' ? 'selected' : ''}>Beginner</option>
                                <option value="Intermediate" ${this.profile.experience === 'Intermediate' ? 'selected' : ''}>Intermediate</option>
                                <option value="Advanced" ${this.profile.experience === 'Advanced' ? 'selected' : ''}>Advanced</option>
                            </select>
                        </div>
                    </div>

                    <!-- Links & Resume -->
                    <div class="profile-section">
                        <h3><i class="fas fa-link"></i> Links & Resume</h3>
                        <div class="form-group">
                            <label>Portfolio Website</label>
                            <input type="url" id="profilePortfolio" value="${this.profile.portfolio}" placeholder="https://yourportfolio.com">
                        </div>
                        <div class="form-group">
                            <label>GitHub Profile</label>
                            <input type="url" id="profileGithub" value="${this.profile.github}" placeholder="https://github.com/username">
                        </div>
                        <div class="form-group">
                            <label>LinkedIn Profile</label>
                            <input type="url" id="profileLinkedin" value="${this.profile.linkedin}" placeholder="https://linkedin.com/in/username">
                        </div>
                        <div class="form-group">
                            <label>Resume</label>
                            <div class="file-upload">
                                <input type="file" id="resumeUpload" accept=".pdf,.doc,.docx" onchange="window.profilePage.handleResumeUpload(event)">
                                <label for="resumeUpload" class="file-upload-label">
                                    <i class="fas fa-cloud-upload-alt"></i>
                                    <span>${this.profile.resume ? 'Change Resume' : 'Upload Resume'}</span>
                                </label>
                                ${this.profile.resume ? `<div class="file-name">${this.profile.resume.name}</div>` : ''}
                            </div>
                        </div>
                    </div>

                    <!-- Preferences -->
                    <div class="profile-section">
                        <h3><i class="fas fa-cog"></i> Preferences</h3>
                        <div class="form-group">
                            <label class="checkbox-label">
                                <input type="checkbox" id="prefRemote" ${this.profile.preferences.remote ? 'checked' : ''}>
                                <span>Prefer Remote Opportunities</span>
                            </label>
                        </div>
                        <div class="form-group">
                            <label>Minimum Stipend ($)</label>
                            <input type="number" id="prefStipend" value="${this.profile.preferences.minStipend}" min="0" step="100">
                        </div>
                        <div class="form-group">
                            <label>Preferred Duration</label>
                            <select id="prefDuration">
                                <option value="Any" ${this.profile.preferences.duration === 'Any' ? 'selected' : ''}>Any Duration</option>
                                <option value="1-3 months" ${this.profile.preferences.duration === '1-3 months' ? 'selected' : ''}>1-3 months</option>
                                <option value="3-6 months" ${this.profile.preferences.duration === '3-6 months' ? 'selected' : ''}>3-6 months</option>
                                <option value="6+ months" ${this.profile.preferences.duration === '6+ months' ? 'selected' : ''}>6+ months</option>
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Save Button -->
                <div class="profile-actions">
                    <button class="btn-secondary" onclick="window.profilePage.resetProfile()">
                        <i class="fas fa-undo"></i> Reset
                    </button>
                    <button class="btn-primary" onclick="window.profilePage.saveProfile()">
                        <i class="fas fa-save"></i> Save Profile
                    </button>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        document.getElementById('skillInput')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.addSkill();
            }
        });
    }

    addSkill() {
        const input = document.getElementById('skillInput');
        const skill = input.value.trim();
        
        if (skill && !this.profile.skills.includes(skill)) {
            this.profile.skills.push(skill);
            input.value = '';
            this.updateSkillsList();
        }
    }

    removeSkill(skill) {
        this.profile.skills = this.profile.skills.filter(s => s !== skill);
        this.updateSkillsList();
    }

    updateSkillsList() {
        document.getElementById('skillsList').innerHTML = this.profile.skills.map(skill => `
            <span class="skill-tag">
                ${skill}
                <i class="fas fa-times" onclick="window.profilePage.removeSkill('${skill}')"></i>
            </span>
        `).join('');
    }

    handleResumeUpload(event) {
        const file = event.target.files[0];
        if (file) {
            this.profile.resume = {
                name: file.name,
                size: file.size,
                type: file.type
            };
            showToast('Resume uploaded successfully', 'success');
        }
    }

    saveProfile() {
        // Collect all form data
        this.profile.name = document.getElementById('profileName').value;
        this.profile.email = document.getElementById('profileEmail').value;
        this.profile.phone = document.getElementById('profilePhone').value;
        this.profile.location = document.getElementById('profileLocation').value;
        this.profile.bio = document.getElementById('profileBio').value;
        this.profile.experience = document.getElementById('profileExperience').value;
        this.profile.portfolio = document.getElementById('profilePortfolio').value;
        this.profile.github = document.getElementById('profileGithub').value;
        this.profile.linkedin = document.getElementById('profileLinkedin').value;
        
        // Collect domains
        this.profile.domains = Array.from(document.querySelectorAll('.domain-checkboxes input:checked'))
            .map(cb => cb.value);
        
        // Collect preferences
        this.profile.preferences = {
            remote: document.getElementById('prefRemote').checked,
            minStipend: parseInt(document.getElementById('prefStipend').value) || 0,
            duration: document.getElementById('prefDuration').value
        };
        
        // Save to localStorage
        localStorage.setItem('userProfile', JSON.stringify(this.profile));
        
        // Update user in app
        window.app.user.name = this.profile.name;
        window.app.user.email = this.profile.email;
        localStorage.setItem('user', JSON.stringify(window.app.user));
        
        showToast('Profile saved successfully!', 'success');
    }

    resetProfile() {
        if (confirm('Reset all profile data?')) {
            localStorage.removeItem('userProfile');
            this.profile = this.loadProfile();
            window.location.reload();
        }
    }
}
