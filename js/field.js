/* AISHED live gradient field
 *
 * One transparent canvas, fixed over the page ground and the two page
 * paintings and under the text. Modelled on the AISHED slide
 * background (../AISHED branding/Powerpoint Backgrounds/1.png): broad soft
 * round green fields on brand grey, with warm terracotta-pink rims. On the
 * home page every blob is green: terracotta only ever appears on a green
 * blob's rim, never as a blob of its own. Other pages use their own theme's
 * colours, without the rims (data-theme on <html>, css/styles.css). Blobs are translucent, so where two overlap they build
 * up to the slide's dark olive, and they are spaced so grey (or, at the top
 * and bottom of the page, the paintings) shows between them. Over the
 * paintings the blobs are fainter, so the paintings stay visible.
 *
 * Six soft radial colour blobs float on a mist ground. Each is a small physics body:
 *   - a spring pulls it towards an anchor that slowly wanders
 *   - blobs push each other apart when they crowd together
 *   - the pointer pushes blobs away and drags them along with its motion
 *   - scrolling kicks them vertically, so the field sloshes as you move
 *   - damping settles everything back down
 * Optional soft-edged flat planes (CONFIG.facets) are off by default.
 *
 * As each section reaches the middle of the screen, the blobs ease towards that
 * section's colours (its data-field attribute), so the whole page is one
 * surface that changes gradually rather than a stack of tiles.
 *
 * Grain is a separate full-screen SVG layer (see index.html), not drawn here.
 */
(() => {
  'use strict';

  const canvas = document.getElementById('field');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  // The page ground (the theme's --ground) is the html background; drop the no-JS fallback.
  document.documentElement.classList.add('has-field');
  const paintings = Array.from(document.querySelectorAll('.page-painting'));

  // ---- Palette -----------------------------------------------------------
  // Colours come from the CSS tokens in css/palette.css (--edinburgh-<name>),
  // which tools/palettes/build_edinburgh_palettes.py generates. `a` is the strongest opacity
  // each colour reaches at a blob's centre.
  //
  // tartan (the old olive) starts from slide 1 and goes a touch darker: one blob alone over
  // the mist ground reads about #7B845F, and two overlapping build up to
  // about #636E3E. Black text right over such an overlap is under 4.5:1.
  const css = getComputedStyle(document.documentElement);
  const toRgb = (hex) => {
    const h = hex.replace('#', '');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  };
  const token = (name, fallback) => toRgb(css.getPropertyValue(`--edinburgh-${name}`).trim() || fallback);

  // Blob colours: any colour in css/palette.css, by name (the data-field
  // names on each section). The Meadows greens have tuned strengths; every
  // other colour reaches 0.85 at a blob's centre.
  const PALETTE = {
    tartan:     { rgb: token('tartan', '#4E5F25'),     a: 0.82 },
    braid:      { rgb: token('braid', '#8DAA7C'),      a: 0.85 },
    inverleith: { rgb: token('inverleith', '#CFE3C9'), a: 0.85 },
  };
  const paletteFor = (name) => {
    if (!PALETTE[name]) {
      const hex = css.getPropertyValue(`--edinburgh-${name}`).trim();
      if (!/^#[0-9a-f]{6}$/i.test(hex)) return null;
      PALETTE[name] = { rgb: toRgb(hex), a: 0.85 };
    }
    return PALETTE[name];
  };
  // Terracotta-pink for the blob rims, from Salisbury Crags: halfway between
  // portobello and unicorn.
  const DAPPLE = token('portobello', '#BF9580').map((v, i) => (v + token('unicorn', '#D9BDBA')[i]) / 2);
  const FACET_LIGHT = token('harl', '#F4F4F0');    // sunlit planes
  const FACET_SHADOW = token('coo', '#945B0E');    // walls in shade
  // Brightness floor, used only when facets are on (shadow planes can darken
  // the field): a 'lighten' pass lifts every pixel to at least this colour.
  const FLOOR = '#A0A0A0';

  // ---- Tuning ------------------------------------------------------------
  const CONFIG = {
    resolution: 0.5,   // canvas pixels per CSS pixel: one canvas pixel is a 2px grain speck
    blobScale: 1.25,   // multiplier on every blob's size (1 = the sizes in ANCHORS)
    // strength of the chromatic speckle over the blobs (0 = none); data-noise="off" on <html> turns it off (index-test.html)
    noise: document.documentElement.dataset.noise === 'off' ? 0 : 0.1,
    // strength of the terracotta rims on the blobs (0 = none); the page
    // theme's --field-dapple turns them on or off (css/styles.css)
    dapple: 0.85 * (parseFloat(css.getPropertyValue('--field-dapple')) || 0),
    spring: 1.0,       // pull towards anchor, per second²
    damping: 1.35,     // velocity decay, per second
    drift: 0.14,       // how far anchors wander, as a share of the viewport
    driftSpeed: 2.2,   // multiplier on the wander speed: blobs never settle
    repel: 160,        // blob-to-blob push, px/s² per 1000px of viewport
    pointerRadius: 0.3,// pointer reach, as a share of the viewport's larger side
    pointerPush: 950,  // pointer push, px/s² per 1000px of viewport
    pointerDrag: 2.4,  // how strongly blobs follow pointer motion
    parallax: 0.3,     // how far blobs slide per px scrolled (bigger blobs slide less)
    scrollEase: 4,     // how quickly that slide catches up with the scroll, per second
    scrollMax: 0.12,   // furthest a blob slides from its path, as a share of screen height
    scrollReturn: 0.8, // how quickly a blob drifts back onto its path, per second
    colourRate: 1.0,   // how fast colours ease to a new section, per second
    maxSpeed: 1600,    // px/s
    facets: false,     // draw flat light and shadow planes
    facetLight: 0.22,  // opacity of sunlit planes
    facetShadow: 0.16, // opacity of shadow planes
    facetSoftness: 22, // edge blur in CSS px (browsers without canvas filters draw them sharper)
    facetTilt: 0.00035,// how far planes lean per px/s of sideways speed
  };

  // Anchor positions (share of viewport), radius (share of larger side), and
  // the plane each blob carries: size relative to radius, lean, light or shadow.
  // Round blobs, like the slide: big enough to overlap their neighbours,
  // spaced so grey shows through between them.
  // Sizes are deliberately uneven, from one large blob down to two small
  // ones, and placed off-balance rather than in a grid.
  const ANCHORS = [
    { x: 0.14, y: 0.30, r: 0.44, fw: 0.42, fh: 0.85, lean: -0.32, light: false },
    { x: 0.90, y: 0.12, r: 0.17, fw: 0.38, fh: 0.70, lean: 0.18,  light: true  },
    { x: 0.70, y: 0.88, r: 0.33, fw: 0.55, fh: 0.40, lean: -0.12, light: false },
    { x: 0.28, y: 0.95, r: 0.13, fw: 0.36, fh: 0.62, lean: 0.26,  light: true  },
    { x: 0.62, y: 0.44, r: 0.22, fw: 0.30, fh: 0.75, lean: -0.22, light: false },
    { x: 0.42, y: 0.04, r: 0.12, fw: 0.34, fh: 0.58, lean: 0.10,  light: true  },
  ];

  // ---- State -------------------------------------------------------------
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canFilter = 'filter' in ctx;
  let W = 0, H = 0, S = 1;
  let running = false, last = 0, t = 0, rafId = 0;

  const start0 = PALETTE.tartan;
  const blobs = ANCHORS.map((a, i) => ({
    ...a,
    px: 0, py: 0, vx: 0, vy: 0,
    oy: 0,  // scroll slide, kept apart from the physics so it can be capped
    phase: i * 1.7 + 0.4,
    wx: 0.05 + 0.017 * i,
    wy: 0.04 + 0.013 * ((i * 3) % 5),
    colour: start0.rgb.slice(), alpha: start0.a,
    target: start0.rgb.slice(), targetAlpha: start0.a,
  }));

  const pointer = { x: 0, y: 0, vx: 0, vy: 0, active: false, lastT: 0 };
  let lastScrollY = window.scrollY;
  let scrollPending = 0;  // px scrolled that the blobs have not yet slid by

  // ---- Helpers -----------------------------------------------------------
  function anchorFor(b, time) {
    const d = CONFIG.drift, k = CONFIG.driftSpeed;
    return {
      x: (b.x + d * Math.sin(time * b.wx * k + b.phase) + d * 0.35 * Math.sin(time * b.wx * k * 2.3 + b.phase * 2)) * W,
      y: (b.y + d * Math.cos(time * b.wy * k + b.phase) + d * 0.35 * Math.cos(time * b.wy * k * 1.9 + b.phase * 3)) * H,
    };
  }

  const radius = (b) => b.r * S * CONFIG.blobScale * (W < 700 ? 1.25 : 1);

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    S = Math.max(W, H);
    canvas.width = Math.max(1, Math.round(W * CONFIG.resolution));
    canvas.height = Math.max(1, Math.round(H * CONFIG.resolution));
    if (!running) {
      for (const b of blobs) { const a = anchorFor(b, t); b.px = a.x; b.py = a.y; }
      draw();
    }
  }

  // ---- Physics -----------------------------------------------------------
  function step(dt) {
    t += dt;
    const sizeScale = S / 1000;
    const reach = CONFIG.pointerRadius * S;
    const ease = 1 - Math.exp(-CONFIG.colourRate * dt);
    const damp = Math.exp(-CONFIG.damping * dt);
    // Feed the scroll in gradually, so a wheel notch becomes a smooth glide.
    const scrolled = scrollPending * (1 - Math.exp(-CONFIG.scrollEase * dt));
    scrollPending -= scrolled;

    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      const a = anchorFor(b, t);
      let ax = (a.x - b.px) * CONFIG.spring;
      let ay = (a.y - b.py) * CONFIG.spring;

      for (let j = 0; j < blobs.length; j++) {
        if (i === j) continue;
        const o = blobs[j];
        const dx = b.px - o.px, dy = b.py - o.py;
        const d = Math.hypot(dx, dy) || 0.001;
        const min = (radius(b) + radius(o)) * 0.5;
        if (d < min) {
          const f = CONFIG.repel * sizeScale * (1 - d / min);
          ax += (dx / d) * f;
          ay += (dy / d) * f;
        }
      }

      if (pointer.active) {
        const dx = b.px - pointer.x, dy = b.py - pointer.y;
        const d = Math.hypot(dx, dy) || 0.001;
        if (d < reach) {
          const fall = 1 - d / reach;
          const push = CONFIG.pointerPush * sizeScale * fall * fall;
          ax += (dx / d) * push + (pointer.vx - b.vx) * CONFIG.pointerDrag * fall;
          ay += (dy / d) * push + (pointer.vy - b.vy) * CONFIG.pointerDrag * fall;
        }
      }

      b.vx = (b.vx + ax * dt) * damp;
      b.vy = (b.vy + ay * dt) * damp;
      const speed = Math.hypot(b.vx, b.vy);
      if (speed > CONFIG.maxSpeed) { b.vx *= CONFIG.maxSpeed / speed; b.vy *= CONFIG.maxSpeed / speed; }
      b.px += b.vx * dt;
      b.py += b.vy * dt;
      // The scroll slide is capped, so a fast scroll never shoves a blob off
      // screen (where it would spring back and seem to appear from nowhere),
      // and it eases off, so the blob drifts back onto its floating path.
      const cap = CONFIG.scrollMax * H;
      b.oy -= scrolled * CONFIG.parallax * Math.min(2, 0.22 / b.r);
      b.oy = Math.max(-cap, Math.min(cap, b.oy)) * Math.exp(-CONFIG.scrollReturn * dt);

      const r = radius(b) * 0.35;
      if (b.px < -r) { b.px = -r; b.vx = Math.abs(b.vx) * 0.5; }
      if (b.px > W + r) { b.px = W + r; b.vx = -Math.abs(b.vx) * 0.5; }
      if (b.py < -r) { b.py = -r; b.vy = Math.abs(b.vy) * 0.5; }
      if (b.py > H + r) { b.py = H + r; b.vy = -Math.abs(b.vy) * 0.5; }

      for (let k = 0; k < 3; k++) b.colour[k] += (b.target[k] - b.colour[k]) * ease;
      b.alpha += (b.targetAlpha - b.alpha) * ease;
    }

    const pd = Math.exp(-6 * dt);
    pointer.vx *= pd;
    pointer.vy *= pd;
  }

  // ---- Drawing -----------------------------------------------------------
  const rgba = (c, a) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;

  function drawFacet(b, s) {
    const r = radius(b) * s;
    const w = r * b.fw, h = r * b.fh;
    const lean = b.lean + b.vx * CONFIG.facetTilt;
    const cx = b.px * s - r * 0.12, cy = (b.py + b.oy) * s + r * 0.08;
    // A sheared rectangle: a wall seen at an angle.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.transform(1, lean * 0.6, lean, 1, 0, 0);
    ctx.fillStyle = b.light ? rgba(FACET_LIGHT, CONFIG.facetLight) : rgba(FACET_SHADOW, CONFIG.facetShadow);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  // Each blob carries a terracotta-pink rim, like the warm edges of the
  // slide's blobs: a large soft circle centred on the blob's edge, drawn
  // 'source-atop' so the green masks it off. What shows is a crescent that
  // is strongest at the rim and fades into the green towards the middle.
  // The crescent slowly circles the blob, so the warm edge shifts as it floats.
  function drawDapples(b, s) {
    const r = radius(b) * s;
    const x0 = b.px * s, y0 = (b.py + b.oy) * s;
    const ang = b.phase * 2.1 + t * 0.05 * (b.phase % 2 > 1 ? 1 : -1);
    const x = x0 + Math.cos(ang) * r * 0.85, y = y0 + Math.sin(ang) * r * 0.85;
    const rr = r * 1.0;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0,    rgba(DAPPLE, CONFIG.dapple));
    g.addColorStop(0.35, rgba(DAPPLE, CONFIG.dapple * 0.85));
    g.addColorStop(0.75, rgba(DAPPLE, CONFIG.dapple * 0.3));
    g.addColorStop(1,    rgba(DAPPLE, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }

  // A tile of random red, green and neutral specks for the chromatic noise.
  const noisePattern = (() => {
    const n = document.createElement('canvas');
    n.width = n.height = 128;
    const nctx = n.getContext('2d');
    const img = nctx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random(), k = 60 + Math.random() * 150;
      // a third red-leaning, a third green-leaning, a third neutral
      const [r, g, b] = v < 0.33 ? [k + 60, k * 0.6, k * 0.55]
                      : v < 0.66 ? [k * 0.55, k + 40, k * 0.7]
                      : [k, k, k];
      img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
    }
    nctx.putImageData(img, 0, 0);
    return ctx.createPattern(n, 'repeat');
  })();

  function draw() {
    const s = CONFIG.resolution;
    ctx.filter = 'none';
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const b of blobs) {
      const x = b.px * s, y = (b.py + b.oy) * s, r = radius(b) * s;
      // Plain over-painting: where two translucent blobs overlap, their
      // opacity builds up to the slide's dark olive.
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      // A round disc with a soft rim, like the slide's blobs.
      g.addColorStop(0,    rgba(b.colour, b.alpha));
      g.addColorStop(0.7,  rgba(b.colour, b.alpha * 0.97));
      g.addColorStop(0.88, rgba(b.colour, b.alpha * 0.45));
      g.addColorStop(1,    rgba(b.colour, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Terracotta rims: 'source-atop' masks them to the green blobs, so the
    // terracotta never shows on the grey between them.
    if (CONFIG.dapple > 0) {
      ctx.globalCompositeOperation = 'source-atop';
      for (const b of blobs) drawDapples(b, s);
      ctx.globalCompositeOperation = 'source-over';
    }

    // Chromatic noise: red and green specks, like the slide's grain, laid
    // only over the blobs ('source-atop' keeps the grey between them clean;
    // the page-wide grain layer covers that).
    if (CONFIG.noise > 0) {
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = CONFIG.noise;
      // Shift the speckle with the background: with the page, so it scrolls
      // like printed texture, or with a parallax painting (js/parallax.js).
      const moved = window.AISHEDParallax ? window.AISHEDParallax.offset : window.scrollY;
      noisePattern.setTransform(new DOMMatrix([1, 0, 0, 1, 0, -Math.round(moved * s) % 128]));
      ctx.fillStyle = noisePattern;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    if (CONFIG.facets) {
      if (canFilter) ctx.filter = `blur(${Math.max(1, CONFIG.facetSoftness * s)}px)`;
      for (const b of blobs) drawFacet(b, s);
      ctx.filter = 'none';
      ctx.globalCompositeOperation = 'lighten';
      ctx.fillStyle = FLOOR;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = 'source-over';
    }

    // Thin the blobs out over each page painting so it shows through. Each
    // painting's data-over sets the blob strength over it (1 = full blobs).
    // The thinning eases off over the edge where the painting fades into the
    // page, so the field closes over that edge. The field runs at the same
    // strength right to the bottom of the page, over the footer too.
    for (const el of paintings) {
      const r = el.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= H) continue;
      const cut = 1 - (parseFloat(el.dataset.over) || 0.6);
      const top = r.top * s, bottom = r.bottom * s;
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      if (el.classList.contains('page-painting--parallax')) {
        // Behind the whole page: the same strength everywhere.
        g.addColorStop(0, `rgba(0,0,0,${cut})`);
        g.addColorStop(1, `rgba(0,0,0,${cut})`);
      } else if (el.classList.contains('page-painting--bottom')) {
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.3, `rgba(0,0,0,${cut})`);
        g.addColorStop(1, `rgba(0,0,0,${cut})`);
      } else {
        g.addColorStop(0, `rgba(0,0,0,${cut})`);
        g.addColorStop(0.72, `rgba(0,0,0,${cut})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
      }
      const y0 = Math.max(0, top), y1 = Math.min(canvas.height, bottom);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = g;
      ctx.fillRect(0, y0, canvas.width, y1 - y0);
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30) || 0;
    last = now;
    step(dt);
    draw();
    rafId = requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now();
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
    for (const b of blobs) {
      const a = anchorFor(b, t);
      b.px = a.x; b.py = a.y; b.vx = b.vy = 0;
      b.colour = b.target.slice(); b.alpha = b.targetAlpha;
    }
    draw();
  }

  // ---- Section colours ---------------------------------------------------
  function setPalette(names, instant) {
    const list = names.split(/\s+/).map(paletteFor).filter(Boolean);
    if (!list.length) return;
    blobs.forEach((b, i) => {
      const p = list[i % list.length];
      b.target = p.rgb.slice();
      b.targetAlpha = p.a;
      if (instant || !running) { b.colour = p.rgb.slice(); b.alpha = p.a; }
    });
    if (!running) draw();
  }

  const sections = Array.from(document.querySelectorAll('[data-field]'));
  if (sections.length) {
    setPalette(sections[0].dataset.field, true);
    // A thin band across the middle of the screen decides which section leads.
    const sectionObserver = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setPalette(e.target.dataset.field);
    }, { rootMargin: '-45% 0px -45% 0px' });
    sections.forEach((el) => sectionObserver.observe(el));
  }

  // ---- Input -------------------------------------------------------------
  window.addEventListener('pointermove', (e) => {
    const now = performance.now();
    const dt = Math.max((now - pointer.lastT) / 1000, 1 / 120);
    if (pointer.active && dt < 0.1) {
      pointer.vx += ((e.clientX - pointer.x) / dt - pointer.vx) * 0.35;
      pointer.vy += ((e.clientY - pointer.y) / dt - pointer.vy) * 0.35;
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.lastT = now;
    pointer.active = true;
  }, { passive: true });

  const pointerGone = () => { pointer.active = false; };
  document.addEventListener('pointerleave', pointerGone);
  window.addEventListener('blur', pointerGone);
  window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') pointerGone(); });

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const dy = y - lastScrollY;
    lastScrollY = y;
    if (!running) { draw(); return; }  // keep the painting cut-out in place
    scrollPending += dy;  // step() eases this in; bigger blobs slide less
  }, { passive: true });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 100);
  });

  // ---- Go ----------------------------------------------------------------
  resize();

  const applyMotionPreference = () => (reduceMotion.matches ? stop() : start());
  applyMotionPreference();
  if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', applyMotionPreference);

  // Handy for tuning in the console: AISHEDField.config.drift = 0.2
  window.AISHEDField = { config: CONFIG, palette: PALETTE, blobs };
})();
