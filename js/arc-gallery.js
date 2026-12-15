/* =========================================
   ARC GALLERY — the moving "Selected work" strip on the home page
   -----------------------------------------
   An endless WebGL strip of photos. Scrolling past it, dragging it or swiping it makes it glide; the faster it
   moves, the more the photo in the middle swells toward you and the colours split a little. When it stops it eases
   flat again. Clicking a photo opens it full size.

   createArcGallery(element, items, options) returns null when the browser can't run it (no WebGL2), so the caller
   can show the ordinary photo grid instead. options.onFail is called if it breaks after starting (for example when
   the page is opened straight from disk, where browsers block WebGL from reading the photos).
   ========================================= */

(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uView;
uniform vec2 uCenter;
uniform vec2 uSize;
uniform float uBend;
uniform float uDist;
uniform float uReveal;
out vec2 vUv;
out float vBack;
void main() {
  vec2 p = uCenter + aPos * uSize + vec2(0.0, (1.0 - uReveal) * uSize.y * 0.22);
  float nx = p.x / (uView.x * 0.5);
  float g = exp(-pow(nx / 0.5, 2.0));
  float z = uBend * uDist * (0.2 * g - 0.1);
  float s = uDist / (uDist - z);
  gl_Position = vec4(p.x * s / (uView.x * 0.5), -p.y * s / (uView.y * 0.5), 0.0, 1.0);
  vUv = aPos + 0.5;
  vBack = clamp(-z / (uDist * 0.2), 0.0, 1.0);
}`;

  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uText;
uniform sampler2D uPhoto;
uniform vec2 uSize;
uniform vec4 uImg;
uniform float uRadius;
uniform float uPhotoAspect;
uniform float uPar;
uniform float uSplit;
uniform float uReveal;
uniform float uZoom;
in vec2 vUv;
in float vBack;
out vec4 o;

vec2 photoUv(vec2 local) {
  float rect = uImg.z / uImg.w;
  vec2 fit = rect > uPhotoAspect ? vec2(1.0, uPhotoAspect / rect) : vec2(rect / uPhotoAspect, 1.0);
  fit /= uZoom;
  return (local - 0.5) * fit + 0.5 + vec2(uPar * (1.0 - fit.x) * 0.5, 0.0);
}

void main() {
  float edge = 1.0 - uReveal * 1.12;
  float shown = smoothstep(edge - 0.06, edge + 0.06, vUv.y);
  if (shown <= 0.0) discard;
  vec2 split = vec2(uSplit, 0.0);

  vec4 tc = texture(uText, vUv);
  vec4 text = vec4(texture(uText, vUv + split).r, tc.g, texture(uText, vUv - split).b, tc.a);
  text.a = max(text.a, max(text.r, text.b));

  vec2 px = vUv * uSize;
  vec2 hs = uImg.zw * 0.5;
  vec2 q = abs(px - (uImg.xy + hs)) - hs + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float inside = 1.0 - smoothstep(-0.75, 0.75, d);
  vec2 local = (px - uImg.xy) / uImg.zw;
  vec2 puv = photoUv(local);
  vec3 photo = vec3(texture(uPhoto, puv + split * 1.4).r, texture(uPhoto, puv).g, texture(uPhoto, puv - split * 1.4).b);

  vec4 col = vec4(photo, 1.0) * inside + text * (1.0 - inside);
  col.rgb *= 1.0 - vBack * 0.3;
  o = col * shown;
}`;

  /**
   * items:   [{ image, title, caption }]
   * options: curve, split, parallax (0 turns each off), ratio (photo width / height), zoom (how much extra photo is
   *          kept for the parallax drift), accent / ink (title / caption colours), titleFont / captionFont (CSS font
   *          shorthand without the size, e.g. "italic 400 'Cormorant Garamond'"), radius, cursor (an element that
   *          follows the pointer over a photo), onOpen(index), onFail()
   */
  function createArcGallery(pane, items, options = {}) {
    const o = Object.assign({
      curve: 1, split: 1, parallax: 1, ratio: 0.64, zoom: 1.06, radius: 4,
      accent: '#1e1b19', ink: '#6c645e',
      titleFont: "italic 400 'Cormorant Garamond', Georgia, serif",
      captionFont: "400 'Jost', system-ui, sans-serif",
      cursor: null, onOpen: null, onFail: null,
      // Slides by itself at this many photos per second; pauses while someone hovers, drags or isPaused() is true.
      autoplay: 0.22, isPaused: null,
    }, options);

    const el = document.createElement('canvas');
    el.className = 'arc-canvas';
    el.setAttribute('aria-hidden', 'true');
    const gl = el.getContext('webgl2', { premultipliedAlpha: true, antialias: true });
    if (!gl || !items.length) return null;
    pane.appendChild(el);

    const dot = o.cursor;
    if (dot) { dot.classList.add('arc-cursor'); dot.setAttribute('aria-hidden', 'true'); pane.appendChild(dot); }

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = items.length;
    let disposed = false;

    const fail = () => {
      if (disposed) return;
      destroy();
      if (o.onFail) o.onFail();
    };

    // ---- Program and one finely divided plane shared by every panel, so it can bend smoothly ----
    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn('ArcGallery shader:', gl.getShaderInfoLog(s));
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VERT);
    const fs = shader(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { el.remove(); if (dot) dot.remove(); return null; }

    const SX = 48, SY = 6;
    const verts = [];
    for (let j = 0; j <= SY; j++) for (let i = 0; i <= SX; i++) verts.push(i / SX - 0.5, j / SY - 0.5);
    const idx = [];
    for (let j = 0; j < SY; j++)
      for (let i = 0; i < SX; i++) {
        const a = j * (SX + 1) + i;
        idx.push(a, a + 1, a + SX + 1, a + 1, a + SX + 2, a + SX + 1);
      }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const u = name => gl.getUniformLocation(prog, name);
    const U = { view: u('uView'), center: u('uCenter'), size: u('uSize'), bend: u('uBend'), dist: u('uDist'), split: u('uSplit'), reveal: u('uReveal'), text: u('uText'), photo: u('uPhoto'), img: u('uImg'), radius: u('uRadius'), aspect: u('uPhotoAspect'), par: u('uPar'), zoom: u('uZoom') };

    // ---- Textures: each panel's title + caption drawn on a canvas, and its photo ----
    const pictures = items.map(it => {
      const img = new Image();
      img.decoding = 'async';
      img.src = it.image;
      return img;
    });
    const textures = items.map(() => gl.createTexture());
    const photos = items.map(() => gl.createTexture());
    const uploaded = items.map(() => false);

    const upload = i => {
      const img = pictures[i];
      if (disposed || uploaded[i] || !img.complete || !img.naturalWidth) return;
      gl.bindTexture(gl.TEXTURE_2D, photos[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      } catch (err) {
        // Browsers refuse to hand photos opened from disk (file://) to WebGL. Fall back to the plain grid.
        console.warn('ArcGallery: could not read photo, showing the grid instead.', err);
        fail();
        return;
      }
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      uploaded[i] = true;
    };

    let W = 0, H = 0, dpr = 1, gap = 0;
    let size = { w: 0, h: 0, img: 0, top: 0, name: 0, cap: 0 };

    const paint = i => {
      if (disposed) return;
      const it = items[i];
      const cw = Math.round(size.w * dpr);
      const ch = Math.round(size.h * dpr);
      if (!cw || !ch) return;
      const c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const g = c.getContext('2d');
      g.textBaseline = 'top';
      g.font = fontWithSize(o.titleFont, size.name * dpr);
      g.fillStyle = o.accent;
      g.fillText(it.title, 0, 0);
      if (it.caption) {
        g.font = fontWithSize(o.captionFont, size.cap * dpr);
        g.fillStyle = o.ink;
        g.fillText(it.caption.toUpperCase().split('').join(String.fromCharCode(8202)), 0, (size.top + size.img) * dpr + size.cap * dpr * 0.9);
      }
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const paintAll = () => items.forEach((_, i) => paint(i));

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
      const phone = W < 640;
      const upright = !phone && W < 1024 && H > W;
      // A panel: the title, the photo, and one short caption line. Sized so it fits the height of the stage.
      const perW = 0.05 * 1.5 + 1 / o.ratio + 0.03 * 2.6;
      const w = Math.min(phone ? W * 0.72 : upright ? W * 0.46 : W * 0.26, 440, (H * 0.94) / perW);
      const name = Math.max(w * 0.05, 17);
      const cap = Math.max(w * 0.03, 10);
      const top = name * 1.5;
      const img = w / o.ratio;
      size = { w, h: top + img + cap * 2.6, img, top, name, cap };
      gap = phone ? 14 : upright ? 18 : 24;
      paintAll();
    };

    // ---- Motion ----
    let raf = 0, then = performance.now(), started = false, running = false, visible = false;
    const pos = { x: 0, v: 0 };   // where the strip is, in panels, on a soft spring
    const bend = { x: 0, v: 0 };
    const drag = { off: 0, vel: 0, down: false, x: 0, t: 0, v: 0, moved: 0, id: -1 };
    let ready = false, born = Infinity;
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, on: 0, inside: false };
    let hovered = -1;
    const hits = [];
    // Auto-slide waits a moment after someone has dragged, swiped or used the keys before it carries on.
    let idleUntil = 0, idleTimer = 0;
    const holdAutoplay = (ms = 2500) => {
      idleUntil = performance.now() + ms;
      clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => wake(), ms + 30);
    };
    const autoplaying = () => o.autoplay > 0 && !reduced && ready && born !== Infinity && !drag.down && !ptr.inside &&
      !document.hidden && performance.now() > idleUntil && !(o.isPaused && o.isPaused());

    const frame = now => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      if (disposed) return;
      const stepPx = size.w + gap;
      const auto = autoplaying();
      if (auto) drag.off += o.autoplay * dt;
      if (!drag.down) {
        drag.off += drag.vel * dt;
        drag.vel *= Math.exp(-dt * 2.2);
      }
      const goal = drag.off;
      if (!started) { pos.x = goal; started = true; }
      const sub = Math.ceil(dt / 0.008);
      for (let q = 0; q < sub; q++) {
        const h = dt / sub;
        pos.v += (34 * (goal - pos.x) - 2 * Math.sqrt(34) * 0.95 * pos.v) * h;
        pos.x += pos.v * h;
        const target = reduced ? 0 : Math.min(1.4, Math.abs(pos.v) * 0.55) * o.curve;
        bend.v += (28 * (target - bend.x) - 2 * Math.sqrt(28) * 0.8 * bend.v) * h;
        bend.x += bend.v * h;
      }
      const spl = reduced ? 0 : clamp(pos.v * 0.0022, -0.008, 0.008) * o.split;

      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(U.view, W, H);
      gl.uniform2f(U.size, size.w, size.h);
      gl.uniform1f(U.bend, bend.x);
      gl.uniform1f(U.dist, Math.max(900, W * 1.1));
      gl.uniform1f(U.split, spl);
      gl.uniform1i(U.text, 0);
      gl.uniform1i(U.photo, 1);
      gl.uniform4f(U.img, 0, size.top, size.w, size.img);
      gl.uniform1f(U.radius, o.radius);
      gl.uniform1f(U.zoom, o.zoom);
      const cy = 0;
      hovered = -1;
      hits.length = 0;
      let cursorMoving = false;
      const since = reduced ? 99 : (performance.now() - born) / 1000;
      const base = Math.floor(pos.x);
      const reach = Math.ceil((W / 2 + size.w) / stepPx) + 1;
      for (let k = base - reach; k <= base + reach; k++) {
        const i = ((k % n) + n) % n;
        const x = (k - pos.x) * stepPx;
        if (Math.abs(x) > W / 2 + size.w) continue;
        if (!uploaded[i]) continue;
        const t = clamp((since - 0.1 - ((x + W / 2) / W) * 0.45) / 1.1);
        const rv = 1 - (1 - t) ** 3;
        if (rv <= 0) continue;
        gl.uniform1f(U.reveal, rv);
        gl.uniform1f(U.par, reduced ? 0 : clamp(x / (W * 0.5), -1.4, 1.4) * o.parallax);
        gl.uniform1f(U.aspect, pictures[i].naturalWidth ? pictures[i].naturalWidth / pictures[i].naturalHeight : o.ratio);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, photos[i]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.uniform2f(U.center, x, cy);
        hits.push({ x, i });
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
        const top = cy - size.h / 2 + size.top;
        if (ptr.inside && !drag.down && Math.abs(ptr.tx - x) < size.w / 2 && ptr.ty > top && ptr.ty < top + size.img) hovered = i;
      }

      if (dot) {
        const k = 1 - Math.exp(-dt * 10);
        ptr.x += (ptr.tx - ptr.x) * k;
        ptr.y += (ptr.ty - ptr.y) * k;
        const onGoal = hovered >= 0 && !reduced ? 1 : 0;
        if (Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 0.3 || Math.abs(onGoal - ptr.on) > 1e-3) cursorMoving = true;
        ptr.on += (onGoal - ptr.on) * (1 - Math.exp(-dt * 9));
        dot.style.transform = `translate3d(${(W / 2 + ptr.x).toFixed(1)}px, ${(H / 2 + ptr.y).toFixed(1)}px, 0) translate(-50%, -50%) scale(${ptr.on.toFixed(3)})`;
      }
      el.style.cursor = drag.down && drag.moved > 6 ? 'grabbing' : hovered >= 0 ? 'pointer' : 'grab';

      const moving = auto || since < 2.2 || Math.abs(goal - pos.x) > 1e-4 || Math.abs(pos.v) > 1e-3 || bend.x > 1e-3 ||
        Math.abs(bend.v) > 1e-3 || drag.down || Math.abs(drag.vel) > 1e-3 || cursorMoving;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else {
        running = false;
        // Paused only by isPaused() (the photo viewer is open): look again shortly, so it carries on afterwards.
        if (visible && o.autoplay > 0 && !reduced && o.isPaused && o.isPaused()) {
          clearTimeout(idleTimer);
          idleTimer = window.setTimeout(() => wake(), 400);
        }
      }
    };

    const wake = () => {
      if (running || !visible || disposed) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    // The panels wipe in the first time the strip comes into view, once photos and fonts are ready.
    const maybeReveal = () => {
      if (ready && visible && born === Infinity) born = performance.now();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) lastScroll = window.scrollY;
      maybeReveal();
      wake();
    }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(pane);

    layout();
    const loaders = pictures.map((img, i) => {
      const fn = () => { upload(i); wake(); };
      img.addEventListener('load', fn);
      return fn;
    });
    Promise.all([document.fonts ? document.fonts.ready : null, ...pictures.map(img => img.decode().catch(() => undefined))]).then(() => {
      if (disposed) return;
      paintAll();
      items.forEach((_, i) => upload(i));
      if (disposed) return;
      ready = true;
      maybeReveal();
      wake();
    });

    let timer = 0;
    const ro = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => { layout(); wake(); }, 80);
    });
    ro.observe(pane);

    // ---- Input ----
    // Scrolling the page past the strip moves it along, so it glides and swells as you scroll by. The page itself
    // keeps scrolling normally: the strip never traps the wheel.
    let lastScroll = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - lastScroll;
      lastScroll = y;
      if (!visible || reduced || !d) return;
      drag.off += (d / Math.max(1, size.w + gap)) * 0.6;
      wake();
    };
    // A sideways trackpad swipe moves the strip directly.
    const onWheel = e => {
      if (reduced || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? W : 1;
      drag.vel = 0;
      drag.off += (e.deltaX * unit / Math.max(1, size.w + gap)) * 0.9;
      holdAutoplay();
      wake();
    };
    const onMove = e => {
      if (e.pointerType === 'touch') return;
      const b = pane.getBoundingClientRect();
      ptr.tx = e.clientX - b.left - b.width / 2;
      ptr.ty = e.clientY - b.top - b.height / 2;
      if (!ptr.inside) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
      ptr.inside = true;
      wake();
    };
    const onLeave = () => { ptr.inside = false; holdAutoplay(900); wake(); };
    const onDown = e => {
      if (e.button !== 0) return;
      drag.down = true;
      drag.id = e.pointerId;
      drag.x = e.clientX;
      drag.t = performance.now();
      drag.v = 0;
      drag.vel = 0;
      drag.moved = 0;
      wake();
    };
    const onDrag = e => {
      if (!drag.down || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dx = e.clientX - drag.x;
      drag.moved += Math.abs(dx);
      if (drag.moved > 6 && !pane.hasPointerCapture(e.pointerId)) pane.setPointerCapture(e.pointerId);
      const step = Math.max(1, size.w + gap);
      drag.off -= dx / step;
      const v = -dx / step / Math.max(0.008, (now - drag.t) / 1000);
      drag.v += (v - drag.v) * 0.35;
      drag.x = e.clientX;
      drag.t = now;
    };
    const onUp = e => {
      if (!drag.down || e.pointerId !== drag.id) return;
      drag.down = false;
      drag.vel = reduced ? 0 : clamp(drag.v, -6, 6);
      holdAutoplay(3000);
      wake();
    };
    const onClick = e => {
      if (drag.moved > 6) return;
      let at = hovered;
      if (at < 0) {
        const b = pane.getBoundingClientRect();
        const tx = e.clientX - b.left - b.width / 2;
        const ty = e.clientY - b.top - b.height / 2;
        const top = -size.h / 2 + size.top;
        const hit = hits.find(h => Math.abs(tx - h.x) < size.w / 2 && ty > top && ty < top + size.img);
        if (hit) at = hit.i;
      }
      if (at >= 0 && o.onOpen) o.onOpen(at);
    };
    // Keyboard: arrows move one photo, Enter opens the one in the middle.
    const onKey = e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        drag.vel = 0;
        drag.off = Math.round(drag.off) + (e.key === 'ArrowRight' ? 1 : -1);
        holdAutoplay(4000);
        wake();
      } else if ((e.key === 'Enter' || e.key === ' ') && o.onOpen) {
        e.preventDefault();
        o.onOpen(((Math.round(pos.x) % n) + n) % n);
      }
    };

    const onVisibility = () => wake();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('scroll', onScroll, { passive: true });
    pane.addEventListener('wheel', onWheel, { passive: false });
    pane.addEventListener('pointermove', onMove);
    pane.addEventListener('pointerleave', onLeave);
    pane.addEventListener('pointerdown', onDown);
    pane.addEventListener('pointermove', onDrag);
    pane.addEventListener('pointerup', onUp);
    pane.addEventListener('pointercancel', onUp);
    pane.addEventListener('keydown', onKey);
    el.addEventListener('click', onClick);

    function destroy() {
      if (disposed) return;
      disposed = true;
      pictures.forEach((img, i) => img.removeEventListener('load', loaders[i]));
      cancelAnimationFrame(raf);
      clearTimeout(idleTimer);
      io.disconnect();
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      pane.removeEventListener('wheel', onWheel);
      pane.removeEventListener('pointermove', onMove);
      pane.removeEventListener('pointerleave', onLeave);
      pane.removeEventListener('pointerdown', onDown);
      pane.removeEventListener('pointermove', onDrag);
      pane.removeEventListener('pointerup', onUp);
      pane.removeEventListener('pointercancel', onUp);
      pane.removeEventListener('keydown', onKey);
      el.removeEventListener('click', onClick);
      textures.forEach(t => gl.deleteTexture(t));
      photos.forEach(t => gl.deleteTexture(t));
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      el.remove();
      if (dot) dot.remove();
    }

    return { destroy };
  }

  // "italic 400 'Cormorant Garamond', serif" + 32 -> "italic 400 32px 'Cormorant Garamond', serif"
  function fontWithSize(font, px) {
    const m = font.match(/^((?:(?:normal|italic|oblique|bold|bolder|lighter|\d{3})\s+)*)(.*)$/);
    return `${m[1]}${px.toFixed(1)}px ${m[2]}`;
  }

  window.createArcGallery = createArcGallery;
})();
