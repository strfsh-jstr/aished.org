/* Projects gallery: the previous/next buttons scroll the row one slide at a
 * time, and turn off at either end. Without this script the row still
 * scrolls sideways (swipe, trackpad, or arrow keys once focused); the
 * buttons stay hidden. */
(() => {
  'use strict';
  document.querySelectorAll('.gallery').forEach((gallery) => {
    // The flyers behind the cards load only once the gallery is within about
    // a screen of view (the CSS sets them under .is-near), so they don't
    // compete with the paintings and fonts at the top of the page.
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          gallery.classList.add('is-near');
          io.disconnect();
        }
      }, { rootMargin: '100% 0px' });
      io.observe(gallery);
    } else {
      gallery.classList.add('is-near');
    }

    const track = gallery.querySelector('.gallery__track');
    const buttons = gallery.querySelectorAll('.gallery__btn');
    if (!track || !buttons.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const step = () => {
      const slide = track.querySelector('.slide');
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return slide ? slide.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    };

    const update = () => {
      const max = track.scrollWidth - track.clientWidth - 2;
      buttons.forEach((b) => {
        b.disabled = Number(b.dataset.dir) < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
      });
    };

    buttons.forEach((b) => b.addEventListener('click', () => {
      track.scrollBy({ left: Number(b.dataset.dir) * step(), behavior: reduce.matches ? 'auto' : 'smooth' });
    }));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    gallery.classList.add('is-ready');
    update();
  });
})();
