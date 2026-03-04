// ========== PROJECTS CAROUSEL ==========
const prevBtn = document.getElementById('prevProject');
const nextBtn = document.getElementById('nextProject');
const track = document.querySelector('.projects-carousel-track');
let currentIndex = 0;

// Yeh function check karega ki screen ke hisaab se kitne cards dikh rahe hain
function getVisibleCards() {
    if (window.innerWidth <= 768) return 1; // Mobile par 1
    if (window.innerWidth <= 1024) return 2; // Tablet par 2
    return 3; // Desktop par 3
}

function updateCarousel() {
    const cards = document.querySelectorAll('.project-card');
    if (cards.length === 0) return;
    
    const cardWidth = cards[0].offsetWidth;
    const gap = 32; // 2rem gap in pixels
    const moveAmount = cardWidth + gap;
    
    track.style.transform = `translateX(-${currentIndex * moveAmount}px)`;
}

if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });
}

if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        const cards = document.querySelectorAll('.project-card');
        const maxIndex = cards.length - getVisibleCards(); // Dynamic calculation
        
        if (currentIndex < maxIndex) {
            currentIndex++;
            updateCarousel();
        }
    });
}

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' && currentIndex > 0) {
        currentIndex--;
        updateCarousel();
    } else if (e.key === 'ArrowRight') {
        const cards = document.querySelectorAll('.project-card');
        const maxIndex = cards.length - getVisibleCards();
        if (currentIndex < maxIndex) {
            currentIndex++;
            updateCarousel();
        }
    }
});

// VERY IMPORTANT: Agar user screen size change/rotate karta hai, toh slide reset ho jaye
window.addEventListener('resize', () => {
    currentIndex = 0; 
    updateCarousel();
});

// ========== LOADER ==========
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 1500); // 1.5 seconds - faster loading
});

// ========== MOBILE MENU ==========
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

console.log('Hamburger:', hamburger);
console.log('Nav Menu:', navMenu);

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        console.log('Hamburger clicked!');
        navMenu.classList.toggle('active');
        const isActive = navMenu.classList.contains('active');
        console.log('Menu active:', isActive);
        hamburger.innerHTML = isActive ? 
            '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
    });
} else {
    console.error('Hamburger or NavMenu not found!');
}

// Close menu on link click
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
        if (navMenu) {
            navMenu.classList.remove('active');
            if (hamburger) {
                hamburger.innerHTML = '<i class="fas fa-bars"></i>';
            }
        }
    });
});

// ========== ACTIVE NAVIGATION ==========
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

function updateActiveLink() {
    let current = '';
    const scrollPosition = window.scrollY + 100;
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            current = sectionId;
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

window.addEventListener('scroll', updateActiveLink);
window.addEventListener('load', updateActiveLink);

// ========== CONTACT FORM ==========
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnIcon = submitBtn.querySelector('.btn-icon');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    const formSuccess = document.getElementById('formSuccess');
    
    // Add input event listeners for real-time validation
    const formInputs = contactForm.querySelectorAll('input, textarea');
    formInputs.forEach(input => {
        input.addEventListener('input', function() {
            this.classList.remove('error');
            if (formSuccess) formSuccess.style.display = 'none';
        });
    });
    
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Basic validation
        let isValid = true;
        const name = this.querySelector('input[name="name"]');
        const email = this.querySelector('input[name="email"]');
        const message = this.querySelector('textarea[name="message"]');
        
        if (!name.value.trim()) {
            name.classList.add('error');
            isValid = false;
        }
        if (!email.value.trim() || !email.value.includes('@')) {
            email.classList.add('error');
            isValid = false;
        }
        if (!message.value.trim()) {
            message.classList.add('error');
            isValid = false;
        }
        
        if (!isValid) {
            alert('Please fill all required fields correctly.');
            return;
        }
        
        // Show loading state
        btnText.style.display = 'none';
        btnIcon.style.display = 'none';
        btnLoading.style.display = 'inline-flex';
        submitBtn.disabled = true;
        
        // Hide any previous success message
        if (formSuccess) formSuccess.style.display = 'none';
        
        try {
            // Get form data
            const formData = new FormData(contactForm);
            
            // Convert to URL encoded format
            const urlEncodedData = new URLSearchParams(formData).toString();
            
            // Send to Web3Forms
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: urlEncodedData
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Success - show success message
                if (formSuccess) {
                    formSuccess.style.display = 'block';
                    contactForm.reset();
                    
                    // Hide success message after 5 seconds
                    setTimeout(() => {
                        formSuccess.style.display = 'none';
                    }, 5000);
                } else {
                    alert('✅ Message sent successfully! Thank you for reaching out.');
                    contactForm.reset();
                }
            } else {
                // Error from Web3Forms
                alert('❌ ' + (data.message || 'Failed to send message. Please try again.'));
            }
        } catch (error) {
            console.error('Form submission error:', error);
            alert('❌ Network error. Please check your connection and try again.');
        } finally {
            // Reset button state
            btnText.style.display = 'inline';
            btnIcon.style.display = 'inline';
            btnLoading.style.display = 'none';
            submitBtn.disabled = false;
        }
    });
}



// ========== IMAGE ERROR HANDLING ==========
document.querySelectorAll('img').forEach(img => {
    img.onerror = function() {
        if (this.alt.includes('Hardik') || this.id === 'profileImage' || this.id === 'aboutBgImage') {
            this.src = 'https://via.placeholder.com/400x400?text=Hardik+Soni';
        } else {
            this.src = 'https://via.placeholder.com/600x400?text=Project+Image';
        }
    };
});


// ========== ADD HOVER ANIMATIONS TO PROJECT TAGS ==========
document.querySelectorAll('.project-tag').forEach(tag => {
    tag.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-3px)';
    });
    
    tag.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0)';
    });
});

// ========== ADD RIPPLE EFFECT TO BUTTONS ==========
document.querySelectorAll('.btn, .project-btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        ripple.classList.add('ripple');
        this.appendChild(ripple);
        
        const x = e.clientX - e.target.offsetLeft;
        const y = e.clientY - e.target.offsetTop;
        
        ripple.style.left = `${x}px`;
        ripple.style.top = `${y}px`;
        
        setTimeout(() => {
            ripple.remove();
        }, 600);
    });
});

// ========== ADD CSS FOR RIPPLE EFFECT ==========
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    .btn, .project-btn {
        position: relative;
        overflow: hidden;
    }
    
    .ripple {
        position: absolute;
        background: rgba(255, 255, 255, 0.5);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple-animation 0.6s ease-out;
        pointer-events: none;
    }
    
    @keyframes ripple-animation {
        to {
            transform: scale(6);
            opacity: 0;
        }
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(rippleStyle);

// ========== INTERSECTION OBSERVER FOR ANIMATIONS ==========
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.skill-card, .project-card, .stat-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s, transform 0.6s';
    observer.observe(el);
});

console.log('✅ Portfolio with mobile menu loaded!');

// ========== SIMPLE RESUME DOWNLOAD NOTIFICATION ==========
const hireMeBtn = document.getElementById('hireMeBtn');

if (hireMeBtn) {
    hireMeBtn.addEventListener('click', function() {
        // Just show a simple notification
        showNotification('📄 Downloading Resume...', 'success');
    });
}

function showNotification(message, type) {
    // Simple notification code here
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 0.8rem 1.5rem;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        border-radius: 30px;
        box-shadow: 0 10px 20px rgba(0,0,0,0.1);
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

