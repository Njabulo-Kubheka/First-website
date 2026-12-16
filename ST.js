let slideIndex = 1;
let reviewIndex = 0;
let galleryIndex = 0;
let galleryPaused = false;

function openModal() {
    document.getElementById('myModal').style.display = "block";
}

function closeModal() {
    document.getElementById('myModal').style.display = "none";
}

function plusSlides(n) {
    showSlides(slideIndex += n);
}

function currentSlide(n) {
    showSlides(slideIndex = n);
}

function showSlides(n) {
    let i;
    let slides = document.getElementsByClassName("mySlides");
    if (n > slides.length) {slideIndex = 1}
    if (n < 1) {slideIndex = slides.length}
    for (i = 0; i < slides.length; i++) {
        slides[i].style.display = "none";
    }
    slides[slideIndex-1].style.display = "block";
}

// Automatic scrolling for reviews (with clickable dots, pauses while the mouse is over them)
let reviewsPaused = false;

function showReview(i) {
    const reviews = document.querySelectorAll('.reviews-container .review');
    if (reviews.length === 0) return;

    reviewIndex = i;

    reviews.forEach((review) => {
        review.style.transform = `translateX(-${reviewIndex * 100}%)`;
    });

    document.querySelectorAll('.review-dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === reviewIndex);
    });
}

function scrollReviews() {
    const totalReviews = document.querySelectorAll('.reviews-container .review').length;
    if (totalReviews === 0 || reviewsPaused) return;

    showReview((reviewIndex + 1) % totalReviews);
}

setInterval(scrollReviews, 5000); // Change interval as needed (5000 = 5 seconds)

// Home page gallery: automatic scrolling with arrows and dots
function getVisibleSlides() {
    if (window.innerWidth <= 600) return 1;
    if (window.innerWidth <= 900) return 2;
    return 3;
}

function galleryMax() {
    const track = document.querySelector('.gallery-track');
    if (!track) return 0;
    return Math.max(0, track.querySelectorAll('.slide-item').length - getVisibleSlides());
}

function showGallery(i) {
    const track = document.querySelector('.gallery-track');
    if (!track) return;

    galleryIndex = Math.min(Math.max(i, 0), galleryMax());
    track.style.transform = `translateX(-${galleryIndex * (100 / getVisibleSlides())}%)`;

    document.querySelectorAll('.gallery-dot').forEach((dot, index) => {
        dot.classList.toggle('active', index === galleryIndex);
    });
}

function galleryStep(n) {
    const max = galleryMax();
    if (max <= 0) return;

    let next = galleryIndex + n;
    if (next > max) next = 0;
    if (next < 0) next = max;
    showGallery(next);
}

function buildGalleryDots() {
    const wrap = document.querySelector('.gallery-wrap');
    const dots = document.querySelector('.gallery-dots');
    if (!wrap || !dots) return;

    const max = galleryMax();
    dots.innerHTML = '';
    wrap.classList.toggle('no-scroll', max <= 0);

    for (let i = 0; i <= max; i++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'gallery-dot';
        dot.setAttribute('aria-label', 'Show photos ' + (i + 1));
        dot.addEventListener('click', () => showGallery(i));
        dots.appendChild(dot);
    }
    showGallery(0);
}

function scrollGallery() {
    if (galleryPaused) return;
    galleryStep(1);
}

setInterval(scrollGallery, 3500); // Change interval as needed (3500 = 3.5 seconds)

// Offers that end on a date: show "days left" until then, then hide the offer automatically
function updateOffers() {
    document.querySelectorAll('[data-end]').forEach((el) => {
        const end = new Date(el.getAttribute('data-end')).getTime();
        const now = Date.now();

        if (now > end) {
            el.style.display = 'none';
            return;
        }

        const badge = el.querySelector('.offer-countdown');
        if (badge) {
            const days = Math.ceil((end - now) / 86400000);
            badge.textContent = days <= 1 ? 'Last day' : days + ' days left';
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    updateOffers();
    setInterval(updateOffers, 3600000);

    buildGalleryDots();
    window.addEventListener('resize', buildGalleryDots);

    // Pause the galleries and reviews while the mouse is over them
    const galleryWrap = document.querySelector('.gallery-wrap');
    if (galleryWrap) {
        galleryWrap.addEventListener('mouseenter', () => { galleryPaused = true; });
        galleryWrap.addEventListener('mouseleave', () => { galleryPaused = false; });
    }

    const reviewsWrap = document.querySelector('.reviews-wrap');
    if (reviewsWrap) {
        reviewsWrap.addEventListener('mouseenter', () => { reviewsPaused = true; });
        reviewsWrap.addEventListener('mouseleave', () => { reviewsPaused = false; });
    }
});

// Animation for elements on scroll
document.addEventListener('DOMContentLoaded', function() {
    const elementsToAnimate = document.querySelectorAll('.animate-fade-in, .animate-slide-up, .animate-slide-left, .animate-slide-right, .animate-zoom');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = 1;
                if (entry.target.classList.contains('animate-slide-up')) {
                    entry.target.style.transform = 'translateY(0)';
                }
                if (entry.target.classList.contains('animate-slide-left')) {
                    entry.target.style.transform = 'translateX(0)';
                }
                if (entry.target.classList.contains('animate-slide-right')) {
                    entry.target.style.transform = 'translateX(0)';
                }
                if (entry.target.classList.contains('animate-zoom')) {
                    entry.target.style.transform = 'scale(1)';
                }
            }
        });
    });

    elementsToAnimate.forEach(element => {
        observer.observe(element);
    });
});
