document.addEventListener('DOMContentLoaded', () => {
    // --- STATE MANAGEMENT ---
    const state = {
        theme: localStorage.getItem('theme') || 'dark',
        waveType: 'sine',
        frequency: 25,
        amplitude: 40,
        visualizerSpeed: 0.15,
        phase: 0,
        isMenuOpen: false
    };

    // --- DOM ELEMENTS ---
    const themeToggleBtn = document.querySelector('.theme-toggle');
    const menuToggleBtn = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    const header = document.querySelector('header');
    
    // Oscilloscope Elements
    const oscilloscopeCanvas = document.getElementById('oscilloscope');
    const freqSlider = document.getElementById('freq-slider');
    const ampSlider = document.getElementById('amp-slider');
    const freqValueText = document.getElementById('freq-value');
    const ampValueText = document.getElementById('amp-value');
    const waveButtons = document.querySelectorAll('.wave-btn');
    const timebaseText = document.getElementById('timebase-indicator');
    
    // Project Filter Elements
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');
    
    // Contact Form Elements
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    // --- INITIALIZATION ---
    initTheme();
    setupEventListeners();
    initParticleBackground();
    initOscilloscope();
    initScrollAnimations();

    // --- THEME MANAGEMENT ---
    function initTheme() {
        document.documentElement.setAttribute('data-theme', state.theme);
        updateThemeIcon();
    }

    function toggleTheme() {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', state.theme);
        localStorage.setItem('theme', state.theme);
        updateThemeIcon();
    }

    function updateThemeIcon() {
        // Redundant check, CSS handles show/hide based on data-theme attribute
    }

    // --- EVENTS ---
    function setupEventListeners() {
        // Theme Toggle
        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', toggleTheme);
        }

        // Mobile Nav
        if (menuToggleBtn) {
            menuToggleBtn.addEventListener('click', () => {
                state.isMenuOpen = !state.isMenuOpen;
                menuToggleBtn.classList.toggle('active', state.isMenuOpen);
                navLinks.classList.toggle('active', state.isMenuOpen);
            });
        }

        // Close Mobile Menu on Link Click
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                state.isMenuOpen = false;
                menuToggleBtn.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });

        // Header scroll effect & active page highlights
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
            highlightActiveNav();
        });

        // Oscilloscope Controls
        if (freqSlider) {
            freqSlider.addEventListener('input', (e) => {
                state.frequency = parseInt(e.target.value);
                freqValueText.textContent = state.frequency + ' Hz';
                // Adjust dynamic label indicators on visualizer screen
                timebaseText.textContent = `TB: ${(1000 / state.frequency).toFixed(1)}ms`;
            });
        }

        if (ampSlider) {
            ampSlider.addEventListener('input', (e) => {
                state.amplitude = parseInt(e.target.value);
                ampValueText.textContent = state.amplitude + ' V';
            });
        }

        waveButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                waveButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                state.waveType = btn.getAttribute('data-wave');
            });
        });

        // Portfolio Filtering
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const category = btn.getAttribute('data-filter');
                filterProjects(category);
            });
        });

        // Contact Form
        if (contactForm) {
            contactForm.addEventListener('submit', handleFormSubmit);
        }
    }

    // Highlighting Active Navbar Link based on Scroll
    function highlightActiveNav() {
        const sections = document.querySelectorAll('section');
        const scrollPosition = window.scrollY + 100;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-links a').forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }

    // --- CANVAS CONSTELLATION BACKGROUND ---
    function initParticleBackground() {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        let particles = [];
        let mouse = { x: null, y: null, radius: 150 };

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.x;
            mouse.y = e.y;
        });

        window.addEventListener('mouseout', () => {
            mouse.x = null;
            mouse.y = null;
        });

        class Particle {
            constructor(x, y, directionX, directionY, size, color) {
                this.x = x;
                this.y = y;
                this.directionX = directionX;
                this.directionY = directionY;
                this.size = size;
                this.color = color;
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
                // Dynamically get glow colors based on theme
                const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
                ctx.fillStyle = primaryColor || '#00f2fe';
                ctx.fill();
            }

            update() {
                if (this.x > canvas.width || this.x < 0) {
                    this.directionX = -this.directionX;
                }
                if (this.y > canvas.height || this.y < 0) {
                    this.directionY = -this.directionY;
                }

                // Mouse interaction (repel effect)
                if (mouse.x !== null && mouse.y !== null) {
                    let dx = mouse.x - this.x;
                    let dy = mouse.y - this.y;
                    let distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < mouse.radius) {
                        const forceDirectionX = dx / distance;
                        const forceDirectionY = dy / distance;
                        const force = (mouse.radius - distance) / mouse.radius;
                        const directionX = forceDirectionX * force * 2;
                        const directionY = forceDirectionY * force * 2;
                        
                        this.x -= directionX;
                        this.y -= directionY;
                    }
                }

                this.x += this.directionX;
                this.y += this.directionY;
                this.draw();
            }
        }

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        }

        function initParticles() {
            particles = [];
            let numberOfParticles = (canvas.width * canvas.height) / 13000;
            if (canvas.width < 768) {
                numberOfParticles = numberOfParticles / 2; // Reduce load on mobile
            }
            
            for (let i = 0; i < numberOfParticles; i++) {
                let size = (Math.random() * 2) + 1;
                let x = (Math.random() * ((canvas.width - size * 2) - (size * 2)) + size * 2);
                let y = (Math.random() * ((canvas.height - size * 2) - (size * 2)) + size * 2);
                let directionX = (Math.random() * 0.4) - 0.2;
                let directionY = (Math.random() * 0.4) - 0.2;
                
                particles.push(new Particle(x, y, directionX, directionY, size, '#00f2fe'));
            }
        }

        function connectParticles() {
            const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-rgb').trim();
            const strokeColor = primaryColor ? `rgba(${primaryColor}, ` : `rgba(0, 242, 254, `;
            
            for (let a = 0; a < particles.length; a++) {
                for (let b = a; b < particles.length; b++) {
                    let dx = particles[a].x - particles[b].x;
                    let dy = particles[a].y - particles[b].y;
                    let distance = Math.sqrt(dx * dx + dy * dy);

                    if (distance < 110) {
                        let alpha = (1 - (distance / 110)) * 0.15;
                        ctx.strokeStyle = strokeColor + alpha + ')';
                        ctx.lineWidth = 1;
                        ctx.beginPath();
                        ctx.moveTo(particles[a].x, particles[a].y);
                        ctx.lineTo(particles[b].x, particles[b].y);
                        ctx.stroke();
                    }
                }
            }
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particles.length; i++) {
                particles[i].update();
            }
            connectParticles();
            requestAnimationFrame(animate);
        }

        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        animate();
    }

    // --- INTERACTIVE SIGNAL VISUALIZER (OSCILLOSCOPE) ---
    function initOscilloscope() {
        if (!oscilloscopeCanvas) return;
        const ctx = oscilloscopeCanvas.getContext('2d');
        
        function resizeOscilloscope() {
            // Set canvas size based on parent dimension for quality resolution
            const rect = oscilloscopeCanvas.parentNode.getBoundingClientRect();
            oscilloscopeCanvas.width = rect.width;
            oscilloscopeCanvas.height = rect.height;
        }

        window.addEventListener('resize', resizeOscilloscope);
        resizeOscilloscope();

        function drawWaveform() {
            ctx.clearRect(0, 0, oscilloscopeCanvas.width, oscilloscopeCanvas.height);
            
            const w = oscilloscopeCanvas.width;
            const h = oscilloscopeCanvas.height;
            const midY = h / 2;
            
            // Draw grid lines
            ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
            ctx.lineWidth = 1;
            
            // Vertical divisions
            const xDivs = 10;
            for (let i = 1; i < xDivs; i++) {
                const x = (w / xDivs) * i;
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
                ctx.stroke();
            }
            
            // Horizontal divisions
            const yDivs = 8;
            for (let i = 1; i < yDivs; i++) {
                const y = (h / yDivs) * i;
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();
            }

            // Draw center axes (thicker lines)
            ctx.strokeStyle = 'rgba(71, 85, 105, 0.6)';
            ctx.lineWidth = 1.5;
            
            ctx.beginPath();
            ctx.moveTo(0, midY);
            ctx.lineTo(w, midY);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(w / 2, 0);
            ctx.lineTo(w / 2, h);
            ctx.stroke();

            // Render active signal
            ctx.beginPath();
            // Match color system variable
            const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim();
            const glowColor = getComputedStyle(document.documentElement).getPropertyValue('--glow-color').trim();
            ctx.strokeStyle = primaryColor || '#00f2fe';
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            // Neon Glow effect on waveform path
            ctx.shadowBlur = 8;
            ctx.shadowColor = primaryColor || '#00f2fe';

            for (let x = 0; x < w; x++) {
                // Scaling frequency to width
                const t = x / w;
                const radians = (t * Math.PI * 2 * (state.frequency / 5)) + state.phase;
                let y = 0;

                switch (state.waveType) {
                    case 'sine':
                        y = Math.sin(radians) * state.amplitude;
                        break;
                    case 'square':
                        y = Math.sign(Math.sin(radians)) * state.amplitude;
                        break;
                    case 'triangle':
                        y = (Math.abs((radians % (Math.PI * 2)) - Math.PI) / Math.PI * 2 - 1) * state.amplitude;
                        break;
                    case 'noise':
                        // Modulated telecom signal simulation (AM wave combined with carrier wave and voice)
                        const carrier = Math.sin(radians * 8);
                        const information = Math.sin(radians) * 0.7 + 0.3;
                        const channelNoise = (Math.random() - 0.5) * 0.08;
                        y = (carrier * information + channelNoise) * state.amplitude;
                        break;
                }

                if (x === 0) {
                    ctx.moveTo(x, midY - y);
                } else {
                    ctx.lineTo(x, midY - y);
                }
            }

            ctx.stroke();
            // Reset shadows for background grid
            ctx.shadowBlur = 0;

            // Increment phase to animate wave scrolling
            state.phase += state.visualizerSpeed;
            requestAnimationFrame(drawWaveform);
        }

        drawWaveform();
    }

    // --- SCROLL ANIMATIONS (Intersection Observer for Skill Bars) ---
    function initScrollAnimations() {
        const skillProgressBarList = document.querySelectorAll('.skill-progress');
        
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const progress = entry.target;
                    const percent = progress.getAttribute('data-percent');
                    progress.style.width = percent + '%';
                    observer.unobserve(progress);
                }
            });
        }, observerOptions);

        skillProgressBarList.forEach(bar => {
            observer.observe(bar);
        });
        
        // Also observe section headings and cards for sleek slide in effects
        const fadeElements = document.querySelectorAll('.highlight-card, .project-card, .section-header, .about-details');
        const fadeObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    fadeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05 });
        
        fadeElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(25px)';
            el.style.transition = 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
            fadeObserver.observe(el);
        });
    }

    // --- PORTFOLIO PROJECT FILTER ---
    function filterProjects(category) {
        projectCards.forEach(card => {
            const cardCat = card.getAttribute('data-category');
            if (category === 'all' || cardCat === category) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, 50);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.9)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    }

    // --- FORM SUBMISSION ---
    function handleFormSubmit(e) {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const message = document.getElementById('message').value;

        // Perform simple client side verification
        if (!name || !email || !message) {
            showFormStatus('Please fill in all details.', 'error');
            return;
        }

        // Simulate form sending
        showFormStatus('Sending message...', 'info');
        
        setTimeout(() => {
            showFormStatus('Thank you, Hazeen will get back to you shortly!', 'success');
            contactForm.reset();
        }, 1500);
    }

    function showFormStatus(msg, type) {
        formStatus.textContent = msg;
        formStatus.className = 'form-status'; // reset
        
        if (type === 'success') {
            formStatus.classList.add('success');
        } else if (type === 'error') {
            formStatus.classList.add('error');
        } else {
            // Processing status
            formStatus.style.display = 'block';
            formStatus.style.background = 'rgba(var(--secondary-rgb), 0.1)';
            formStatus.style.color = 'var(--secondary)';
            formStatus.style.border = '1px solid rgba(var(--secondary-rgb), 0.2)';
        }
    }
});
