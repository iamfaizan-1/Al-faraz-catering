
document.addEventListener('DOMContentLoaded', function () {

    // =====================================
    // 1. Active Navigation Link
    // =====================================

    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    document.querySelectorAll('.nav-link').forEach(link => {
        const linkPage = link.getAttribute('href');

        if (linkPage === currentPage) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        } else {
            link.classList.remove('active');
            link.removeAttribute('aria-current');
        }
    });


    // =====================================
    // 2. Mobile Navbar Toggle
    // =====================================

    const navbar = document.getElementById('navbar');
    const bar = document.getElementById('bar');
    const clickInput = document.getElementById('click');
    const mobileMenu = document.querySelector('.list');

    function updateMobileMenu() {
        if (!clickInput || !bar) return;

        const isOpen = clickInput.checked;

        bar.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
            : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';

        bar.setAttribute('aria-expanded', String(isOpen));

        document.body.classList.toggle('no-scroll', isOpen);
    }

    if (navbar && clickInput && bar && mobileMenu) {

        // Calculate actual navbar height to prevent menu gap
        function updateMobileMenuPosition() {
            if (window.innerWidth <= 768) {
                const navbarHeight = navbar.getBoundingClientRect().height;

                document.documentElement.style.setProperty(
                    '--mobile-menu-top',
                    `${navbarHeight}px`
                );
            }
        }

        // Initial position
        updateMobileMenuPosition();

        // Update position on resize
        window.addEventListener('resize', updateMobileMenuPosition);

        // Update when logo finishes loading
        const logo = navbar.querySelector('.logo img');

        if (logo) {
            logo.addEventListener('load', updateMobileMenuPosition);
        }

        // Update when navbar dimensions change
        if ('ResizeObserver' in window) {
            const navbarObserver = new ResizeObserver(() => {
                updateMobileMenuPosition();
            });

            navbarObserver.observe(navbar);
        }

        // Toggle menu
        clickInput.addEventListener('change', function () {
            updateMobileMenu();
            updateMobileMenuPosition();
        });

        // Close menu after clicking a navigation link
        mobileMenu.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', function () {
                clickInput.checked = false;
                updateMobileMenu();
            });
        });

        // Close menu using Escape key
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && clickInput.checked) {
                clickInput.checked = false;
                updateMobileMenu();
            }
        });

        // Close menu when switching to desktop
        const desktopView = window.matchMedia('(min-width: 769px)');

        desktopView.addEventListener('change', function (event) {
            if (event.matches) {
                clickInput.checked = false;
                updateMobileMenu();
            } else {
                updateMobileMenuPosition();
            }
        });

        updateMobileMenu();
    }


    // =====================================
    // 3. Navbar Scroll Shadow
    // =====================================

    if (navbar) {
        window.addEventListener('scroll', function () {
            if (window.scrollY > 50) {
                navbar.style.boxShadow = '0 4px 15px rgba(0,0,0,0.25)';
            } else {
                navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
            }
        });
    }


    // =====================================
    // 4. Booking Form Date Minimum
    // =====================================

    const eventDate = document.getElementById('eventDate');

    if (eventDate) {
        const today = new Date();
        const localDate = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split('T')[0];

        eventDate.min = localDate;
    }


    // =====================================
    // 5. Guest Count Validation
    // =====================================

    const guestCount = document.getElementById('guestCount');

    if (guestCount) {
        guestCount.min = 10;

        guestCount.addEventListener('input', function () {
            if (this.value !== '' && Number(this.value) < 10) {
                this.setCustomValidity('Minimum 10 guests are required.');
            } else {
                this.setCustomValidity('');
            }
        });
    }


    // =====================================
    // 6. Booking Form Validation
    // =====================================

    const bookingForm = document.getElementById('bookingForm');

    if (bookingForm) {

        const formFields = bookingForm.querySelectorAll(
            'input[required], select[required], textarea[required]'
        );

        formFields.forEach(field => {

            field.addEventListener('blur', function () {
                validateField(this);
            });

            field.addEventListener('input', function () {
                validateField(this);
            });

            field.addEventListener('change', function () {
                validateField(this);
            });

        });


        function validateField(field) {

            let valid = field.checkValidity();

            if (field.id === 'email' && field.value.trim() !== '') {
                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                valid = emailPattern.test(field.value.trim());
            }

            if (field.id === 'phone' && field.value.trim() !== '') {
                const phoneDigits = field.value.replace(/\D/g, '');

                valid = /^[0-9+\-\s()]+$/.test(field.value)
                    && phoneDigits.length >= 10;
            }

            if (field.id === 'guestCount' && field.value !== '') {
                valid = Number(field.value) >= 10;
            }

            if (field.id === 'eventDate' && field.value !== '') {
                const selectedDate = new Date(field.value + 'T00:00:00');
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                valid = selectedDate >= today;
            }

            field.classList.toggle('is-invalid', !valid);
            field.classList.toggle('is-valid', valid);

            return valid;
        }


        // =====================================
        // 7. Booking Form WhatsApp Submission
        // =====================================

        bookingForm.addEventListener('submit', function (event) {

            event.preventDefault();

            let formIsValid = true;

            formFields.forEach(field => {
                if (!validateField(field)) {
                    formIsValid = false;
                }
            });

            if (!formIsValid) {
                const firstInvalid = bookingForm.querySelector('.is-invalid');

                if (firstInvalid) {
                    firstInvalid.focus();
                }

                alert('Please check your information and complete all required fields correctly.');
                return;
            }

            const eventName = document.getElementById('eventName').value.trim();
            const eventType = document.getElementById('eventType').value;
            const date = document.getElementById('eventDate').value;
            const guests = document.getElementById('guestCount').value;
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const details = document.getElementById('details').value.trim();

            const message = `
*New Booking Inquiry - Al Faraz Caterers*

*Event Name:* ${eventName}
*Event Type:* ${eventType}
*Event Date:* ${date}
*Number of Guests:* ${guests}

*Customer Details*
*Name:* ${name}
*Email:* ${email}
*Phone:* ${phone}

*Event Details:*
${details || 'Not provided'}
            `;

            const whatsappURL =
                'https://wa.me/923311302237?text=' +
                encodeURIComponent(message);

            window.open(whatsappURL, '_blank', 'noopener,noreferrer');

            alert('Thank you! Your booking inquiry is ready to send on WhatsApp.');

            bookingForm.reset();

            formFields.forEach(field => {
                field.classList.remove('is-valid', 'is-invalid');
            });

            if (eventDate) {
                const today = new Date();
                const localDate = new Date(
                    today.getTime() - today.getTimezoneOffset() * 60000
                ).toISOString().split('T')[0];

                eventDate.min = localDate;
            }

        });

    }


    // =====================================
    // 8. Scroll Reveal Animation
    // =====================================

    const animatedElements = document.querySelectorAll(
        '.service-card, .process-step, .menu-card, .testimonial-card'
    );

    if ('IntersectionObserver' in window) {

        const observer = new IntersectionObserver(function (entries, observer) {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';

                    observer.unobserve(entry.target);
                }

            });

        }, {
            threshold: 0.15
        });

        animatedElements.forEach(element => {

            element.style.opacity = '0';
            element.style.transform = 'translateY(25px)';
            element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';

            observer.observe(element);

        });

    }


    // =====================================
    // 9. Bootstrap Testimonial Carousel
    // =====================================

    const testimonialCarousel = document.getElementById('testimonialCarousel');

    if (testimonialCarousel && typeof bootstrap !== 'undefined') {

        new bootstrap.Carousel(testimonialCarousel, {
            interval: 5000,
            ride: 'carousel',
            pause: 'hover',
            wrap: true
        });

    }


    // =====================================
    // 10. Smooth Anchor Scrolling
    // =====================================

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {

        anchor.addEventListener('click', function (event) {

            const targetId = this.getAttribute('href');

            if (!targetId || targetId === '#') return;

            const target = document.querySelector(targetId);

            if (target) {

                event.preventDefault();

                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });

            }

        });

    });

});
