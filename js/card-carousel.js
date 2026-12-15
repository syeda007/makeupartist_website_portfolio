/* =========================================
   CARD CAROUSEL — a fanned deck of photo cards
   -----------------------------------------
   The cards sit in a gently tilted row with one in front. It slides on by itself every few seconds; hover it (or
   touch it on a phone) and the deck fans out. Click a card to bring it to the front, click the front card to open
   it full size. Arrows, dots, swiping and the arrow keys all work too.

   const deck = createCardCarousel(element, items, options)
     items:   [{ src, title, alt }]
     options: interval (ms between slides, 0 for none), start (first card in front), onOpen(index), isPaused()
     deck.update(items) swaps in a new set of photos (used by the portfolio filters).
   ========================================= */

(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ICON = {
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  };
  const MAX_DOTS = 12;

  function createCardCarousel(root, items, options = {}) {
    const o = Object.assign({ interval: 3200, start: 0, onOpen: null, isPaused: null, label: 'Photo carousel' }, options);
    let list = items;
    let active = Math.min(Math.max(0, o.start), Math.max(0, items.length - 1));
    let fanned = false;
    let hovering = false;
    let focused = false;
    let visible = false;
    let holdUntil = 0;
    let timer = 0;
    let touchFanTimer = 0;

    root.classList.add('cc');
    root.innerHTML = '';
    root.tabIndex = 0;
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carousel');
    root.setAttribute('aria-label', o.label);

    const viewport = document.createElement('div');
    viewport.className = 'cc-viewport';
    const track = document.createElement('div');
    track.className = 'cc-track';
    viewport.appendChild(track);

    const controls = document.createElement('div');
    controls.className = 'cc-controls';
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'cc-arrow';
    prevBtn.setAttribute('aria-label', 'Previous photo');
    prevBtn.innerHTML = ICON.prev;
    const dots = document.createElement('div');
    dots.className = 'cc-dots';
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'cc-arrow';
    nextBtn.setAttribute('aria-label', 'Next photo');
    nextBtn.innerHTML = ICON.next;
    controls.append(prevBtn, dots, nextBtn);

    const status = document.createElement('p');
    status.className = 'sr-only';
    status.setAttribute('aria-live', 'polite');

    root.append(viewport, controls, status);

    let slides = [];

    function build() {
      track.innerHTML = '';
      dots.innerHTML = '';
      slides = list.map((item, i) => {
        const slide = document.createElement('div');
        slide.className = 'cc-slide';
        const title = document.createElement('span');
        title.className = 'cc-title';
        title.textContent = item.title;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'cc-card';
        card.tabIndex = -1;
        card.setAttribute('aria-label', `${item.title}. ${item.alt || ''}`);
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = '';
        img.loading = Math.abs(i - active) < 4 ? 'eager' : 'lazy';
        img.decoding = 'async';
        img.draggable = false;
        card.appendChild(img);
        card.addEventListener('click', e => {
          if (swiped) return;
          e.stopPropagation();
          if (i === active) { if (o.onOpen) o.onOpen(i); }
          else go(i);
          hold();
        });
        slide.append(title, card);
        track.appendChild(slide);
        return slide;
      });
      if (list.length <= MAX_DOTS) {
        list.forEach((_, i) => {
          const d = document.createElement('button');
          d.type = 'button';
          d.className = 'cc-dot';
          d.setAttribute('aria-label', `Show photo ${i + 1}`);
          d.addEventListener('click', () => { go(i); hold(); });
          dots.appendChild(d);
        });
      } else {
        dots.classList.add('cc-counter');
      }
      controls.hidden = list.length < 2;
      render();
    }

    function render() {
      const n = list.length;
      const w = slides[0] ? slides[0].offsetWidth : 0;
      track.style.transform = `translate3d(${(-(active + 0.5) * w).toFixed(1)}px, 0, 0)`;
      slides.forEach((slide, i) => {
        const diff = i - active;
        const on = diff === 0;
        const rotate = fanned ? diff * 18 : diff * 5;
        const scale = on ? 1.05 : fanned ? 0.68 : 0.8;
        const y = fanned ? diff * 22 : 0;
        slide.style.transform = `translate3d(0, ${y}px, 0) rotate(${rotate}deg) scale(${scale})`;
        slide.style.zIndex = String(100 - Math.abs(diff));
        slide.style.opacity = Math.abs(diff) > 4 ? '0' : '1';
        slide.classList.toggle('is-active', on);
        slide.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      if (dots.classList.contains('cc-counter')) {
        dots.textContent = n ? `${active + 1} / ${n}` : '';
      } else {
        [...dots.children].forEach((d, i) => {
          d.classList.toggle('is-active', i === active);
          d.setAttribute('aria-current', i === active ? 'true' : 'false');
        });
      }
      prevBtn.disabled = n < 2;
      nextBtn.disabled = n < 2;
      if (list[active]) status.textContent = `${list[active].title}, photo ${active + 1} of ${n}`;
    }

    function go(i) {
      const n = list.length;
      if (!n) return;
      active = ((i % n) + n) % n;
      // Warm up the photos about to come into view.
      for (let k = active - 3; k <= active + 3; k++) {
        const s = slides[((k % n) + n) % n];
        if (s) s.querySelector('img').loading = 'eager';
      }
      render();
    }

    // ---- Auto-slide ----
    const hold = (ms = 4500) => { holdUntil = performance.now() + ms; };
    const paused = () => !o.interval || reduced || !visible || hovering || focused || document.hidden ||
      performance.now() < holdUntil || (o.isPaused && o.isPaused()) || list.length < 2;
    function tick() {
      if (!paused()) go(active + 1);
      timer = window.setTimeout(tick, o.interval || 3200);
    }

    // ---- Fanning: hover with a mouse, or for a moment after touching it ----
    const setFan = on => { if (fanned !== on) { fanned = on; render(); } };
    root.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { hovering = true; setFan(true); } });
    root.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { hovering = false; setFan(false); } });

    // ---- Swipe ----
    let startX = null, startY = 0, swiped = false;
    viewport.addEventListener('pointerdown', e => {
      startX = e.clientX; startY = e.clientY; swiped = false;
      if (e.pointerType === 'touch') {
        setFan(true);
        clearTimeout(touchFanTimer);
      }
    });
    viewport.addEventListener('pointerup', e => {
      if (startX === null) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        swiped = true;
        go(active + (dx < 0 ? 1 : -1));
        hold();
        setTimeout(() => { swiped = false; }, 0);
      }
      startX = null;
      if (e.pointerType === 'touch') touchFanTimer = setTimeout(() => setFan(false), 1600);
    });
    viewport.addEventListener('pointercancel', () => {
      startX = null;
      touchFanTimer = setTimeout(() => setFan(false), 1600);
    });

    prevBtn.addEventListener('click', () => { go(active - 1); hold(); });
    nextBtn.addEventListener('click', () => { go(active + 1); hold(); });
    root.addEventListener('keydown', e => {
      if (e.target !== root) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
      else if ((e.key === 'Enter' || e.key === ' ') && o.onOpen) { e.preventDefault(); o.onOpen(active); }
    });
    root.addEventListener('focusin', () => { focused = true; });
    root.addEventListener('focusout', () => { focused = root.contains(document.activeElement); });

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 });
    io.observe(root);
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        // Re-centre without animating, so resizing never makes the deck swing.
        root.classList.add('cc-instant');
        render();
        requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('cc-instant')));
      }, 60);
    });
    ro.observe(root);

    root.classList.add('cc-instant');
    build();
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('cc-instant')));
    timer = window.setTimeout(tick, o.interval || 3200);

    return {
      update(newItems, start = 0) {
        list = newItems;
        active = Math.min(Math.max(0, start), Math.max(0, list.length - 1));
        root.classList.add('cc-instant');
        build();
        root.classList.remove('cc-swap');
        void root.offsetWidth; // restart the fade-in
        root.classList.add('cc-swap');
        requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('cc-instant')));
      },
      destroy() {
        clearTimeout(timer);
        clearTimeout(touchFanTimer);
        io.disconnect();
        ro.disconnect();
        root.innerHTML = '';
      },
    };
  }

  window.createCardCarousel = createCardCarousel;
})();
