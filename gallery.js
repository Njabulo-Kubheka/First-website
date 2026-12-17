// Tells the stylesheet that JavaScript is running (photos then fade in as you scroll)
document.documentElement.classList.add('js');

let slideIndex = 1;

function openModal() {
    const modal = document.getElementById('myModal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('myModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function plusSlides(n) {
    showSlides(slideIndex += n);
}

function currentSlide(n) {
    showSlides(slideIndex = n);
}

function showSlides(n) {
    const slides = document.getElementsByClassName('mySlides');
    if (slides.length === 0) return;

    if (n > slides.length) { slideIndex = 1; }
    if (n < 1) { slideIndex = slides.length; }

    for (let i = 0; i < slides.length; i++) {
        slides[i].style.display = 'none';
    }

    const slide = slides[slideIndex - 1];
    const img = slide.querySelector('img');

    // Load the big photo only when it is first shown, to save data
    if (!img.getAttribute('src')) {
        img.setAttribute('src', img.getAttribute('data-src'));
    }

    slide.style.display = 'flex';

    const counter = document.querySelector('.modal-counter');
    if (counter) {
        counter.textContent = slideIndex + ' / ' + slides.length;
    }
}

document.addEventListener('DOMContentLoaded', function () {
    const modal = document.getElementById('myModal');
    const content = modal.querySelector('.modal-content');
    const cards = document.querySelectorAll('.gallery-card');

    // Build the popup from the photos on the page, so the two can never get out of step
    cards.forEach(function (card, index) {
        const thumb = card.querySelector('img');

        const slide = document.createElement('div');
        slide.className = 'mySlides';

        const big = document.createElement('img');
        big.setAttribute('data-src', thumb.getAttribute('src'));
        big.alt = thumb.alt;

        slide.appendChild(big);
        content.appendChild(slide);

        card.addEventListener('click', function () {
            openModal();
            currentSlide(index + 1);
        });
    });

    // Click the dark area to close
    modal.addEventListener('click', function (e) {
        if (e.target === modal) closeModal();
    });

    // Keyboard: Escape closes, arrows move between photos
    document.addEventListener('keydown', function (e) {
        if (!modal.classList.contains('open')) return;
        if (e.key === 'Escape') closeModal();
        if (e.key === 'ArrowLeft') plusSlides(-1);
        if (e.key === 'ArrowRight') plusSlides(1);
    });

    // Swipe left or right on a phone
    let touchStartX = 0;
    content.addEventListener('touchstart', function (e) {
        touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    content.addEventListener('touchend', function (e) {
        const distance = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(distance) > 50) plusSlides(distance < 0 ? 1 : -1);
    }, { passive: true });

    // Photos fade in as they come into view
    const items = document.querySelectorAll('.gallery-item');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        items.forEach(function (item) { observer.observe(item); });
    } else {
        items.forEach(function (item) { item.classList.add('visible'); });
    }

    // Back to top button
    const toTop = document.querySelector('.to-top');
    if (toTop) {
        window.addEventListener('scroll', function () {
            toTop.classList.toggle('show', window.scrollY > 600);
        });
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
});
