/* =========================================
   MISBA QUADRI — Portfolio JS
   ========================================= */

// ---------- Page Loader ----------
// Hide loader on DOMContentLoaded (fast), with a hard 1.5s max cap
// so missing/slow images never trap the user on the loading screen.
function hideLoader() {
  const loader = document.querySelector('.page-loader');
  if (loader && !loader.classList.contains('hidden')) {
    loader.classList.add('hidden');
  }
}
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(hideLoader, 600);       // normal path — short fade after DOM ready
});
window.addEventListener('load', hideLoader);  // fires once all assets load too
setTimeout(hideLoader, 1500);        // hard fallback — never waits more than 1.5s

// ---------- Silence broken images (placeholder until real photos added) ----------
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', function () {
      this.style.background = '#f0e8e5';
      this.style.minHeight  = '120px';
      this.removeAttribute('src');     // stop retry loops
    });
  });
});

// ---------- Custom Cursor ----------
const cursor = document.querySelector('.cursor');
const follower = document.querySelector('.cursor-follower');
let mouseX = 0, mouseY = 0, followerX = 0, followerY = 0;

if (cursor && follower) {
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    follower.style.left = followerX + 'px';
    follower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();
  document.querySelectorAll('a, button, .gallery-item, .service-card, .filter-btn').forEach(el => {
    el.addEventListener('mouseenter', () => { cursor.classList.add('hovered'); follower.classList.add('hovered'); });
    el.addEventListener('mouseleave', () => { cursor.classList.remove('hovered'); follower.classList.remove('hovered'); });
  });
}

// ---------- Navigation ----------
const nav = document.querySelector('nav');
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');

window.addEventListener('scroll', () => {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 30);
});

if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// Set active nav link
const currentPage = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(link => {
  const href = link.getAttribute('href');
  if (href === currentPage || (currentPage === '' && href === 'index.html')) {
    link.classList.add('active');
  }
});

// ---------- Scroll Reveal ----------
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
revealEls.forEach(el => el.classList.add('animate-on-scroll'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 80);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
revealEls.forEach(el => revealObserver.observe(el));

// ---------- Skill Bar Animation ----------
const skillFills = document.querySelectorAll('.skill-fill');
if (skillFills.length) {
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animated');
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  skillFills.forEach(fill => skillObserver.observe(fill));
}

// ---------- Testimonials ----------
const testimonials = [
  { text: "Misba transformed me into the most beautiful version of myself on my wedding day. Every guest couldn't stop complimenting my look!", author: "Priya S., Bridal Client" },
  { text: "Professional, artistic, and incredibly talented. My party makeup lasted all night and looked flawless in every photo.", author: "Nadia K., Event Makeup" },
  { text: "Her understanding of different skin tones is exceptional. She gave me a look that felt like me — but elevated.", author: "Farah M., Photoshoot Client" },
  { text: "Misba has a magic touch. She listened to what I wanted and delivered beyond my expectations. Highly recommended!", author: "Sara A., Bridal Client" }
];
let currentTestimonial = 0;
const quoteEl = document.querySelector('.testimonial-quote');
const authorEl = document.querySelector('.testimonial-author');
const dots = document.querySelectorAll('.testimonial-dots button');

function showTestimonial(idx) {
  if (!quoteEl) return;
  quoteEl.style.opacity = '0';
  setTimeout(() => {
    quoteEl.textContent = `"${testimonials[idx].text}"`;
    authorEl.textContent = `— ${testimonials[idx].author}`;
    quoteEl.style.opacity = '1';
  }, 300);
  dots.forEach((d, i) => d.classList.toggle('active', i === idx));
}
if (dots.length) {
  dots.forEach((d, i) => d.addEventListener('click', () => { currentTestimonial = i; showTestimonial(i); }));
  showTestimonial(0);
  setInterval(() => {
    currentTestimonial = (currentTestimonial + 1) % testimonials.length;
    showTestimonial(currentTestimonial);
  }, 5000);
}

// ---------- Gallery Filter ----------
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;
    galleryItems.forEach(item => {
      if (filter === 'all' || item.dataset.category === filter) {
        item.style.display = '';
        setTimeout(() => item.style.opacity = '1', 10);
      } else {
        item.style.opacity = '0';
        setTimeout(() => item.style.display = 'none', 300);
      }
    });
  });
});

// ---------- Lightbox ----------
const lightbox = document.querySelector('.lightbox');
const lightboxImg = document.querySelector('.lightbox-img');
const lightboxCaption = document.querySelector('.lightbox-caption');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');
let currentLightboxIdx = 0;
let visibleItems = [];

function openLightbox(idx) {
  visibleItems = [...document.querySelectorAll('.gallery-item:not([style*="display: none"])')];
  currentLightboxIdx = idx;
  updateLightbox();
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  if (lightbox) { lightbox.classList.remove('open'); document.body.style.overflow = ''; }
}
function updateLightbox() {
  if (!lightboxImg || !visibleItems.length) return;
  const item = visibleItems[currentLightboxIdx];
  const img = item.querySelector('img');
  const title = item.querySelector('.gallery-overlay-title')?.textContent || '';
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  if (lightboxCaption) lightboxCaption.textContent = title;
}
document.querySelectorAll('.gallery-item').forEach((item, idx) => {
  item.addEventListener('click', () => {
    const allItems = [...document.querySelectorAll('.gallery-item:not([style*="display: none"])')];
    const visIdx = allItems.indexOf(item);
    openLightbox(visIdx === -1 ? 0 : visIdx);
  });
});
if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
if (lightboxPrev) lightboxPrev.addEventListener('click', () => {
  currentLightboxIdx = (currentLightboxIdx - 1 + visibleItems.length) % visibleItems.length;
  updateLightbox();
});
if (lightboxNext) lightboxNext.addEventListener('click', () => {
  currentLightboxIdx = (currentLightboxIdx + 1) % visibleItems.length;
  updateLightbox();
});
document.addEventListener('keydown', (e) => {
  if (!lightbox?.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft' && lightboxPrev) lightboxPrev.click();
  if (e.key === 'ArrowRight' && lightboxNext) lightboxNext.click();
});

// ---------- Contact Form ----------
const contactForm = document.getElementById('contactForm');
const formSuccess = document.querySelector('.form-success');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('.form-submit');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      contactForm.style.display = 'none';
      if (formSuccess) formSuccess.classList.add('show');
    }, 1500);
  });
}

// ---------- Parallax hero image ----------
const heroRight = document.querySelector('.hero-right img');
if (heroRight) {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    heroRight.style.transform = `translateY(${y * 0.15}px)`;
  });
}

// ---------- Number Counter Animation ----------
function animateCount(el, target, duration = 1500) {
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = Math.floor(start) + (el.dataset.suffix || '+');
    if (start >= target) clearInterval(timer);
  }, 16);
}
const statNums = document.querySelectorAll('.hero-stat-num[data-count]');
if (statNums.length) {
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target, parseInt(entry.target.dataset.count));
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  statNums.forEach(num => statsObserver.observe(num));
}

// =========================================
// REVIEW SYSTEM
// =========================================

const STORAGE_KEY = 'misba_reviews';

// ── Seed reviews (shown if localStorage is empty) ──
const SEED_REVIEWS = [
  { name: 'Priya S.',  rating: 5, text: "Misba transformed me into the most beautiful version of myself on my wedding day. Every guest couldn't stop complimenting my look!", date: '12 Jan 2025' },
  { name: 'Nadia K.',  rating: 5, text: 'Professional, artistic, and incredibly talented. My party makeup lasted all night and looked flawless in every photo.', date: '3 Mar 2025' },
  { name: 'Farah M.',  rating: 4, text: 'Her understanding of different skin tones is exceptional. She gave me a look that felt like me — but elevated.', date: '22 Apr 2025' },
];

// ── Helpers ──
function loadReviews() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch { return null; }
}
function saveReviews(reviews) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews)); } catch {}
}
function todayLabel() {
  return new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function starsHTML(rating) {
  return Array.from({ length: 5 }, (_, i) =>
    `<span class="${i < rating ? 'filled' : ''}">${i < rating ? '★' : '☆'}</span>`
  ).join('');
}

// ── Build a card DOM element ──
function buildCard(review, animate = false) {
  const card = document.createElement('div');
  card.className = 'review-card';
  if (!animate) { card.style.opacity = '1'; card.style.transform = 'none'; card.style.animation = 'none'; }
  card.innerHTML = `
    <div class="review-card-stars">${starsHTML(review.rating)}</div>
    <p class="review-card-text">${review.text.replace(/</g, '&lt;')}</p>
    <div class="review-card-footer">
      <span class="review-card-name">${review.name.replace(/</g, '&lt;')}</span>
      <span class="review-card-date">${review.date}</span>
    </div>`;
  return card;
}

// ── Render all cards ──
function renderReviews() {
  const grid = document.getElementById('reviewsGrid');
  if (!grid) return;
  grid.innerHTML = '';

  // On first visit, save seeds into localStorage so new reviews stack on top
  let reviews = loadReviews();
  if (!reviews) {
    reviews = [...SEED_REVIEWS];
    saveReviews(reviews);
  }

  if (!reviews.length) {
    grid.innerHTML = '<p class="reviews-empty">No reviews yet — be the first to share your experience!</p>';
    return;
  }
  // Newest first
  [...reviews].reverse().forEach(r => grid.appendChild(buildCard(r, false)));
}

// ── Star Picker interaction ──
let selectedRating = 0;
const starPicker = document.getElementById('starPicker');
if (starPicker) {
  const stars = starPicker.querySelectorAll('button');

  function paintStars(upTo) {
    stars.forEach((s, i) => s.classList.toggle('lit', i < upTo));
  }

  stars.forEach(btn => {
    btn.addEventListener('mouseenter', () => paintStars(+btn.dataset.val));
    btn.addEventListener('mouseleave', () => paintStars(selectedRating));
    btn.addEventListener('click', () => {
      selectedRating = +btn.dataset.val;
      paintStars(selectedRating);
      // Clear rating error if present
      const ratingErr = document.getElementById('err-rating');
      const ratingGrp = document.getElementById('starPicker')?.closest('.rf-group');
      if (ratingErr) ratingErr.classList.remove('visible');
      if (ratingGrp) ratingGrp.classList.remove('has-error');
    });
  });
}

// ── Form validation helper ──
function showError(inputId, errorId) {
  const input = document.getElementById(inputId);
  const err   = document.getElementById(errorId);
  const grp   = input?.closest('.rf-group');
  if (err)  err.classList.add('visible');
  if (grp)  grp.classList.add('has-error');
}
function clearError(inputId, errorId) {
  const input = document.getElementById(inputId);
  const err   = document.getElementById(errorId);
  const grp   = input?.closest('.rf-group');
  if (err)  err.classList.remove('visible');
  if (grp)  grp.classList.remove('has-error');
}

// ── Form submission ──
const reviewForm = document.getElementById('reviewForm');
if (reviewForm) {
  // Live clear errors on typing
  document.getElementById('rf-name')?.addEventListener('input',  () => clearError('rf-name',  'err-name'));
  document.getElementById('rf-text')?.addEventListener('input',  () => clearError('rf-text',  'err-text'));

  reviewForm.addEventListener('submit', e => {
    e.preventDefault();
    const nameVal = document.getElementById('rf-name')?.value.trim();
    const textVal = document.getElementById('rf-text')?.value.trim();
    let valid = true;

    if (!nameVal) { showError('rf-name', 'err-name'); valid = false; } else clearError('rf-name', 'err-name');
    if (!selectedRating) {
      const ratingErr = document.getElementById('err-rating');
      const ratingGrp = document.getElementById('starPicker')?.closest('.rf-group');
      if (ratingErr) ratingErr.classList.add('visible');
      if (ratingGrp) ratingGrp.classList.add('has-error');
      valid = false;
    }
    if (!textVal) { showError('rf-text', 'err-text'); valid = false; } else clearError('rf-text', 'err-text');
    if (!valid) return;

    // Build review object
    const newReview = { name: nameVal, rating: selectedRating, text: textVal, date: todayLabel() };

    // Persist — always load current saved list and append
    const current = loadReviews() || [...SEED_REVIEWS];
    current.push(newReview);
    saveReviews(current);

    // Re-render the full grid (newest first) so new card appears at top
    renderReviews();

    // Scroll new top card into view smoothly
    const grid = document.getElementById('reviewsGrid');
    setTimeout(() => grid?.firstElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 80);

    // Reset form
    reviewForm.reset();
    selectedRating = 0;
    starPicker?.querySelectorAll('button').forEach(s => s.classList.remove('lit'));
  });
}

// ── Init on page load ──
renderReviews();