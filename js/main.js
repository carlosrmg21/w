/* ================================================
   Programación Desde Cero - JavaScript Principal
   ================================================ */

(function () {
    'use strict';

    // ============================================
    // Configuración Global
    // ============================================
    const CONFIG = {
        cookieExpiry: 365, // días
        scrollThreshold: 50,
        animationDelay: 100
    };

    // ============================================
    // Utilidades
    // ============================================
    const Utils = {
        // Guardar en localStorage
        setItem: (key, value) => {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (e) {
                console.warn('localStorage no disponible:', e);
            }
        },

        // Obtener de localStorage
        getItem: (key) => {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : null;
            } catch (e) {
                console.warn('localStorage no disponible:', e);
                return null;
            }
        },

        // Obtener cookie por nombre
        getCookie: (name) => {
            const nameEQ = name + '=';
            const ca = document.cookie.split(';');
            for (let i = 0; i < ca.length; i++) {
                let c = ca[i];
                while (c.charAt(0) === ' ') c = c.substring(1, c.length);
                if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
            }
            return null;
        },

        // Establecer cookie
        setCookie: (name, value, days) => {
            const expires = days ? '; expires=' + new Date(Date.now() + days * 864e5).toUTCString() : '';
            document.cookie = name + '=' + encodeURIComponent(value) + expires + '; path=/; SameSite=Lax';
        },

        // Eliminar cookie
        deleteCookie: (name) => {
            document.cookie = name + '=; Max-Age=-99999999; path=/';
        },

        // Debounce function
        debounce: (func, wait) => {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },

        // Throttle function
        throttle: (func, limit) => {
            let inThrottle;
            return function (...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        }
    };

    // ============================================
    // Gestor de Tema (Claro/Oscuro)
    // ============================================
    const ThemeManager = {
        init() {
            this.theme = Utils.getItem('theme') || 'light';
            this.applyTheme();
            this.bindEvents();
        },

        bindEvents() {
            const toggle = document.querySelector('.theme-toggle');
            if (toggle) {
                toggle.addEventListener('click', () => this.toggle());
            }
        },

        toggle() {
            this.theme = this.theme === 'light' ? 'dark' : 'light';
            this.applyTheme();
            Utils.setItem('theme', this.theme);
        },

        applyTheme() {
            document.documentElement.setAttribute('data-theme', this.theme);
            const toggle = document.querySelector('.theme-toggle');
            if (toggle) {
                toggle.innerHTML = this.theme === 'light' ? '🌙' : '☀️';
            }
        }
    };

    // ============================================
    // Gestor del Navbar
    // ============================================
    const NavbarManager = {
        init() {
            this.header = document.querySelector('.header');
            this.navToggle = document.querySelector('.nav-toggle');
            this.navMenu = document.querySelector('.nav-menu');

            if (this.header) {
                this.bindEvents();
                this.checkScroll();
            }
        },

        bindEvents() {
            // Toggle menu mobile
            if (this.navToggle) {
                this.navToggle.addEventListener('click', () => this.toggleMenu());
            }

            // Scroll effect
            window.addEventListener('scroll', Utils.throttle(() => this.checkScroll(), 100));

            // Close menu on link click (mobile)
            document.querySelectorAll('.nav-link').forEach(link => {
                link.addEventListener('click', () => {
                    if (window.innerWidth <= 768) {
                        this.closeMenu();
                    }
                });
            });
        },

        toggleMenu() {
            this.navToggle.classList.toggle('active');
            this.navMenu.classList.toggle('active');
            document.body.style.overflow = this.navMenu.classList.contains('active') ? 'hidden' : '';
        },

        closeMenu() {
            this.navToggle.classList.remove('active');
            this.navMenu.classList.remove('active');
            document.body.style.overflow = '';
        },

        checkScroll() {
            if (window.scrollY > CONFIG.scrollThreshold) {
                this.header.classList.add('scrolled');
            } else {
                this.header.classList.remove('scrolled');
            }
        }
    };

    // ============================================
    // Gestor de Cookies
    // ============================================
    const CookieManager = {
        init() {
            this.banner = document.querySelector('.cookie-banner');
            this.consent = Utils.getCookie('cookieConsent');

            if (!this.consent && this.banner) {
                setTimeout(() => this.show(), 1000);
            }

            this.bindEvents();
        },

        bindEvents() {
            const acceptBtn = document.querySelector('.cookie-btn-accept');
            const declineBtn = document.querySelector('.cookie-btn-decline');

            if (acceptBtn) {
                acceptBtn.addEventListener('click', () => this.accept());
            }

            if (declineBtn) {
                declineBtn.addEventListener('click', () => this.decline());
            }
        },

        show() {
            this.banner.classList.add('visible');
        },

        hide() {
            this.banner.classList.remove('visible');
        },

        accept() {
            Utils.setCookie('cookieConsent', 'accepted', CONFIG.cookieExpiry);
            Utils.setItem('cookieConsent', 'accepted');
            this.hide();
        },

        decline() {
            Utils.setCookie('cookieConsent', 'declined', CONFIG.cookieExpiry);
            Utils.setItem('cookieConsent', 'declined');
            this.hide();
        }
    };

    // ============================================
    // Gestor de Código (Copy Button)
    // ============================================
    const CodeManager = {
        init() {
            this.createCopyButtons();
        },

        createCopyButtons() {
            const codeBlocks = document.querySelectorAll('.code-block pre');

            codeBlocks.forEach(block => {
                const parent = block.parentElement;
                if (!parent.querySelector('.code-copy-btn')) {
                    const btn = document.createElement('button');
                    btn.className = 'code-copy-btn';
                    btn.innerHTML = '📋 Copiar';
                    btn.setAttribute('aria-label', 'Copiar código');
                    parent.style.position = 'relative';
                    parent.appendChild(btn);

                    btn.addEventListener('click', () => this.copyCode(block, btn));
                }
            });
        },

        copyCode(block, btn) {
            const code = block.querySelector('code');
            const text = code ? code.textContent : block.textContent;

            navigator.clipboard.writeText(text).then(() => {
                const originalText = btn.innerHTML;
                btn.innerHTML = '✓ Copiado';
                btn.style.background = '#10b981';
                btn.style.color = 'white';
                btn.style.borderColor = '#10b981';

                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.style.background = '';
                    btn.style.color = '';
                    btn.style.borderColor = '';
                }, 2000);
            }).catch(err => {
                console.error('Error al copiar:', err);
                btn.innerHTML = '❌ Error';
            });
        }
    };

    // ============================================
    // Gestor de Lazy Loading
    // ============================================
    const LazyLoadManager = {
        init() {
            if ('IntersectionObserver' in window) {
                this.observe();
            } else {
                this.loadAll();
            }
        },

        observe() {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.loadImage(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { rootMargin: '50px' });

            document.querySelectorAll('img[data-src]').forEach(img => {
                observer.observe(img);
            });
        },

        loadImage(img) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
            img.classList.add('loaded');
        },

        loadAll() {
            document.querySelectorAll('img[data-src]').forEach(img => {
                this.loadImage(img);
            });
        }
    };

    // ============================================
    // Gestor de Smooth Scroll
    // ============================================
    const SmoothScrollManager = {
        init() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    const href = anchor.getAttribute('href');
                    if (href !== '#') {
                        e.preventDefault();
                        const target = document.querySelector(href);
                        if (target) {
                            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                    }
                });
            });
        }
    };

    // ============================================
    // Gestor de Animaciones al Scroll
    // ============================================
    const AnimationManager = {
        init() {
            if ('IntersectionObserver' in window) {
                this.observe();
            }
        },

        observe() {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-fade-in');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            document.querySelectorAll('.card, .topic-card, .subtopic-item').forEach(el => {
                el.style.opacity = '0';
                observer.observe(el);
            });
        }
    };

    // ============================================
    // Inicialización
    // ============================================
    document.addEventListener('DOMContentLoaded', () => {
        ThemeManager.init();
        NavbarManager.init();
        CookieManager.init();
        CodeManager.init();
        LazyLoadManager.init();
        SmoothScrollManager.init();
        AnimationManager.init();

        console.log('✅ Programación Desde Cero - JS Inicializado');
    });

})();