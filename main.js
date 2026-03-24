/* ============================================================
   LEV CONSULTING — "Heartbeat Luxury" Interactions
   Cursor glow, counter animations, tabbed services,
   testimonial slider, scroll effects, form validation
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

    // ---- Mobile Menu ----
    var menuBtn = document.getElementById('mobile-menu-btn');
    var mobileMenu = document.getElementById('mobile-menu');
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', function () {
            var isOpen = !mobileMenu.classList.contains('hidden');
            mobileMenu.classList.toggle('hidden');
            menuBtn.setAttribute('aria-expanded', String(!isOpen));
            var openIcon = menuBtn.querySelector('.menu-open');
            var closeIcon = menuBtn.querySelector('.menu-close');
            if (openIcon) openIcon.classList.toggle('hidden', !isOpen);
            if (closeIcon) closeIcon.classList.toggle('hidden', isOpen);
        });
    }

    // ---- Header Shadow on Scroll ----
    var header = document.getElementById('main-header');
    if (header) {
        window.addEventListener('scroll', function () {
            header.classList.toggle('scrolled', window.scrollY > 10);
        }, { passive: true });
    }

    // ---- Cursor Glow Effect (Hero) ----
    var heroSection = document.querySelector('.cursor-glow');
    if (heroSection && window.innerWidth > 768) {
        heroSection.addEventListener('mousemove', function (e) {
            var rect = heroSection.getBoundingClientRect();
            var x = e.clientX - rect.left;
            var y = e.clientY - rect.top;
            heroSection.style.setProperty('--glow-x', x + 'px');
            heroSection.style.setProperty('--glow-y', y + 'px');
            heroSection.querySelector('::before') // can't directly style pseudo, use CSS vars
            heroSection.style.cssText += ';';
            // Use CSS custom properties approach
            heroSection.classList.add('active');
        });
        heroSection.addEventListener('mouseleave', function () {
            heroSection.classList.remove('active');
        });
        // Inject dynamic style for cursor following
        var glowStyle = document.createElement('style');
        glowStyle.textContent = '.cursor-glow.active::before { left: var(--glow-x); top: var(--glow-y); }';
        document.head.appendChild(glowStyle);
    }

    // ---- Counter Animation ----
    var counters = document.querySelectorAll('[data-count]');
    if (counters.length > 0 && 'IntersectionObserver' in window) {
        var counterObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    animateCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        counters.forEach(function (el) {
            counterObserver.observe(el);
        });
    }

    function animateCounter(el) {
        var target = parseInt(el.dataset.count, 10);
        var prefix = el.dataset.prefix || '';
        var suffix = el.dataset.suffix || '';
        var duration = 2000;
        var start = 0;
        var startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            // Ease out cubic
            var eased = 1 - Math.pow(1 - progress, 3);
            var current = Math.floor(eased * target);
            el.textContent = prefix + current.toLocaleString() + suffix;
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = prefix + target.toLocaleString() + suffix;
            }
        }
        requestAnimationFrame(step);
    }

    // ---- Service Tabs ----
    var tabs = document.querySelectorAll('.service-tab');
    var panels = document.querySelectorAll('.tab-panel');
    if (tabs.length > 0 && panels.length > 0) {
        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                var target = this.dataset.tab;
                // Deactivate all
                tabs.forEach(function (t) { t.classList.remove('active'); });
                panels.forEach(function (p) { p.classList.remove('active'); });
                // Activate clicked
                this.classList.add('active');
                var panel = document.getElementById('panel-' + target);
                if (panel) panel.classList.add('active');
            });
        });
    }

    // ---- Testimonial Slider (fade) ----
    var testimonialSlides = document.querySelectorAll('.testimonial-slide');
    var testimonialDots = document.querySelectorAll('.testimonial-dot');
    if (testimonialSlides.length > 0) {
        var currentSlide = 0;
        var slideCount = testimonialSlides.length;
        var autoplayInterval;

        function goToSlide(index) {
            currentSlide = index;
            testimonialSlides.forEach(function (slide, i) {
                slide.classList.toggle('active', i === index);
            });
            testimonialDots.forEach(function (dot, i) {
                dot.classList.toggle('active', i === index);
            });
        }

        testimonialDots.forEach(function (dot) {
            dot.addEventListener('click', function () {
                goToSlide(parseInt(this.dataset.index, 10));
                resetAutoplay();
            });
        });

        function nextSlide() {
            goToSlide((currentSlide + 1) % slideCount);
        }

        function resetAutoplay() {
            clearInterval(autoplayInterval);
            autoplayInterval = setInterval(nextSlide, 6000);
        }

        // Initialize first slide
        goToSlide(0);
        resetAutoplay();
    }

    // ---- Fade-In on Scroll ----
    var fadeElements = document.querySelectorAll('.fade-in-up');
    if (fadeElements.length > 0 && 'IntersectionObserver' in window) {
        var fadeObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    fadeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        fadeElements.forEach(function (el) {
            fadeObserver.observe(el);
        });
    }

    // ---- Heartbeat SVG Line Animation on Scroll ----
    var heartbeatLines = document.querySelectorAll('.heartbeat-line');
    if (heartbeatLines.length > 0 && 'IntersectionObserver' in window) {
        var heartbeatObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                    heartbeatObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        heartbeatLines.forEach(function (el) {
            heartbeatObserver.observe(el);
        });
    }

    // ---- Bar Chart Animation ----
    var bars = document.querySelectorAll('.bar-fill');
    if (bars.length > 0 && 'IntersectionObserver' in window) {
        var barObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate');
                    entry.target.style.width = entry.target.dataset.width;
                    barObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.3 });

        bars.forEach(function (el) {
            barObserver.observe(el);
        });
    }

    // ---- Contact Form Validation ----
    var contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var valid = true;
            var firstInvalid = null;

            // Clear previous errors
            contactForm.querySelectorAll('.form-error').forEach(function (el) {
                el.textContent = '';
                el.classList.add('hidden');
            });
            contactForm.querySelectorAll('.form-input-dark').forEach(function (el) {
                el.classList.remove('border-red-500');
            });

            // Validate required fields
            contactForm.querySelectorAll('[required]').forEach(function (field) {
                if (!field.value.trim()) {
                    valid = false;
                    field.classList.add('border-red-500');
                    var errorEl = field.parentElement.querySelector('.form-error');
                    if (errorEl) {
                        errorEl.textContent = 'This field is required';
                        errorEl.classList.remove('hidden');
                    }
                    if (!firstInvalid) firstInvalid = field;
                }
            });

            // Validate email
            var emailField = contactForm.querySelector('[type="email"]');
            if (emailField && emailField.value.trim()) {
                var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(emailField.value.trim())) {
                    valid = false;
                    emailField.classList.add('border-red-500');
                    var errorEl = emailField.parentElement.querySelector('.form-error');
                    if (errorEl) {
                        errorEl.textContent = 'Please enter a valid email address';
                        errorEl.classList.remove('hidden');
                    }
                    if (!firstInvalid) firstInvalid = emailField;
                }
            }

            // Validate phone
            var phoneField = contactForm.querySelector('[type="tel"]');
            if (phoneField && phoneField.value.trim()) {
                var phoneRegex = /^[\d\s\-\+\(\)]{7,20}$/;
                if (!phoneRegex.test(phoneField.value.trim())) {
                    valid = false;
                    phoneField.classList.add('border-red-500');
                    var errorEl = phoneField.parentElement.querySelector('.form-error');
                    if (errorEl) {
                        errorEl.textContent = 'Please enter a valid phone number';
                        errorEl.classList.remove('hidden');
                    }
                    if (!firstInvalid) firstInvalid = phoneField;
                }
            }

            if (!valid) {
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            // Disable submit button while sending
            var submitBtn = contactForm.querySelector('button[type="submit"]');
            var originalText = submitBtn.textContent;
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
            submitBtn.classList.add('opacity-60', 'cursor-not-allowed');

            // Collect form data
            var payload = {
                full_name: (contactForm.querySelector('#full-name').value || '').trim(),
                email: (contactForm.querySelector('#email').value || '').trim(),
                phone: (contactForm.querySelector('#phone').value || '').trim(),
                facility_name: (contactForm.querySelector('#facility-name').value || '').trim(),
                num_facilities: (contactForm.querySelector('#num-facilities').value || '').trim(),
                service_interest: (contactForm.querySelector('#service-interest').value || '').trim(),
                message: (contactForm.querySelector('#message').value || '').trim(),
            };

            // Submit to API
            fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })
            .then(function (res) {
                if (!res.ok) throw new Error('Server error');
                var successMsg = document.getElementById('form-success');
                if (successMsg) {
                    contactForm.classList.add('hidden');
                    successMsg.classList.remove('hidden');
                }
            })
            .catch(function () {
                // Fallback: open mailto
                var subject = encodeURIComponent('Consultation Request from ' + payload.full_name);
                var body = encodeURIComponent(
                    'Name: ' + payload.full_name + '\n' +
                    'Email: ' + payload.email + '\n' +
                    'Phone: ' + (payload.phone || 'N/A') + '\n' +
                    'Facility: ' + (payload.facility_name || 'N/A') + '\n' +
                    'Facilities: ' + (payload.num_facilities || 'N/A') + '\n' +
                    'Service: ' + (payload.service_interest || 'N/A') + '\n\n' +
                    payload.message
                );
                window.location.href = 'mailto:info@levconsultingllc.com?subject=' + subject + '&body=' + body;
            })
            .finally(function () {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                submitBtn.classList.remove('opacity-60', 'cursor-not-allowed');
            });
        });
    }

    // ---- Smooth Scroll for Anchor Links ----
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
        anchor.addEventListener('click', function (e) {
            var targetId = this.getAttribute('href');
            if (targetId === '#') return;
            var target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                // Close mobile menu if open
                if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
                    mobileMenu.classList.add('hidden');
                }
            }
        });
    });

    // ---- FAQ Accordion (details/summary auto-close) ----
    var faqDetails = document.querySelectorAll('.faq-item');
    faqDetails.forEach(function (detail) {
        detail.addEventListener('toggle', function () {
            if (this.open) {
                faqDetails.forEach(function (other) {
                    if (other !== detail) other.removeAttribute('open');
                });
            }
        });
    });
});
