// Navbar Scroll Effect
window.addEventListener('scroll', function() {
    const nav = document.querySelector('nav');
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    } else {
        nav.classList.remove('scrolled');
    }
});

// Simple Scroll Animation Observer
const observerOptions = {
    threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Select items to animate
document.querySelectorAll('.about-card, .project-card, .skill-tag').forEach(item => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(20px)';
    item.style.transition = 'all 0.6s ease-out';
    observer.observe(item);
});

// Firework (Confetti) Effect on Load
function launchFireworks() {
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
            return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        // From left and right
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
        confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
}

window.addEventListener('load', () => {
    setTimeout(launchFireworks, 500);
    // Start auto-scroll after a short delay (3 seconds)
    setTimeout(autoScroll, 3000);
});

// Auto-Scroll Function
function autoScroll() {
    const scrollHeight = document.body.scrollHeight;
    const duration = 20000; // 20 seconds to scroll to the bottom
    const start = window.scrollY;
    const target = scrollHeight - window.innerHeight;
    const startTime = performance.now();

    function scroll(currentTime) {
        const timeElapsed = currentTime - startTime;
        const progress = Math.min(timeElapsed / duration, 1);
        
        // Easing function (linear-ish but smooth)
        window.scrollTo(0, start + (target - start) * progress);

        if (timeElapsed < duration && !userInteracted) {
            requestAnimationFrame(scroll);
        }
    }

    let userInteracted = false;
    // Stop auto-scroll if user touches the screen or scrolls manually
    const stopScroll = () => {
        userInteracted = true;
        window.removeEventListener('wheel', stopScroll);
        window.removeEventListener('touchstart', stopScroll);
        window.removeEventListener('mousedown', stopScroll);
    };

    window.addEventListener('wheel', stopScroll);
    window.addEventListener('touchstart', stopScroll);
    window.addEventListener('mousedown', stopScroll);

    requestAnimationFrame(scroll);
}

console.log("Profile Page Initialized - Hyein Choi");
