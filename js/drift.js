/* Home page: a subtle parallax on its two paintings. Both scroll a little
 * slower than the page (SPEED of the scroll slower). The top painting
 * (Crozier) lags downwards as you leave it; the bottom one (Graham) starts
 * slightly higher and settles into place, flush with the end of the page,
 * as you reach the footer, so its edge never shows.
 *
 * Where the browser supports scroll-driven animations, the CSS moves them
 * ("drift-top" and "drift-bottom" in css/styles.css) and this script only
 * measures how far (--drift). Elsewhere it moves them itself. With reduced
 * motion they stay put. */
(() => {
  'use strict';
  const top = document.querySelector('.page-painting--top');
  const bottom = document.querySelector('.page-painting--bottom');
  if (!top && !bottom) return;
  const SPEED = 0.12;
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const cssDriven = !!(window.CSS && CSS.supports('animation-timeline: scroll()'));
  let travel = 0, queued = false;

  const place = () => {
    queued = false;
    if (cssDriven) return;
    const y = reduce.matches ? 0 : Math.min(window.scrollY * SPEED, travel);
    if (top) top.style.transform = `translate3d(0, ${y}px, 0)`;
    if (bottom) bottom.style.transform = `translate3d(0, ${reduce.matches ? 0 : y - travel}px, 0)`;
  };
  const measure = () => {
    travel = Math.max(0, root.scrollHeight - window.innerHeight) * SPEED;
    root.style.setProperty('--drift', `${travel}px`);
    place();
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(place); } };

  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);
  if (reduce.addEventListener) reduce.addEventListener('change', place);
  measure();
})();
