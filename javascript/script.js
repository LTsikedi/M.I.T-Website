const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';

// ── VALIDATION RULES ──
function validate() {
    let valid = true;

    const name = document.getElementById('fullname');
    const email = document.getElementById('email');
    const subject = document.getElementById('subject');
    const message = document.getElementById('message');

    // reset all errors first
    clearErrors();

    // name - must not be empty
    if (name.value.trim() === '') {
        showError(name, 'err-name');
        valid = false;
    }

    // email - must be valid format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.value.trim())) {
        showError(email, 'err-email');
        valid = false;
    }

    // subject - must not be empty
    if (subject.value.trim() === '') {
        showError(subject, 'err-subject');
        valid = false;
    }

    // message - must be at least 10 characters
    if (message.value.trim().length < 10) {
        showError(message, 'err-message');
        valid = false;
    }

    return valid;
}

function showError(input, errorId) {
    input.classList.add('error');
    const errorElement = document.getElementById(errorId);
    if (errorElement) {
        errorElement.classList.add('show');
    }
}

function clearErrors() {
    document.querySelectorAll('input, textarea').forEach(el => {
        el.classList.remove('error');
    });
    document.querySelectorAll('.error-msg').forEach(el => {
        el.classList.remove('show');
    });
    document.getElementById('successBanner')?.classList.remove('show');
    document.getElementById('errorBanner')?.classList.remove('show');
}

// clear error on input when user starts typing
document.querySelectorAll('input, textarea').forEach(el => {
    el.addEventListener('input', () => {
        el.classList.remove('error');
    });
});

const serviceSearchInput = document.getElementById('serviceSearch');
if (serviceSearchInput) {
    const serviceCards = Array.from(document.querySelectorAll('.service-card'));
    serviceSearchInput.addEventListener('input', () => {
        const query = serviceSearchInput.value.trim().toLowerCase();
        serviceCards.forEach(card => {
            const title = card.querySelector('h3')?.textContent.toLowerCase() ?? '';
            const description = card.querySelector('p')?.textContent.toLowerCase() ?? '';
            const visible = query === '' || title.includes(query) || description.includes(query);
            card.style.display = visible ? 'flex' : 'none';
        });
    });
}

const contactForm = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');

if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
        event.preventDefault();
        sendEmail();
    });
}

if (window.emailjs && emailjs.init) {
    emailjs.init(EMAILJS_PUBLIC_KEY);
} else {
    console.warn('EmailJS SDK not available. Email sending will not work until the SDK is loaded.');
}

function sendEmail() {
    if (!validate()) return;  // stop if validation fails

    if (!submitBtn) return;
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    const params = {
        from_name: document.getElementById('fullname').value.trim(),
        from_email: document.getElementById('email').value.trim(),
        subject: document.getElementById('subject').value.trim(),
        message: document.getElementById('message').value.trim(),
    };

    if (window.emailjs && emailjs.send) {
        emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, params)
            .then(() => {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                document.getElementById('successBanner')?.classList.add('show');

                document.getElementById('fullname').value = '';
                document.getElementById('email').value = '';
                document.getElementById('subject').value = '';
                document.getElementById('message').value = '';

                setTimeout(() => {
                    document.getElementById('successBanner')?.classList.remove('show');
                }, 6000);
            })
            .catch(() => {
                submitBtn.classList.remove('loading');
                submitBtn.disabled = false;
                document.getElementById('errorBanner')?.classList.add('show');
            });
    } else {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        document.getElementById('errorBanner')?.classList.add('show');
        console.error('EmailJS is not loaded or configured.');
    }
}

const mapContainer = document.getElementById('contactMap');
if (mapContainer && window.L) {
    const map = L.map('contactMap').setView([-29.85785307501808, 31.025861875799787], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
    }).addTo(map);

    L.marker([-29.85785307501808, 31.025861875799787])
        .addTo(map)
        .bindPopup('Mogwele IT Solutions<br>221 West St, Durban Central')
        .openPopup();
}

