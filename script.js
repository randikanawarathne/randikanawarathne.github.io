document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const navBar = document.getElementById('navbar');
    const themeToggle = document.getElementById('theme-toggle');
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const mobileToggle = document.getElementById('mobile-toggle');
    const navLinksWrap = document.getElementById('nav-links');
    const navLinks = document.querySelectorAll('.nav-links a');
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTop = document.getElementById('back-to-top');
    const toast = document.getElementById('toast');
    const projectSearch = document.getElementById('project-search');
    const filterGroup = document.getElementById('filter-group');
    const projectsGrid = document.getElementById('projects-grid');
    const emptyState = document.getElementById('empty-state');
    const contactForm = document.getElementById('contact-form');
    const copyEmailButton = document.getElementById('copy-email');

    const modal = document.getElementById('case-study-modal');
    const modalBadge = document.getElementById('modal-badge');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalClose = document.getElementById('modal-close');

    let allProjects = [];
    let activeFilter = 'all';
    let searchTerm = '';

    const showToast = message => {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        window.clearTimeout(showToast.timeoutId);
        showToast.timeoutId = window.setTimeout(() => {
            toast.classList.remove('show');
        }, 2600);
    };

    const setTheme = theme => {
        const isDark = theme === 'dark';
        body.classList.toggle('theme-dark', isDark);
        body.classList.toggle('theme-light', !isDark);
        localStorage.setItem('portfolio-theme', theme);

        if (themeMeta) {
            themeMeta.setAttribute('content', isDark ? '#161513' : '#f7f4ee');
        }

        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            const label = themeToggle.querySelector('span');
            if (icon) icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
            if (label) label.textContent = isDark ? 'Light' : 'Dark';
        }
    };

    const initTheme = () => {
        const savedTheme = localStorage.getItem('portfolio-theme');
        setTheme(savedTheme || 'light');
    };

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = body.classList.contains('theme-dark') ? 'light' : 'dark';
            setTheme(nextTheme);
        });
    }

    const closeMobileMenu = () => {
        if (!navLinksWrap || !mobileToggle) return;
        navLinksWrap.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
    };

    if (mobileToggle && navLinksWrap) {
        mobileToggle.addEventListener('click', event => {
            event.stopPropagation();
            const isOpen = navLinksWrap.classList.toggle('open');
            mobileToggle.setAttribute('aria-expanded', String(isOpen));
        });

        document.addEventListener('click', event => {
            if (navLinksWrap.classList.contains('open') && navBar && !navBar.contains(event.target)) {
                closeMobileMenu();
            }
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && navLinksWrap.classList.contains('open')) {
                closeMobileMenu();
                mobileToggle.focus();
            }
        });
    }

    const scrollToSection = targetSelector => {
        const target = document.querySelector(targetSelector);
        if (!target || !navBar) return;
        const navOffset = navBar.offsetHeight + 16;
        const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
        window.scrollTo({ top, behavior: 'smooth' });
    };

    navLinks.forEach(link => {
        link.addEventListener('click', event => {
            const href = link.getAttribute('href');
            if (href && href.startsWith('#')) {
                event.preventDefault();
                scrollToSection(href);
                closeMobileMenu();
            }
        });
    });

    const revealObserver = new IntersectionObserver(
        entries => {
            let visibleIndex = 0;
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = Math.min(visibleIndex * 45, 180);
                    entry.target.style.transitionDelay = `${delay}ms`;
                    entry.target.classList.add('active');
                    revealObserver.unobserve(entry.target);
                    visibleIndex += 1;
                }
            });
        },
        { threshold: 0.1 }
    );

    document.querySelectorAll('.reveal').forEach(element => {
        revealObserver.observe(element);
    });

    // 3-Beat Hero Choreographed Entrance + Halftone Background Reveal
    const heroSection = document.getElementById('home');
    const heroBgLayer = document.querySelector('.hero-bg-layer');

    window.requestAnimationFrame(() => {
        if (heroBgLayer) {
            heroBgLayer.classList.add('active');
        }
        document.querySelectorAll('.hero-beat').forEach(beat => {
            beat.classList.add('active');
        });
    });

    // Subtle Desktop Cursor Micro-Parallax on Hero Halftone Layer
    const canHover = window.matchMedia('(hover: hover)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (heroSection && heroBgLayer && canHover && !reducedMotion) {
        heroSection.addEventListener('mousemove', event => {
            const rect = heroSection.getBoundingClientRect();
            const normX = (event.clientX - rect.left) / rect.width - 0.5;
            const normY = (event.clientY - rect.top) / rect.height - 0.5;
            heroBgLayer.style.setProperty('--hero-px', `${(normX * -8).toFixed(2)}px`);
            heroBgLayer.style.setProperty('--hero-py', `${(normY * -8).toFixed(2)}px`);
        });

        heroSection.addEventListener('mouseleave', () => {
            heroBgLayer.style.setProperty('--hero-px', '0px');
            heroBgLayer.style.setProperty('--hero-py', '0px');
        });
    }

    const updateActiveNav = () => {
        const sections = document.querySelectorAll('main section');
        const offset = (navBar ? navBar.offsetHeight : 64) + 120;
        let currentId = 'home';

        sections.forEach(section => {
            if (window.scrollY >= section.offsetTop - offset) {
                currentId = section.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
        });
    };

    const updateScrollUI = () => {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
        if (scrollProgress) {
            scrollProgress.style.width = `${progress}%`;
        }
        if (backToTop) {
            backToTop.classList.toggle('show', window.scrollY > 400);
        }
        updateActiveNav();
    };

    window.addEventListener('scroll', updateScrollUI, { passive: true });

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const openCaseStudy = projectId => {
        const project = allProjects.find(item => item.id === projectId);
        if (!project || !project.case_study || !modal) return;

        const cs = project.case_study;
        if (modalBadge) modalBadge.textContent = project.category_label || 'Case Study';
        if (modalTitle) modalTitle.textContent = project.title;

        const capabilitiesHtml = (cs.capabilities || [])
            .map(item => `<li>${item}</li>`)
            .join('');

        const resources = [];
        if (project.live_url) {
            resources.push(`<a href="${project.live_url}" target="_blank" rel="noreferrer" class="inline-link">Live Website (${project.live_url})</a>`);
        }
        if (project.github_url) {
            resources.push(`<a href="${project.github_url}" target="_blank" rel="noreferrer" class="inline-link">GitHub Repository</a>`);
        }
        if (!resources.length) {
            resources.push('Client production deployment (private codebase)');
        }

        if (modalBody) {
            modalBody.innerHTML = `
                <div class="case-section"><h4>01. Overview</h4><p>${cs.overview}</p></div>
                <div class="case-section"><h4>02. The problem</h4><p>${cs.problem}</p></div>
                <div class="case-section"><h4>03. My contribution</h4><p>${cs.contribution}</p></div>
                <div class="case-section"><h4>04. System capabilities</h4><ul class="editorial-list">${capabilitiesHtml}</ul></div>
                <div class="case-section"><h4>05. Technical implementation</h4><p>${cs.implementation}</p></div>
                <div class="case-section"><h4>06. Challenges and decisions</h4><p>${cs.challenges}</p></div>
                <div class="case-section"><h4>07. Outcome</h4><p>${cs.outcome}</p></div>
                <div class="case-section"><h4>08. Project resources</h4><p>${resources.join(' · ')}</p></div>
            `;
        }

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        if (modalClose) modalClose.focus();
    };

    const closeCaseStudy = () => {
        if (!modal) return;
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    };

    if (modalClose) {
        modalClose.addEventListener('click', closeCaseStudy);
    }

    if (modal) {
        modal.addEventListener('click', event => {
            if (event.target === modal) closeCaseStudy();
        });
    }

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
            closeCaseStudy();
        }
    });

    document.addEventListener('click', event => {
        const trigger = event.target.closest('[data-case-study]');
        if (!trigger) return;
        openCaseStudy(trigger.dataset.caseStudy);
    });

    const createProjectCard = project => {
        const article = document.createElement('article');
        article.className = 'project-card card reveal';

        const techTags = (project.technologies || [])
            .map(tech => `<span class="tech-tag">${tech}</span>`)
            .join('');

        const links = [];
        if (project.case_study) {
            links.push(`<button type="button" class="project-link" style="background:none;border:0;cursor:pointer;padding:0;" data-case-study="${project.id}">Read case study</button>`);
        }
        if (project.live_url) {
            links.push(`<a href="${project.live_url}" class="project-link" target="_blank" rel="noreferrer">Live site <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i></a>`);
        }
        if (project.github_url) {
            links.push(`<a href="${project.github_url}" class="project-link" target="_blank" rel="noreferrer">GitHub <i class="fab fa-github" aria-hidden="true"></i></a>`);
        }

        const rightLabel = project.category_label || '';

        article.innerHTML = `
            <div class="project-card-header">
                <span class="project-badge">${project.status || 'System'}</span>
                <span class="project-year">${project.date || ''}</span>
            </div>
            <h3>${project.title}</h3>
            <p class="project-description">${project.description}</p>
            <div class="tech-tags">${techTags}</div>
            <div class="project-links">
                <div style="display:flex;gap:16px;flex-wrap:wrap;">${links.join('')}</div>
                <span class="project-link-muted">${rightLabel}</span>
            </div>
        `;
        return article;
    };

    const renderProjects = () => {
        if (!projectsGrid) return;

        const filteredProjects = allProjects.filter(project => {
            const inCategory = activeFilter === 'all' || project.category === activeFilter;
            const searchPool = `${project.title} ${project.description} ${project.category_label || ''} ${(project.technologies || []).join(' ')}`.toLowerCase();
            return inCategory && searchPool.includes(searchTerm);
        });

        projectsGrid.innerHTML = '';
        filteredProjects.forEach(project => {
            const card = createProjectCard(project);
            projectsGrid.appendChild(card);
            revealObserver.observe(card);
        });

        if (emptyState) {
            emptyState.classList.toggle('hidden', filteredProjects.length > 0);
        }
    };

    const initProjects = async () => {
        try {
            const response = await fetch('projects.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            allProjects = data.projects || [];
            renderProjects();

            if (filterGroup) {
                filterGroup.addEventListener('click', event => {
                    const btn = event.target.closest('.filter-btn');
                    if (!btn) return;
                    activeFilter = btn.dataset.filter;
                    filterGroup.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    renderProjects();
                });
            }
        } catch (error) {
            console.error('Error loading projects:', error);
            if (emptyState) {
                emptyState.textContent = 'Projects could not be loaded right now.';
                emptyState.classList.remove('hidden');
            }
        }
    };

    if (projectSearch) {
        projectSearch.addEventListener('input', event => {
            searchTerm = event.target.value.trim().toLowerCase();
            renderProjects();
        });
    }

    if (copyEmailButton) {
        copyEmailButton.addEventListener('click', async () => {
            const email = copyEmailButton.dataset.email || 'randikasl1234@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                showToast('Email copied to clipboard');
            } catch (err) {
                showToast(`Email: ${email}`);
            }
        });
    }

    const validateEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const setFieldError = (field, message) => {
        const wrapper = field.closest('.form-group');
        const errorNode = wrapper ? wrapper.querySelector('.field-error') : null;
        if (errorNode) errorNode.textContent = message;
    };

    const clearFieldErrors = form => {
        form.querySelectorAll('.field-error').forEach(node => {
            node.textContent = '';
        });
    };

    if (contactForm) {
        contactForm.addEventListener('submit', async event => {
            event.preventDefault();
            clearFieldErrors(contactForm);

            const nameField = document.getElementById('name');
            const emailField = document.getElementById('email');
            const messageField = document.getElementById('message');
            const submitBtn = document.getElementById('submit-btn');
            let isValid = true;

            if (!nameField.value.trim() || nameField.value.trim().length < 2) {
                setFieldError(nameField, 'Please enter your name.');
                isValid = false;
            }

            if (!validateEmail(emailField.value.trim())) {
                setFieldError(emailField, 'Please enter a valid email address.');
                isValid = false;
            }

            if (!messageField.value.trim() || messageField.value.trim().length < 10) {
                setFieldError(messageField, 'Please write at least 10 characters.');
                isValid = false;
            }

            if (!isValid) return;

            const originalBtnHtml = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Sending...';

            try {
                const formData = new FormData(contactForm);
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    showToast('Message sent. Thank you for reaching out.');
                    contactForm.reset();
                } else {
                    throw new Error('Form submission failed');
                }
            } catch (error) {
                console.error('Contact submit error:', error);
                showToast('Could not send message. Please email randikasl1234@gmail.com directly.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnHtml;
            }
        });
    }

    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = String(new Date().getFullYear());
    }

    initTheme();
    initProjects();
    updateScrollUI();
});
