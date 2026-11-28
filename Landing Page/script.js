// Enhanced InternMatch AI - Improved User Interface
class InternMatchAI {
    constructor() {
        this.form = document.getElementById('internForm');
        this.resultsSection = document.getElementById('results');
        this.internshipList = document.getElementById('internshipList');
        this.matchCount = document.getElementById('matchCount');
        this.avgMatch = document.getElementById('avgMatch');
        this.statsDashboard = document.getElementById('statsDashboard');
        this.progressBar = document.getElementById('progressBar');
        this.notificationContainer = document.getElementById('notificationContainer');
        
        // Enhanced functionality
        this.savedInternships = JSON.parse(localStorage.getItem('savedInternships') || '[]');
        this.currentMatches = [];
        this.currentView = 'grid';
        this.currentSort = 'match';
        this.activeFilters = new Set();

        this.initializeEventListeners();
        this.initializeAdvancedFeatures();
        this.updateSavedCount();
    }

    initializeEventListeners() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (this.validateForm()) {
                this.findMatches();
            }
        });
        
        // Initialize modern form interactions
        this.initializeModernForm();
    }
    
    initializeModernForm() {
        // Tech chip selection
        document.querySelectorAll('.tech-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                chip.classList.toggle('selected');
                this.updateProgressBar();
            });
        });
        
        // Domain card selection
        document.querySelectorAll('.domain-card').forEach(card => {
            card.addEventListener('click', () => {
                card.classList.toggle('selected');
                this.updateProgressBar();
            });
        });
        
        // Filter chip selection
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                chip.classList.toggle('selected');
                
                // Update corresponding hidden inputs/checkboxes
                const filter = chip.dataset.filter;
                if (filter === 'remoteOnly') {
                    // Create hidden checkbox if it doesn't exist
                    let checkbox = document.getElementById('remoteOnly');
                    if (!checkbox) {
                        checkbox = document.createElement('input');
                        checkbox.type = 'checkbox';
                        checkbox.id = 'remoteOnly';
                        checkbox.style.display = 'none';
                        this.form.appendChild(checkbox);
                    }
                    checkbox.checked = chip.classList.contains('selected');
                } else if (filter === 'paidOnly') {
                    let checkbox = document.getElementById('paidOnly');
                    if (!checkbox) {
                        checkbox = document.createElement('input');
                        checkbox.type = 'checkbox';
                        checkbox.id = 'paidOnly';
                        checkbox.style.display = 'none';
                        this.form.appendChild(checkbox);
                    }
                    checkbox.checked = chip.classList.contains('selected');
                } else if (filter === 'gsocOnly') {
                    let checkbox = document.getElementById('gsocOnly');
                    if (!checkbox) {
                        checkbox = document.createElement('input');
                        checkbox.type = 'checkbox';
                        checkbox.id = 'gsocOnly';
                        checkbox.style.display = 'none';
                        this.form.appendChild(checkbox);
                    }
                    checkbox.checked = chip.classList.contains('selected');
                }
            });
        });
    }

    initializeAdvancedFeatures() {
        // View toggle functionality
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentView = e.target.dataset.view;
                this.updateView();
            });
        });

        // Sort functionality
        document.getElementById('sortBy')?.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.sortAndDisplayResults();
        });

        // Filter toggle
        document.getElementById('filterBtn')?.addEventListener('click', () => {
            const filtersPanel = document.getElementById('advancedFilters');
            filtersPanel.style.display = filtersPanel.style.display === 'none' ? 'block' : 'none';
        });

        // Quick filters
        document.querySelectorAll('.quick-filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.target.dataset.filter;
                if (this.activeFilters.has(filter)) {
                    this.activeFilters.delete(filter);
                    e.target.classList.remove('active');
                } else {
                    this.activeFilters.add(filter);
                    e.target.classList.add('active');
                }
                this.applyFiltersAndDisplay();
            });
        });

        // Stipend range filter
        const stipendRange = document.getElementById('stipendRange');
        const stipendValue = document.getElementById('stipendValue');
        
        stipendRange?.addEventListener('input', (e) => {
            const value = e.target.value;
            stipendValue.textContent = `$${value}+`;
            this.applyFiltersAndDisplay();
        });

        // Export functionality
        document.getElementById('exportBtn')?.addEventListener('click', () => {
            this.exportResults();
        });

        // Progress tracking
        this.trackFormProgress();
    }

    trackFormProgress() {
        const formInputs = this.form.querySelectorAll('input, select');
        
        formInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.updateProgressBar();
            });
        });
    }

    updateProgressBar() {
        const formData = this.getUserPreferences();
        let completedFields = 0;
        let totalFields = 4;
        
        if (formData.techStack.length > 0) completedFields++;
        if (formData.domains.length > 0) completedFields++;
        if (formData.experience) completedFields++;
        if (formData.location) completedFields++;
        
        const progress = (completedFields / totalFields) * 100;
        this.progressBar.style.width = `${progress}%`;
        
        // Update progress text
        const progressText = document.getElementById('progressText');
        if (progressText) {
            progressText.textContent = `${Math.round(progress)}% Complete`;
        }
    }

    validateForm() {
        const userPrefs = this.getUserPreferences();
        let isValid = true;

        // Clear previous errors
        document.querySelectorAll('.form-section').forEach(section => {
            section.classList.remove('error', 'success');
        });

        // Validate tech stack
        if (userPrefs.techStack.length === 0) {
            this.showNotification('Validation Error', 'Please select at least one technology', 'error');
            document.querySelector('.tech-grid').closest('.form-section').classList.add('error');
            isValid = false;
        } else {
            document.querySelector('.tech-grid').closest('.form-section').classList.add('success');
        }

        // Validate experience level
        if (!userPrefs.experience) {
            this.showNotification('Validation Error', 'Please select your experience level', 'error');
            document.querySelector('#experience').closest('.form-section').classList.add('error');
            isValid = false;
        } else {
            document.querySelector('#experience').closest('.form-section').classList.add('success');
        }

        return isValid;
    }

    showNotification(title, message, type = 'info', duration = 5000) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        notification.innerHTML = `
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
            <button class="notification-close">&times;</button>
        `;
        
        this.notificationContainer.appendChild(notification);
        
        const autoRemove = setTimeout(() => {
            this.removeNotification(notification);
        }, duration);
        
        notification.querySelector('.notification-close').addEventListener('click', () => {
            clearTimeout(autoRemove);
            this.removeNotification(notification);
        });
    }

    removeNotification(notification) {
        notification.style.animation = 'slideOutRight 0.3s ease-out forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    getUserPreferences() {
        // Get tech stack from selected chips
        const techStack = Array.from(document.querySelectorAll('.tech-chip.selected'))
            .map(chip => chip.dataset.value);

        // Get domains from selected cards
        const domains = Array.from(document.querySelectorAll('.domain-card.selected'))
            .map(card => card.dataset.value);

        const experience = document.getElementById('experience').value;
        const location = document.getElementById('location').value;
        
        // Get filter states from chips or hidden checkboxes
        const remoteOnly = document.querySelector('.filter-chip[data-filter="remoteOnly"]')?.classList.contains('selected') || 
                          (document.getElementById('remoteOnly')?.checked || false);
        const paidOnly = document.querySelector('.filter-chip[data-filter="paidOnly"]')?.classList.contains('selected') || 
                         (document.getElementById('paidOnly')?.checked || false);
        const gsocOnly = document.querySelector('.filter-chip[data-filter="gsocOnly"]')?.classList.contains('selected') || 
                         (document.getElementById('gsocOnly')?.checked || false);
        
        const keywords = document.getElementById('keywords').value
            .split(',')
            .map(k => k.trim().toLowerCase())
            .filter(k => k.length > 0);

        return { 
            techStack, 
            domains, 
            experience, 
            location, 
            remoteOnly, 
            paidOnly, 
            gsocOnly, 
            keywords 
        };
    }

    async findMatches() {
        const userPrefs = this.getUserPreferences();
        
        // Show loading state
        this.showLoadingState();
        this.resultsSection.style.display = 'block';

        try {
            let allInternships = [];

            if (userPrefs.gsocOnly) {
                allInternships = this.getGSoCOpportunities();
            } else {
                // Fetch from multiple real sources
                const [realJobs, aiSuggestions, gsocOpportunities] = await Promise.all([
                    this.fetchRealInternships(userPrefs),
                    this.fetchAISuggestions(userPrefs),
                    Promise.resolve(this.getGSoCOpportunities())
                ]);
                
                allInternships = [...realJobs, ...aiSuggestions, ...gsocOpportunities];
            }

            // Calculate enhanced match scores
            let matches = allInternships.map(internship => ({
                ...internship,
                matchScore: this.calculateEnhancedMatchScore(internship, userPrefs)
            })).sort((a, b) => b.matchScore - a.matchScore);

            // Show success notification
            this.showNotification('Search Complete', `Found ${matches.length} matching opportunities!`, 'success');
            
            this.displayResults(matches, userPrefs);
        } catch (error) {
            console.error('Error fetching internships:', error);
            this.showNotification('Search Error', 'Failed to fetch internships. Please try again.', 'error');
            this.displayError();
        }
    }

    showLoadingState() {
        this.internshipList.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #718096;">
                <div class="loading-spinner"></div>
                <h3>🔍 Finding your perfect matches...</h3>
                <p>🤖 Using AI to analyze thousands of opportunities...</p>
                <p>📊 Fetching real-time data from multiple sources...</p>
                <div style="margin-top: 1rem; font-size: 0.9rem; opacity: 0.8;">
                    ✨ Enhanced with Gemini AI • 🌐 Real job data • 📈 Smart matching
                </div>
            </div>
        `;
    }

    async fetchRealInternships(userPrefs) {
        try {
            let allRealJobs = [];
            
            // 1. Fetch your 489 web dev internships first
            try {
                console.log('Fetching your web dev internships data...');
                
                // Try API server first
                let webDevJobs = [];
                try {
                    const webDevResponse = await fetch('http://localhost:8000/api/internships/spreadsheet', {
                        method: 'GET',
                        headers: { 'Accept': 'application/json' },
                        timeout: 10000
                    });
                    
                    if (webDevResponse.ok) {
                        const webDevData = await webDevResponse.json();
                        webDevJobs = webDevData.internships || webDevData.jobs || [];
                        console.log(`✅ Loaded ${webDevJobs.length} web dev internships from API server`);
                    }
                } catch (apiError) {
                    console.log('API server not available, trying JSON file...');
                    
                    // Fallback to JSON file
                    try {
                        const jsonResponse = await fetch('./web_dev_internships.json');
                        if (jsonResponse.ok) {
                            const jsonData = await jsonResponse.json();
                            webDevJobs = jsonData.jobs || [];
                            console.log(`✅ Loaded ${webDevJobs.length} web dev internships from JSON file`);
                        }
                    } catch (jsonError) {
                        console.warn('Failed to load from JSON file:', jsonError);
                    }
                }
                
                if (webDevJobs.length > 0) {
                    allRealJobs.push(...webDevJobs.map(job => this.normalizeJobData(job)));
                }
                
            } catch (error) {
                console.warn('Failed to fetch web dev internships:', error);
            }
            
            // 2. Fetch from enhanced API (Adzuna, Remotive, etc.)
            try {
                const techParam = userPrefs.techStack.join(',');
                const domainsParam = userPrefs.domains.join(',');
                
                const apiUrl = `http://localhost:8000/api/match`;
                
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Accept': 'application/json' 
                    },
                    body: JSON.stringify({
                        tech_stack: userPrefs.techStack,
                        domains: userPrefs.domains,
                        experience: userPrefs.experience,
                        remote_only: userPrefs.remoteOnly,
                        paid_only: userPrefs.paidOnly,
                        gsoc_only: userPrefs.gsocOnly,
                        keywords: userPrefs.keywords
                    })
                });

                if (response.ok) {
                    const data = await response.json();
                    const apiJobs = data.matches || [];
                    console.log(`✅ Loaded ${apiJobs.length} jobs from APIs`);
                    allRealJobs.push(...apiJobs.map(job => this.normalizeJobData(job)));
                }
            } catch (error) {
                console.warn('Failed to fetch API internships:', error);
            }
            
            // 3. If we have real data, return it; otherwise use fallback
            if (allRealJobs.length > 0) {
                console.log(`🎉 Total real internships loaded: ${allRealJobs.length}`);
                return allRealJobs;
            } else {
                console.warn('No real data available, using fallback');
                return this.getFallbackRemoteJobs();
            }
            
        } catch (error) {
            console.warn('Failed to fetch real internships:', error);
            return this.getFallbackRemoteJobs();
        }
    }

    async fetchAISuggestions(userPrefs) {
        try {
            // Build query parameters for Gemini AI
            const params = new URLSearchParams({
                tech_stack: userPrefs.techStack.join(','),
                domains: userPrefs.domains.join(','),
                experience: userPrefs.experience,
                remote_only: userPrefs.remoteOnly,
                paid_only: userPrefs.paidOnly,
                keywords: userPrefs.keywords.join(',')
            });

            const apiUrl = `http://localhost:8000/api/gemini/suggestions`;
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    tech_stack: userPrefs.techStack,
                    domains: userPrefs.domains,
                    experience: userPrefs.experience,
                    remote_only: userPrefs.remoteOnly,
                    paid_only: userPrefs.paidOnly,
                    gsoc_only: userPrefs.gsocOnly,
                    keywords: userPrefs.keywords
                })
            });

            if (response.ok) {
                const data = await response.json();
                const aiSuggestions = data.suggestions || [];
                
                // Convert AI suggestions to our format
                return aiSuggestions.map(job => this.normalizeJobData(job));
            } else {
                console.warn('AI suggestions not available');
                return [];
            }
        } catch (error) {
            console.warn('Failed to fetch AI suggestions:', error);
            return [];
        }
    }

    normalizeJobData(job) {
        // Normalize different API formats to our internal format
        return {
            id: job.id || `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            company: job.company || job.company_name || 'Unknown Company',
            position: job.position || job.title || 'Internship Position',
            location: job.location || 'Not specified',
            type: job.type || (job.location === 'Remote' ? 'Remote' : 'On-site'),
            duration: job.duration || '3-6 months',
            stipend: job.stipend || job.salary || 'Competitive',
            requiredTech: job.requiredTech || job.required_tech || job.technologies || ['General'],
            domains: job.domains || [job.category] || ['General'],
            experienceLevel: job.experienceLevel || job.experience_level || 'Beginner',
            description: job.description || 'No description available',
            url: job.url || job.redirect_url || '#',
            source: job.source || 'API',
            ai_generated: job.ai_generated || false,
            learning_outcomes: job.learning_outcomes || [],
            application_tips: job.application_tips || '',
            match_reasoning: job.match_reasoning || ''
        };
    }

    getFallbackRemoteJobs() {
        return [
            {
                id: 'remote_1',
                company: 'TechStart Remote',
                position: 'Frontend Development Intern',
                location: 'Remote',
                type: 'Remote',
                duration: '3-6 months',
                stipend: '$1500/month',
                requiredTech: ['JavaScript', 'React', 'TypeScript'],
                domains: ['Web Development'],
                experienceLevel: 'Beginner',
                description: 'Join our remote team to build modern web applications using React and TypeScript. Perfect for students looking to gain real-world experience in a fast-paced startup environment.',
                url: 'https://example.com/apply',
                source: 'Remotive'
            },
            {
                id: 'remote_2',
                company: 'DataFlow Remote',
                position: 'Data Science Intern',
                location: 'Remote',
                type: 'Remote',
                duration: '4 months',
                stipend: '$2000/month',
                requiredTech: ['Python', 'SQL', 'Pandas'],
                domains: ['Data Science', 'Machine Learning'],
                experienceLevel: 'Intermediate',
                description: 'Work with our data team to analyze large datasets and build predictive models. Great opportunity to learn industry-standard tools and work on real business problems.',
                url: 'https://example.com/apply',
                source: 'Remotive'
            },
            {
                id: 'remote_3',
                company: 'CloudTech Solutions',
                position: 'DevOps Engineering Intern',
                location: 'Remote',
                type: 'Remote',
                duration: '6 months',
                stipend: '$1800/month',
                requiredTech: ['Python', 'Docker', 'Kubernetes', 'AWS'],
                domains: ['DevOps', 'Cloud Computing'],
                experienceLevel: 'Intermediate',
                description: 'Learn cloud infrastructure and deployment automation. Work with modern DevOps tools and practices while supporting our production systems.',
                url: 'https://example.com/apply',
                source: 'Remotive'
            },
            {
                id: 'remote_4',
                company: 'AI Innovations',
                position: 'Machine Learning Intern',
                location: 'Remote',
                type: 'Remote',
                duration: '5 months',
                stipend: '$2200/month',
                requiredTech: ['Python', 'TensorFlow', 'PyTorch'],
                domains: ['Machine Learning', 'AI/ML'],
                experienceLevel: 'Advanced',
                description: 'Work on cutting-edge AI projects including computer vision and natural language processing. Collaborate with PhD researchers and industry experts.',
                url: 'https://example.com/apply',
                source: 'Remotive'
            },
            {
                id: 'remote_5',
                company: 'CyberSecure Inc',
                position: 'Cybersecurity Intern',
                location: 'Remote',
                type: 'Remote',
                duration: '4 months',
                stipend: '$1900/month',
                requiredTech: ['Python', 'Linux', 'Networking'],
                domains: ['Cybersecurity'],
                experienceLevel: 'Intermediate',
                description: 'Learn about penetration testing, vulnerability assessment, and security monitoring. Gain hands-on experience with industry-standard security tools.',
                url: 'https://example.com/apply',
                source: 'Remotive'
            }
        ];
    }

    getGSoCOpportunities() {
        const organizations = [
            {
                name: "Apache Software Foundation",
                description: "Open source software projects for web servers, big data, and cloud computing",
                technologies: ["Java", "Python", "C++", "JavaScript"],
                domains: ["Web Development", "Data Science", "Cloud Computing"],
                url: "https://summerofcode.withgoogle.com/programs/2024/organizations/apache-software-foundation"
            },
            {
                name: "Mozilla",
                description: "Internet health and privacy-focused projects including Firefox and Thunderbird",
                technologies: ["JavaScript", "Rust", "Python", "C++"],
                domains: ["Web Development", "Cybersecurity", "AI/ML"],
                url: "https://summerofcode.withgoogle.com/programs/2024/organizations/mozilla"
            },
            {
                name: "TensorFlow",
                description: "Machine learning and AI framework development and ecosystem",
                technologies: ["Python", "C++", "JavaScript"],
                domains: ["Machine Learning", "AI/ML", "Data Science"],
                url: "https://summerofcode.withgoogle.com/programs/2024/organizations/tensorflow"
            },
            {
                name: "Django Software Foundation",
                description: "Web framework development and ecosystem for Python",
                technologies: ["Python", "JavaScript", "SQL"],
                domains: ["Web Development"],
                url: "https://summerofcode.withgoogle.com/programs/2024/organizations/django-software-foundation"
            },
            {
                name: "React",
                description: "Frontend library and ecosystem development for modern web applications",
                technologies: ["JavaScript", "TypeScript", "React"],
                domains: ["Web Development", "Mobile Development"],
                url: "https://summerofcode.withgoogle.com/programs/2024/organizations/react"
            }
        ];

        return organizations.map((org, index) => ({
            id: `gsoc_${index}`,
            company: org.name,
            position: 'Google Summer of Code Contributor',
            location: 'Remote',
            type: 'Remote',
            duration: '12 weeks (Summer)',
            stipend: '$1500-$6600 (based on location)',
            requiredTech: org.technologies,
            domains: org.domains,
            experienceLevel: 'Intermediate',
            description: org.description,
            url: org.url,
            source: 'GSoC'
        }));
    }

    calculateEnhancedMatchScore(internship, userPrefs) {
        let score = 0;
        let maxScore = 0;

        // Tech stack matching (35% weight) - Enhanced with fuzzy matching
        const techWeight = 35;
        if (userPrefs.techStack.length > 0) {
            let techScore = 0;
            const userTech = userPrefs.techStack.map(t => t.toLowerCase());
            const internTech = internship.requiredTech.map(t => t.toLowerCase());
            
            // Exact matches get full points
            const exactMatches = internTech.filter(tech => userTech.includes(tech)).length;
            
            // Fuzzy matches for related technologies
            const techSynonyms = {
                'javascript': ['js', 'node.js', 'nodejs', 'react', 'vue', 'angular'],
                'python': ['django', 'flask', 'pandas', 'numpy', 'tensorflow', 'pytorch'],
                'java': ['spring', 'hibernate', 'maven', 'gradle'],
                'react': ['javascript', 'jsx', 'redux', 'next.js'],
                'node.js': ['javascript', 'express', 'npm'],
                'sql': ['mysql', 'postgresql', 'sqlite', 'database'],
                'aws': ['cloud', 'ec2', 's3', 'lambda'],
                'docker': ['kubernetes', 'containerization', 'devops']
            };
            
            let fuzzyMatches = 0;
            userTech.forEach(userT => {
                internTech.forEach(internT => {
                    if (techSynonyms[userT]?.includes(internT) || techSynonyms[internT]?.includes(userT)) {
                        fuzzyMatches += 0.5; // Half points for related tech
                    }
                });
            });
            
            const totalMatches = exactMatches + fuzzyMatches;
            techScore = (totalMatches / Math.max(internTech.length, userTech.length)) * techWeight;
            score += Math.min(techScore, techWeight); // Cap at max weight
        }
        maxScore += techWeight;

        // Domain matching (25% weight) - Enhanced with related domains
        const domainWeight = 25;
        if (userPrefs.domains.length > 0) {
            let domainScore = 0;
            const userDomains = userPrefs.domains.map(d => d.toLowerCase());
            const internDomains = internship.domains.map(d => d.toLowerCase());
            
            // Exact matches
            const exactDomainMatches = internDomains.filter(domain => 
                userDomains.includes(domain)
            ).length;
            
            // Related domain matching
            const domainRelations = {
                'web development': ['frontend', 'backend', 'full-stack', 'javascript', 'react'],
                'data science': ['machine learning', 'ai/ml', 'analytics', 'python'],
                'mobile development': ['ios', 'android', 'react native', 'flutter'],
                'devops': ['cloud computing', 'aws', 'docker', 'kubernetes'],
                'cybersecurity': ['security', 'penetration testing', 'network security']
            };
            
            let relatedMatches = 0;
            userDomains.forEach(userD => {
                internDomains.forEach(internD => {
                    if (domainRelations[userD]?.some(rel => internD.includes(rel)) ||
                        domainRelations[internD]?.some(rel => userD.includes(rel))) {
                        relatedMatches += 0.7; // 70% points for related domains
                    }
                });
            });
            
            const totalDomainMatches = exactDomainMatches + relatedMatches;
            domainScore = (totalDomainMatches / Math.max(internDomains.length, userDomains.length)) * domainWeight;
            score += Math.min(domainScore, domainWeight);
        }
        maxScore += domainWeight;

        // Experience level matching (20% weight) - More nuanced
        const expWeight = 20;
        if (userPrefs.experience && internship.experienceLevel) {
            const levels = ['Beginner', 'Intermediate', 'Advanced'];
            const userLevel = levels.indexOf(userPrefs.experience);
            const internLevel = levels.indexOf(internship.experienceLevel);
            
            if (userLevel === internLevel) {
                score += expWeight; // Perfect match
            } else if (Math.abs(userLevel - internLevel) === 1) {
                score += expWeight * 0.7; // Adjacent level
            } else if (userLevel > internLevel) {
                score += expWeight * 0.5; // User is overqualified
            } else {
                score += expWeight * 0.3; // User might be underqualified
            }
        }
        maxScore += expWeight;

        // Location preference matching (10% weight)
        const locationWeight = 10;
        if (userPrefs.remoteOnly && internship.location === 'Remote') {
            score += locationWeight;
        } else if (!userPrefs.remoteOnly) {
            if (internship.location === 'Remote' || 
                internship.location === userPrefs.location ||
                internship.location.includes(userPrefs.location)) {
                score += locationWeight;
            } else {
                score += locationWeight * 0.3; // Partial points for different location
            }
        }
        maxScore += locationWeight;

        // Keyword matching bonus (5% weight)
        const keywordWeight = 5;
        if (userPrefs.keywords.length > 0) {
            const description = (internship.description || '').toLowerCase();
            const company = (internship.company || '').toLowerCase();
            const position = (internship.position || '').toLowerCase();
            
            let keywordMatches = 0;
            userPrefs.keywords.forEach(keyword => {
                if (description.includes(keyword) || 
                    company.includes(keyword) || 
                    position.includes(keyword)) {
                    keywordMatches++;
                }
            });
            
            if (keywordMatches > 0) {
                score += (keywordMatches / userPrefs.keywords.length) * keywordWeight;
            }
        }
        maxScore += keywordWeight;

        // AI-generated bonus (5% weight) - Boost AI suggestions slightly
        const aiWeight = 5;
        if (internship.ai_generated) {
            score += aiWeight * 0.8; // 80% of AI weight as bonus
        }
        maxScore += aiWeight;

        // Calculate final percentage
        const finalScore = Math.round((score / maxScore) * 100);
        
        // Ensure minimum score for any match
        return Math.max(finalScore, 15);
    }

    updateView() {
        const internshipList = document.getElementById('internshipList');
        if (this.currentView === 'list') {
            internshipList.className = 'internship-list';
        } else {
            internshipList.className = 'internship-grid';
        }
    }

    sortAndDisplayResults() {
        if (!this.currentMatches.length) return;
        
        const sortedMatches = [...this.currentMatches].sort((a, b) => {
            switch (this.currentSort) {
                case 'match':
                    return b.matchScore - a.matchScore;
                case 'company':
                    return a.company.localeCompare(b.company);
                case 'stipend':
                    return this.compareStipends(b.stipend, a.stipend);
                case 'experience':
                    const levels = ['Beginner', 'Intermediate', 'Advanced'];
                    return levels.indexOf(a.experienceLevel) - levels.indexOf(b.experienceLevel);
                default:
                    return 0;
            }
        });
        
        this.displayInternshipCards(sortedMatches);
    }

    compareStipends(a, b) {
        const extractNumber = (str) => {
            const match = str.match(/\$?(\d+)/);
            return match ? parseInt(match[1]) : 0;
        };
        
        return extractNumber(a) - extractNumber(b);
    }

    applyFiltersAndDisplay() {
        if (!this.currentMatches.length) return;
        
        let filteredMatches = [...this.currentMatches];
        
        if (this.activeFilters.has('remote')) {
            filteredMatches = filteredMatches.filter(m => m.location === 'Remote');
        }
        
        if (this.activeFilters.has('paid')) {
            filteredMatches = filteredMatches.filter(m => 
                !m.stipend.toLowerCase().includes('unpaid') && 
                m.stipend.toLowerCase() !== 'competitive'
            );
        }
        
        if (this.activeFilters.has('gsoc')) {
            filteredMatches = filteredMatches.filter(m => m.source === 'GSoC');
        }
        
        if (this.activeFilters.has('high-match')) {
            filteredMatches = filteredMatches.filter(m => m.matchScore >= 80);
        }
        
        this.displayInternshipCards(filteredMatches);
        this.updateMatchCount(filteredMatches.length);
    }

    updateMatchCount(count) {
        document.getElementById('matchCount').textContent = count;
    }

    updateSavedCount() {
        document.getElementById('savedCount').textContent = this.savedInternships.length;
    }

    saveInternship(internship) {
        if (!this.savedInternships.find(saved => saved.id === internship.id)) {
            this.savedInternships.push(internship);
            localStorage.setItem('savedInternships', JSON.stringify(this.savedInternships));
            this.updateSavedCount();
            this.showNotification('Saved', `${internship.position} at ${internship.company} saved!`, 'success', 3000);
            return true;
        }
        return false;
    }

    unsaveInternship(internshipId) {
        this.savedInternships = this.savedInternships.filter(saved => saved.id !== internshipId);
        localStorage.setItem('savedInternships', JSON.stringify(this.savedInternships));
        this.updateSavedCount();
        this.showNotification('Removed', 'Internship removed from saved list', 'info', 3000);
    }

    isInternshipSaved(internshipId) {
        return this.savedInternships.some(saved => saved.id === internshipId);
    }

    exportResults() {
        if (!this.currentMatches.length) {
            this.showNotification('Export Error', 'No results to export. Please search first.', 'error');
            return;
        }
        
        const csvContent = this.generateCSV(this.currentMatches);
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `internship-matches-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        
        this.showNotification('Export Complete', 'Results exported successfully!', 'success');
    }

    generateCSV(matches) {
        const headers = ['Company', 'Position', 'Location', 'Duration', 'Stipend', 'Match Score', 'Technologies', 'Domains', 'Experience Level', 'Source'];
        
        const rows = matches.map(match => [
            match.company,
            match.position,
            match.location,
            match.duration,
            match.stipend,
            `${match.matchScore}%`,
            match.requiredTech.join('; '),
            match.domains.join('; '),
            match.experienceLevel,
            match.source
        ]);
        
        return [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');
    }

    updateStatsDashboard(matches) {
        if (!matches.length) return;
        
        const totalJobs = matches.length;
        const avgMatch = Math.round(matches.reduce((sum, m) => sum + m.matchScore, 0) / totalJobs);
        const topMatch = Math.max(...matches.map(m => m.matchScore));
        const remoteCount = matches.filter(m => m.location === 'Remote').length;
        
        document.getElementById('totalJobs').textContent = totalJobs;
        document.getElementById('avgMatch').textContent = `${avgMatch}%`;
        document.getElementById('topMatch').textContent = `${topMatch}%`;
        document.getElementById('remoteCount').textContent = remoteCount;
        
        this.statsDashboard.style.display = 'block';
    }

    displayResults(matches, userPrefs) {
        this.currentMatches = matches;
        
        this.updateStatsDashboard(matches);
        
        const avgScore = matches.length > 0 ? 
            Math.round(matches.reduce((sum, m) => sum + m.matchScore, 0) / matches.length) : 0;
        
        this.matchCount.textContent = matches.length;
        this.avgMatch.textContent = `${avgScore}%`;
        
        this.displayInternshipCards(matches);
    }

    displayInternshipCards(matches) {
        if (matches.length === 0) {
            this.internshipList.innerHTML = `
                <div class="no-results">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
                    <h3>No matches found</h3>
                    <p>Try adjusting your filters or preferences to find more opportunities.</p>
                </div>
            `;
            return;
        }

        const cardsHTML = matches.map(internship => this.createInternshipCard(internship)).join('');
        this.internshipList.innerHTML = cardsHTML;
        
        this.attachCardEventListeners();
    }

    createInternshipCard(internship) {
        const isSaved = this.isInternshipSaved(internship.id);
        const saveButtonText = isSaved ? '❤️ Saved' : '🤍 Save';
        const saveButtonClass = isSaved ? 'save-btn saved' : 'save-btn';
        
        // Handle different data formats
        const company = internship.company || internship.company_name || 'Unknown Company';
        const position = internship.position || internship.title || 'Internship Position';
        const location = internship.location || 'Not specified';
        const duration = internship.duration || '3-6 months';
        const stipend = internship.stipend || internship.salary || 'Competitive';
        const experienceLevel = internship.experienceLevel || internship.experience_level || 'Beginner';
        const source = internship.source || 'API';
        const requiredTech = internship.requiredTech || internship.required_tech || ['General'];
        const description = internship.description || 'No description available';
        const url = internship.url || internship.redirect_url || '#';
        
        // Add AI enhancement badge if available
        const aiEnhancementBadge = internship.ai_generated ? 
            '<div class="ai-badge">🤖 AI Enhanced</div>' : '';
        
        // Add learning outcomes if available
        const learningOutcomes = internship.learning_outcomes && internship.learning_outcomes.length > 0 ? `
            <div class="learning-outcomes">
                <strong>🎯 You'll Learn:</strong>
                <ul>
                    ${internship.learning_outcomes.map(outcome => `<li>${outcome}</li>`).join('')}
                </ul>
            </div>
        ` : '';
        
        // Add application tips if available
        const applicationTips = internship.application_tips ? `
            <div class="application-tips">
                <strong>💡 Application Tip:</strong> ${internship.application_tips}
            </div>
        ` : '';
        
        return `
            <div class="internship-card" data-id="${internship.id}">
                <div class="card-header">
                    <div class="match-percentage">${internship.matchScore}% Match</div>
                    ${aiEnhancementBadge}
                    <button class="${saveButtonClass}" data-id="${internship.id}">
                        ${saveButtonText}
                    </button>
                </div>
                
                <div class="company-name">${company}</div>
                <div class="position-title">${position}</div>
                
                <div class="internship-details">
                    <div class="detail-item">
                        <strong>📍 Location:</strong> ${location}
                    </div>
                    <div class="detail-item">
                        <strong>⏰ Duration:</strong> ${duration}
                    </div>
                    <div class="detail-item">
                        <strong>💰 Stipend:</strong> ${stipend}
                    </div>
                    <div class="detail-item">
                        <strong>📊 Level:</strong> ${experienceLevel}
                    </div>
                    <div class="detail-item">
                        <strong>🏢 Source:</strong> ${source}
                    </div>
                </div>
                
                <div class="tech-tags">
                    ${Array.isArray(requiredTech) ? requiredTech.map(tech => `<span class="tech-tag">${tech}</span>`).join('') : `<span class="tech-tag">${requiredTech}</span>`}
                </div>
                
                <div class="description">
                    ${description}
                </div>
                
                ${learningOutcomes}
                ${applicationTips}
                
                <div class="card-actions">
                    <button class="apply-btn" onclick="window.open('${url}', '_blank')" ${url === '#' ? 'disabled' : ''}>
                        ${url === '#' ? 'AI Generated' : 'Apply Now'}
                    </button>
                    <button class="share-btn" data-id="${internship.id}">
                        📤 Share
                    </button>
                </div>
            </div>
        `;
    }

    attachCardEventListeners() {
        document.querySelectorAll('.save-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const internshipId = e.target.dataset.id;
                const internship = this.currentMatches.find(m => m.id === internshipId);
                
                if (this.isInternshipSaved(internshipId)) {
                    this.unsaveInternship(internshipId);
                    e.target.innerHTML = '🤍 Save';
                    e.target.classList.remove('saved');
                } else {
                    if (this.saveInternship(internship)) {
                        e.target.innerHTML = '❤️ Saved';
                        e.target.classList.add('saved');
                    }
                }
            });
        });
        
        document.querySelectorAll('.share-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const internshipId = e.target.dataset.id;
                const internship = this.currentMatches.find(m => m.id === internshipId);
                this.shareInternship(internship);
            });
        });
    }

    shareInternship(internship) {
        const shareText = `Check out this internship opportunity: ${internship.position} at ${internship.company}`;
        
        if (navigator.share) {
            navigator.share({
                title: `${internship.position} - ${internship.company}`,
                text: shareText,
                url: internship.url
            });
        } else {
            navigator.clipboard.writeText(`${shareText}\n${internship.url}`).then(() => {
                this.showNotification('Shared', 'Internship details copied to clipboard!', 'success');
            });
        }
    }

    displayError() {
        this.internshipList.innerHTML = `
            <div class="error-message">
                <div style="font-size: 3rem; margin-bottom: 1rem;">⚠️</div>
                <h3>Oops! Something went wrong</h3>
                <p>We couldn't fetch the latest internship data. Please try again later.</p>
                <button onclick="location.reload()" class="retry-btn">Try Again</button>
            </div>
        `;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new InternMatchAI();
});