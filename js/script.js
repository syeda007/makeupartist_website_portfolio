/* =========================================
   MISBA QUADRI — Portfolio JS
   Photos live in js/gallery.js
   ========================================= */

const WHATSAPP_NUMBER = '919390551400';
const EMAIL = 'smjuquadri@gmail.com';

// ---------- Navigation ----------
const nav = document.querySelector('.site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');

function onScroll() {
  if (nav) nav.classList.toggle('scrolled', window.scrollY > 10);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  mobileMenu.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
if (menuToggle && mobileMenu) {
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
}

// ---------- Reveal on scroll ----------
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => revealObserver.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('visible'));
}

// ---------- Gallery ----------
const thumbSrc = item => `images/work/thumbs/${item.file}.jpg`;
const fullSrc  = item => `images/work/${item.file}.jpg`;

function buildWorkItem(item, index, onOpen) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'work-item';
  btn.setAttribute('aria-label', `Open photo: ${item.title}`);

  const img = document.createElement('img');
  img.src = thumbSrc(item);
  img.alt = item.alt;
  img.loading = index < 6 ? 'eager' : 'lazy';
  img.decoding = 'async';
  if (item.size) { img.width = item.size[0]; img.height = item.size[1]; }

  const cap = document.createElement('span');
  cap.className = 'cap';
  cap.innerHTML = '<span></span><small></small>';
  cap.firstChild.textContent = item.title;
  cap.lastChild.textContent = CATEGORIES[item.category] || '';

  btn.append(img, cap);
  btn.addEventListener('click', () => onOpen(index));
  addTilt(btn);
  return btn;
}

// Photos lean toward the mouse with a soft shine (mouse/trackpad only, and not with reduced motion).
const canTilt = matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches;
function addTilt(el) {
  if (!canTilt) return;
  el.addEventListener('pointermove', e => {
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width;
    const y = (e.clientY - b.top) / b.height;
    el.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${((0.5 - y) * 9).toFixed(2)}deg`);
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    el.classList.add('tilting');
  });
  el.addEventListener('pointerleave', () => {
    el.classList.remove('tilting');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  });
}

// Lightbox (shared by home + portfolio)
const lightbox = (() => {
  const el = document.createElement('div');
  el.className = 'lightbox';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Photo viewer');
  el.innerHTML = `
    <button class="lightbox-close" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    <button class="lightbox-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 5l-7 7 7 7"/></svg></button>
    <figure><img alt="" /></figure>
    <button class="lightbox-next" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5l7 7-7 7"/></svg></button>
    <div class="lightbox-caption"><span></span><span></span></div>`;
  document.body.appendChild(el);

  const img = el.querySelector('img');
  const [title, counter] = el.querySelectorAll('.lightbox-caption span');
  let items = [], current = 0, lastFocus = null;

  function show(i) {
    current = (i + items.length) % items.length;
    const item = items[current];
    img.src = fullSrc(item);
    img.alt = item.alt;
    img.classList.remove('swap');
    void img.offsetWidth; // restart the cross-fade
    img.classList.add('swap');
    title.textContent = item.title;
    counter.textContent = `${current + 1} / ${items.length}`;
    // Preload neighbours so next/prev feel instant
    [current + 1, current - 1].forEach(n => { new Image().src = fullSrc(items[(n + items.length) % items.length]); });
  }
  function open(list, i) {
    items = list;
    lastFocus = document.activeElement;
    show(i);
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
    el.querySelector('.lightbox-close').focus();
  }
  function close() {
    el.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  el.querySelector('.lightbox-close').addEventListener('click', close);
  el.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
  el.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
  el.addEventListener('click', e => { if (e.target === el || e.target.tagName === 'FIGURE') close(); });
  document.addEventListener('keydown', e => {
    if (!el.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });

  // Swipe on phones
  let touchX = null;
  el.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  el.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  return { open };
})();

function renderGallery(container, list) {
  container.innerHTML = '';
  list.forEach((item, i) => {
    const el = buildWorkItem(item, i, idx => lightbox.open(list, idx));
    // Photos float in one after another
    el.classList.add('enter');
    el.style.setProperty('--i', i);
    el.addEventListener('animationend', () => el.classList.remove('enter'), { once: true });
    container.appendChild(el);
  });
}

// Fanned card decks: data-carousel="showcase" follows the portfolio filter, or name a category (e.g. "bridal").
const lightboxOpen = () => document.querySelector('.lightbox.open') !== null;
const toCards = list => list.map(item => ({ src: thumbSrc(item), title: item.title, alt: item.alt }));
function makeDeck(el, list, label) {
  if (typeof createCardCarousel !== 'function' || !list.length) return null;
  return createCardCarousel(el, toCards(list), {
    label,
    start: Math.min(2, list.length - 1),
    isPaused: lightboxOpen,
    onOpen: i => lightbox.open(deckLists.get(el), i),
  });
}
const deckLists = new Map();

if (typeof GALLERY !== 'undefined') {
  // Home: selected work. The moving arc strip where the browser can run it, otherwise the photo grid.
  document.querySelectorAll('[data-gallery="featured"]').forEach(el => {
    const featured = GALLERY.filter(item => item.featured);
    const showGrid = () => {
      el.classList.remove('arc-stage');
      el.classList.add('work-grid');
      el.removeAttribute('tabindex');
      el.removeAttribute('role');
      el.removeAttribute('aria-label');
      renderGallery(el, featured);
    };
    const arc = el.dataset.arc !== undefined && typeof createArcGallery === 'function';
    if (!arc) { showGrid(); return; }

    el.classList.remove('work-grid');
    el.classList.add('arc-stage');
    el.innerHTML = '';
    el.tabIndex = 0;
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', 'Selected work. Drag, swipe or use the arrow keys to browse; press Enter to open a photo.');
    const cursor = document.createElement('span');
    cursor.textContent = 'View';
    const list = document.createElement('ul');
    list.className = 'sr-only';
    featured.forEach((item, i) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${item.title}: ${item.alt}`;
      b.addEventListener('click', () => lightbox.open(featured, i));
      li.appendChild(b);
      list.appendChild(li);
    });
    el.appendChild(list);

    const instance = createArcGallery(el, featured.map(item => ({
      image: fullSrc(item),
      title: item.title,
      caption: CATEGORIES[item.category] || '',
    })), {
      cursor,
      onOpen: i => lightbox.open(featured, i),
      onFail: showGrid,
      isPaused: () => document.querySelector('.lightbox.open') !== null,
    });
    if (!instance) showGrid();
  });

  // Category photo counts (home tiles, portfolio filters)
  document.querySelectorAll('[data-count]').forEach(el => {
    const cat = el.dataset.count;
    el.textContent = cat === 'all' ? GALLERY.length : GALLERY.filter(item => item.category === cat).length;
  });
  document.querySelectorAll('[data-total]').forEach(el => { el.textContent = GALLERY.length; });

  // Category decks (About page)
  document.querySelectorAll('[data-carousel]:not([data-carousel="showcase"])').forEach(el => {
    const list = GALLERY.filter(item => item.category === el.dataset.carousel);
    deckLists.set(el, list);
    makeDeck(el, list, `${CATEGORIES[el.dataset.carousel] || 'Photo'} looks`);
  });

  // Portfolio: a deck at the top that follows the filter
  const showcaseEl = document.querySelector('[data-carousel="showcase"]');
  let showcase = null;

  // Portfolio: full gallery with filters
  const fullGallery = document.querySelector('[data-gallery="all"]');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const countLabel = document.querySelector('.gallery-count');

  function applyFilter(cat) {
    if (!CATEGORIES[cat]) cat = 'all';
    const list = cat === 'all' ? GALLERY : GALLERY.filter(item => item.category === cat);
    renderGallery(fullGallery, list);
    if (showcaseEl) {
      deckLists.set(showcaseEl, list);
      const start = Math.min(2, list.length - 1);
      if (showcase) showcase.update(toCards(list), start);
      else showcase = makeDeck(showcaseEl, list, 'Portfolio highlights');
    }
    filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === cat)));
    if (countLabel) {
      countLabel.textContent = cat === 'all'
        ? `Showing all ${list.length} looks`
        : `Showing ${list.length} ${CATEGORIES[cat].toLowerCase()} looks`;
    }
  }

  if (fullGallery) {
    filterBtns.forEach(btn => btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      history.replaceState(null, '', cat === 'all' ? location.pathname : `#${cat}`);
      applyFilter(cat);
    }));
    window.addEventListener('hashchange', () => applyFilter(location.hash.slice(1)));
    applyFilter(location.hash.slice(1));
  }
}

// ---------- Enquiry form -> WhatsApp ----------
const enquiryForm = document.getElementById('enquiryForm');

function enquiryText(form) {
  const data = new FormData(form);
  const lines = [`Hi Misba, I'd like to book makeup.`, ''];
  const add = (label, key) => { const v = (data.get(key) || '').toString().trim(); if (v) lines.push(`${label}: ${v}`); };
  add('Name', 'name');
  add('Service', 'service');
  add('Event date', 'date');
  add('Location', 'location');
  add('People needing makeup', 'people');
  const msg = (data.get('message') || '').toString().trim();
  if (msg) lines.push('', msg);
  return lines.join('\n');
}

if (enquiryForm) {
  const nameField = enquiryForm.querySelector('[name="name"]');
  const nameWrap = nameField.closest('.field');
  nameField.addEventListener('input', () => nameWrap.classList.remove('invalid'));

  enquiryForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!nameField.value.trim()) {
      nameWrap.classList.add('invalid');
      nameField.focus();
      return;
    }
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(enquiryText(enquiryForm))}`;
    window.open(url, '_blank', 'noopener');
  });

  const emailLink = document.getElementById('enquiryEmail');
  if (emailLink) {
    emailLink.addEventListener('click', e => {
      e.preventDefault();
      if (!nameField.value.trim()) { nameWrap.classList.add('invalid'); nameField.focus(); return; }
      location.href = `mailto:${EMAIL}?subject=${encodeURIComponent('Makeup booking enquiry')}&body=${encodeURIComponent(enquiryText(enquiryForm))}`;
    });
  }

  // Pre-select service from links like contact.html?service=Bridal%20makeup
  const preset = new URLSearchParams(location.search).get('service');
  const select = enquiryForm.querySelector('[name="service"]');
  if (preset && select) {
    const match = [...select.options].find(o => o.value.toLowerCase() === preset.toLowerCase());
    if (match) select.value = match.value;
  }
}

// ---------- Footer year ----------
document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
