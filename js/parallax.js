/* Full-page painting (.page-painting--parallax): fixed behind the page and
 * taller than the screen. As the page scrolls, it slides up more slowly, so
 * the top of the painting shows at the top of the page and its bottom edge
 * arrives just as the page ends (at most half the page's speed: see
 * MAX_SPEED). The page-wide grain slides with it, so the grain stays on the
 * background instead of scrolling with the text. Without this script, or
 * with reduced motion, the painting and grain stay put.
 *
 * Where the browser supports scroll-driven animations, the CSS moves the
 * painting and grain (see "parallax-slide" in css/styles.css). The browser
 * then runs the slide alongside its own scrolling, so the painting never
 * lags a frame behind the page. This script only measures how far to slide
 * (--parallax-travel). Elsewhere it moves them itself on each scroll.
 *
 * The current slide, in px, is shared as AISHEDParallax.offset so that
 * js/field.js can move its blob speckle with the painting as well. */
(() => {
  'use strict';
  const painting = document.querySelector('.page-painting--parallax');
  if (!painting) return;
  const layer = painting.querySelector('.page-painting__layer');
  const grain = document.querySelector('.grain');
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cssDriven = !!(window.CSS && CSS.supports('animation-timeline: scroll()'));
  const state = window.AISHEDParallax = { offset: 0 };
  let travel = 0, range = 1, queued = false;

  const place = () => {
    queued = false;
    const share = reduce.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / range));
    state.offset = share * travel;
    if (cssDriven) return;  // the CSS animation moves the painting
    const move = `translate3d(0, ${-state.offset}px, 0)`;
    layer.style.transform = move;
    if (grain) grain.style.transform = move;
  };
  // On short pages a wide painting would have to slide faster than the text
  // to show its bottom edge; instead it never moves faster than half the
  // page's scroll, and its bottom may stay out of view.
  const MAX_SPEED = 0.5;
  const measure = () => {
    const vh = window.innerHeight;
    const h = layer.getBoundingClientRect().height;
    range = Math.max(1, root.scrollHeight - vh);
    travel = Math.min(Math.max(0, h - vh), range * MAX_SPEED);
    root.style.setProperty('--parallax-travel', `${travel}px`);
    if (grain) grain.style.height = `${Math.max(h, vh)}px`;
    place();
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(place); } };

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);      // fonts and images change the page height
  const img = layer.querySelector('img');
  if (img.complete) measure(); else img.addEventListener('load', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);
  if (reduce.addEventListener) reduce.addEventListener('change', place);
})();
