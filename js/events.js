/* Calendar links, and an optional list of upcoming events.
 *
 * Sets the [data-cal-link] links inside #calendar to open in a new tab.
 * If #calendar also holds an .agenda list and has data-calendar-id and
 * data-api-key, it asks the Google Calendar API for the next few events and
 * draws them in that list, every value set as text, never as HTML. No page
 * uses the list at the moment.
 */
(() => {
  'use strict';
  const root = document.getElementById('calendar');
  if (!root) return;

  const list = root.querySelector('.agenda');
  const calendarId = (root.dataset.calendarId || '').trim();
  const apiKey = (root.dataset.apiKey || '').trim();
  const max = Math.min(Math.max(parseInt(root.dataset.maxEvents, 10) || 6, 1), 20);
  const timeZone = root.dataset.timezone || 'Europe/London';

  const fmt = (opts) => new Intl.DateTimeFormat('en-GB', { timeZone, ...opts });
  const dayNum = fmt({ day: 'numeric' });
  const month = fmt({ month: 'short' });
  const weekday = fmt({ weekday: 'short' });
  const time = fmt({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const longDate = fmt({ weekday: 'long', day: 'numeric', month: 'long' });

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };

  // Calendar descriptions can hold HTML; keep only the plain text.
  const plainText = (html) => {
    if (!html) return '';
    const doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi, ' '), 'text/html');
    return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
  };

  // All-day events give a bare date (YYYY-MM-DD); read it as midday so the
  // day never shifts across time zones.
  const parseStart = (s) => (s.dateTime ? new Date(s.dateTime) : new Date(s.date + 'T12:00:00'));

  const status = (message) => {
    list.replaceChildren(el('li', 'agenda__status', message));
  };

  const renderEvent = (ev) => {
    const start = parseStart(ev.start);
    const allDay = !ev.start.dateTime;
    const li = el('li', 'agenda__item');

    const date = el('time', 'date-tile');
    date.dateTime = ev.start.dateTime || ev.start.date;
    date.setAttribute('aria-label', longDate.format(start));
    date.append(
      el('span', 'date-tile__weekday', weekday.format(start)),
      el('span', 'date-tile__day', dayNum.format(start)),
      el('span', 'date-tile__month', month.format(start)),
    );

    const body = el('div', 'agenda__body');
    body.append(el('h3', 'agenda__title', ev.summary || 'Untitled event'));

    const meta = el('ul', 'agenda__meta');
    if (allDay) {
      meta.append(el('li', null, 'All day'));
    } else {
      const end = ev.end && ev.end.dateTime ? new Date(ev.end.dateTime) : null;
      meta.append(el('li', null, end ? `${time.format(start)}–${time.format(end)}` : time.format(start)));
    }
    if (ev.location) meta.append(el('li', null, ev.location));
    body.append(meta);

    const desc = plainText(ev.description);
    if (desc) body.append(el('p', 'agenda__desc', desc));

    li.append(date, body);
    if (ev.htmlLink) {
      const link = el('a', 'agenda__link', 'Details');
      link.href = ev.htmlLink;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', `Details: ${ev.summary || 'event'} (opens Google Calendar)`);
      li.append(link);
    }
    return li;
  };

  root.querySelectorAll('[data-cal-link]').forEach((a) => {
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // "Add to calendar" is a webcal:// link, which only Apple devices handle
  // out of the box. Elsewhere it opens Google Calendar's "Add this calendar?"
  // page instead, and the click also copies the .ics address (js/copy.js)
  // for anyone who uses Outlook or another app.
  const apple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  if (!apple) {
    root.querySelectorAll('a[href^="webcal:"]').forEach((a) => {
      const ics = a.getAttribute('href').replace(/^webcal:/, 'https:');
      const id = decodeURIComponent(ics.split('/ical/')[1].split('/')[0]);
      a.href = `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(id)}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.dataset.copy = ics;
      a.dataset.copyMessage = 'Copied calendar link';
    });
  }

  // Listing the dates needs both the calendar ID and an API key; without
  // them the placeholder stays.
  if (!list || !calendarId || !apiKey) return;

  const cid = encodeURIComponent(calendarId);
  const url = new URL(`https://www.googleapis.com/calendar/v3/calendars/${cid}/events`);
  url.search = new URLSearchParams({
    key: apiKey,
    timeMin: new Date().toISOString(),
    singleEvents: 'true',   // expand repeating events into single dates
    orderBy: 'startTime',
    maxResults: String(max),
    timeZone,
  });

  fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Calendar request failed: ${res.status}`);
      return res.json();
    })
    .then((data) => {
      const items = (data.items || []).filter((ev) => ev.status !== 'cancelled' && ev.start);
      if (!items.length) {
        status('Nothing is scheduled right now. New dates are announced on Discord and Instagram.');
        return;
      }
      list.replaceChildren(...items.map(renderEvent));
    })
    .catch((err) => console.warn(err));  // the placeholder stays
})();
