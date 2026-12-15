/* =========================================
   SERVICE STACK — services as a deck of 3D cards (services.html)
   -----------------------------------------
   As you scroll through the section it stays on screen and the services flip past one by one: the card in front
   shows the photo, the ones above and below are tipped back so you see their backs, like a stack of cards turning
   over. The text beside it follows the card in front. Page scrolling drives it, so it never traps the wheel or a
   swipe; when the last card has turned the page simply carries on.

   The services themselves are written in services.html, one <article class="stack-item"> each (title, price,
   description, what's included, button; data-photo is the card's photo and data-y where to centre it). This script
   turns that list into the cards. The list stays in the page, hidden from view, for search engines and screen
   readers; without JavaScript it shows as an ordinary list.
   ========================================= */

(function () {
  const smooth = t => t * t * (3 - 2 * t);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function init() {
    const anchor = document.querySelector('[data-service-stack]');
    if (!anchor) return;
    const source = anchor.querySelector('.stack-source');
    const rows = [...anchor.querySelectorAll('.stack-item[id]')];
    if (!source || rows.length < 2) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const services = rows.map((row, i) => ({
      id: row.id,
      n: String(i + 1).padStart(2, '0'),
      title: row.querySelector('h2').textContent.trim(),
      price: row.querySelector('.service-price').innerHTML,
      text: (row.querySelector('p:not(.service-price)') || { textContent: '' }).textContent.trim(),
      includes: row.querySelector('.includes') ? row.querySelector('.includes').innerHTML : '',
      cta: row.querySelector('.btn'),
      src: row.dataset.photo || '',
      y: row.dataset.y || '30%',
    }));
    const count = services.length;

    // ---- Build ----
    // The written list stays for search engines and screen readers; the cards and the text beside them are for the eye.
    source.classList.add('sr-only');
    // Its links can't be seen, so keep them out of the Tab order: the visible button beside the cards is the one to use.
    source.querySelectorAll('a, button').forEach(el => { el.tabIndex = -1; });
    anchor.insertAdjacentHTML('afterbegin', `
      <div class="stack-sticky">
        <div class="container stack-layout">
          <div class="stack-copy">
            <p class="stack-count" aria-hidden="true"><span data-k="n"></span> / ${String(count).padStart(2, '0')}</p>
            <p class="stack-title" aria-hidden="true" data-k="title"></p>
            <p class="service-price" aria-hidden="true" data-k="price"></p>
            <p class="stack-text" aria-hidden="true" data-k="text"></p>
            <ul class="includes stack-includes" aria-hidden="true" data-k="includes"></ul>
            <div class="stack-actions">
              <a class="btn" data-k="cta" href="#"></a>
            </div>
            <ol class="stack-nav" aria-hidden="true"></ol>
          </div>
          <div class="stack-stage" aria-hidden="true">
            <div class="stack-pivot"></div>
          </div>
        </div>
      </div>`);
    const copy = anchor.querySelector('.stack-copy');
    const field = k => copy.querySelector(`[data-k="${k}"]`);
    const stage = anchor.querySelector('.stack-stage');
    const pivot = anchor.querySelector('.stack-pivot');
    const nav = anchor.querySelector('.stack-nav');

    const LAYERS = [-1.5, -0.75, 0, 0.75, 1.5]; // a little thickness, so the edge shows as a card turns
    const cards = services.map((s, i) => {
      const card = document.createElement('div');
      card.className = 'stack-card';
      LAYERS.forEach((z, k) => {
        const layer = document.createElement('div');
        const front = k === LAYERS.length - 1;
        const back = k === 0;
        layer.className = `stack-layer${front ? ' is-front' : back ? ' is-back' : ''}`;
        layer.style.transform = `translateZ(${z}px)${back ? ' rotateX(180deg)' : ''}`;
        if (front || back) {
          const img = document.createElement('img');
          img.src = s.src;
          img.alt = '';
          img.decoding = 'async';
          img.loading = i < 3 ? 'eager' : 'lazy';
          img.style.objectPosition = `center ${s.y}`;
          layer.appendChild(img);
          const label = document.createElement('div');
          label.className = 'stack-label';
          label.innerHTML = `<span class="stack-label-n">${s.n}</span><strong></strong><span class="stack-label-price"></span>`;
          label.querySelector('strong').textContent = s.title;
          label.querySelector('.stack-label-price').innerHTML = s.price;
          layer.appendChild(label);
        }
        card.appendChild(layer);
      });
      card.addEventListener('click', () => { if (Math.round(progress) !== i) scrollToCard(i); });
      pivot.appendChild(card);

      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = s.title;
      b.tabIndex = -1;
      b.addEventListener('click', () => scrollToCard(i));
      li.appendChild(b);
      nav.appendChild(li);
      return card;
    });

    // ---- Scroll position -> which card is in front ----
    const STEP = 0.75; // screen heights of scrolling per card
    const setHeight = () => { anchor.style.height = `${(count - 1) * STEP * 100 + 100}svh`; };
    setHeight();
    const sectionTop = () => anchor.getBoundingClientRect().top + window.scrollY;
    const scrollRange = () => anchor.offsetHeight - window.innerHeight;
    const rawProgress = () => {
      const t = clamp((window.scrollY - sectionTop()) / Math.max(1, scrollRange()), 0, 1) * (count - 1);
      // Linger on each card, then turn to the next: the middle of each step does the turning.
      const i = Math.floor(t);
      return Math.min(count - 1, i + smooth(clamp((t - i - 0.2) / 0.6, 0, 1)));
    };
    const scrollToCard = i => {
      window.scrollTo({ top: sectionTop() + (i / Math.max(1, count - 1)) * scrollRange() + 2, behavior: reduced ? 'auto' : 'smooth' });
    };

    // ---- Text beside the deck ----
    let shown = -1;
    function showCopy(i) {
      if (i === shown) return;
      shown = i;
      const s = services[i];
      copy.classList.remove('swap');
      void copy.offsetWidth;
      copy.classList.add('swap');
      field('n').textContent = s.n;
      field('title').textContent = s.title;
      field('price').innerHTML = s.price;
      field('text').textContent = s.text;
      field('includes').innerHTML = s.includes;
      const cta = field('cta');
      if (s.cta) { cta.href = s.cta.getAttribute('href'); cta.textContent = s.cta.textContent.trim(); cta.hidden = false; }
      else cta.hidden = true;
      [...nav.children].forEach((li, k) => li.classList.toggle('is-active', k === i));
    }

    // ---- Sizes ----
    let cardW = 0, cardH = 0, H = 0;
    function layout() {
      const w = stage.clientWidth;
      H = stage.clientHeight;
      cardW = w < 600
        // phones: the front card is drawn ~1.4x nearer, so this fills about 85% of the width
        ? Math.round(clamp(Math.min(w * 0.6, H * 0.5), 180, 340))
        : Math.round(clamp(Math.min(w * 0.9, (w * 0.16 + 200) * clamp(H / 800, 0.7, 1)), 220, 440));
      cardH = Math.round(cardW / 1.5);
      pivot.style.width = `${cardW}px`;
      pivot.style.height = `${cardH}px`;
    }

    // ---- Draw: the same turning path as a stack of cards ----
    let progress = rawProgress();
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const D = 1350;
    function place(card, offset) {
      // offset > 0: cards still to come wait below; offset < 0: cards already seen tip away above.
      const a = Math.abs(offset), sign = Math.sign(offset), gap = 34, peek = -40;
      if (a > 3) { card.style.visibility = 'hidden'; return; }
      card.style.visibility = 'visible';
      let y, z, rot;
      if (a <= 1) {
        const e = smooth(a);
        y = e * (cardH + gap); z = 400 + e * (220 - 400); rot = e * 132;
      } else if (a <= 2) {
        const e = smooth(a - 1);
        const yEnd = (H / 2 - peek) / (D / (D + 60)) - cardH / 2;
        y = (cardH + gap) + e * (yEnd - (cardH + gap)); z = 220 + e * (-60 - 220); rot = 132 + e * 43;
      } else {
        const e = smooth(Math.min(a - 2, 1));
        const y2 = (H / 2 - peek) / (D / (D + 60)) - cardH / 2;
        const y3 = (H / 2 + 100) / (D / (D + 250)) + cardH / 2;
        y = y2 + e * (y3 - y2); z = -60 + e * (-250 + 60); rot = 175 + e * 20;
      }
      const centre = Math.max(0, 1 - a);
      const tiltX = -mouse.y * 10 * centre, tiltY = mouse.x * 13 * centre;
      card.style.zIndex = String(Math.round(z));
      card.style.transform =
        `translateY(${(sign * y).toFixed(2)}px) translateZ(${z.toFixed(2)}px) ` +
        `rotateX(${(sign * rot + tiltX).toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(-3deg)`;
      card.classList.toggle('is-front', a < 0.5);
    }

    let raf = 0, visible = false;
    function frame() {
      const target = rawProgress();
      progress += (target - progress) * (reduced ? 1 : 0.14);
      if (Math.abs(target - progress) < 1e-4) progress = target;
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      cards.forEach((card, i) => place(card, i - progress));
      showCopy(clamp(Math.round(progress), 0, count - 1));
      const settled = progress === target && Math.abs(mouse.tx - mouse.x) < 1e-3 && Math.abs(mouse.ty - mouse.y) < 1e-3;
      raf = visible && !settled ? requestAnimationFrame(frame) : 0;
    }
    const wake = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(anchor);
    window.addEventListener('scroll', wake, { passive: true });
    if (!reduced && matchMedia('(hover: hover)').matches) {
      window.addEventListener('mousemove', e => {
        if (!visible) return;
        mouse.tx = clamp((e.clientX - innerWidth / 2) / (innerWidth / 2), -1, 1);
        mouse.ty = clamp((e.clientY - innerHeight / 2) / (innerHeight / 2), -1, 1);
        wake();
      }, { passive: true });
    }
    new ResizeObserver(() => { layout(); wake(); }).observe(stage);

    layout();
    showCopy(0);
    // A link straight to one service (services.html#party) lands on its card.
    const fromHash = services.findIndex(s => `#${s.id}` === location.hash);
    if (fromHash > 0) {
      window.scrollTo({ top: sectionTop() + (fromHash / Math.max(1, count - 1)) * scrollRange() + 2, behavior: 'instant' });
      progress = rawProgress();
    }
    cards.forEach((card, i) => place(card, i - progress));
    anchor.classList.add('is-ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
