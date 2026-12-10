/* Copy on click, for links many desktops can't open on their own.
 * An email (mailto:) link still opens the visitor's mail app, but the click
 * also copies the address. A link with data-copy (set by js/events.js on
 * "Add to calendar") copies that value. Either way a short message says so. */
(() => {
  'use strict';
  if (!navigator.clipboard) return; // needs https (or localhost)

  let toast, timer;
  const show = (text) => {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      document.body.append(toast);
    }
    toast.textContent = text;
    toast.classList.add('is-shown');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('is-shown'), 3000);
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="mailto:"], a[data-copy]');
    if (!link) return;
    let value, message;
    if (link.dataset.copy) {
      value = link.dataset.copy;
      message = link.dataset.copyMessage || 'Copied';
    } else {
      value = decodeURIComponent(link.href.slice(7).split('?')[0]);
      message = `Copied ${value}`;
    }
    navigator.clipboard.writeText(value).then(() => show(message), () => {});
  });
})();
