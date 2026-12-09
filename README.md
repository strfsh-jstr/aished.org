# AISHED website

A small static site for AI Safety Hub Edinburgh: plain HTML, CSS and JavaScript, with no build step and no external dependencies (the fonts are self-hosted).

```
index.html            the home page
team.html, events.html, projects.html   inner pages
css/palette.css       colour tokens (generated, don't edit by hand)
css/styles.css        layout, type, components
js/field.js           the live gradient background
js/events.js          upcoming events from Google Calendar
js/nav.js             the phone menu
js/gallery.js         the projects gallery buttons
js/parallax.js        the inner pages' slow-scrolling paintings
assets/logo/          shed-mark.svg (inlined in the header), shed-icon.png (tab icon);
                      the other versions, unused by the site, in bw/, variations/ and the
                      shed-mark-white/-black files
assets/paintings/     the five paintings the pages load, plus the full-size Graham and
                      Guthrie originals (not loaded)
assets/flyers/        the animated project flyers and their stills
assets/fonts/         the brand fonts (Play is kept but unused)
content/              the text the pages are written from: about-us.md, events.md, team.md
tools/palettes/       build_edinburgh_palettes.py (the single source for every site colour)
                      plus generated presets for posters and slides: .css, .json, .gpl, .svg
tools/blobs.html      the page background alone, for screenshots
```

The brand kit (fonts, Instagram posts, PowerPoint template and backgrounds) lives beside this folder, in `../AISHED branding`, so it isn't uploaded with the site.

To view it locally, open `index.html` in a browser, or run `python3 -m http.server` in this folder and go to http://localhost:8000. It works on any static host, such as GitHub Pages, Netlify or Cloudflare Pages.

## Pages

- `index.html`, the home page: hero, About, Upcoming events and Projects, with the two paintings.
- `team.html`: the team (from `content/team.md`).
- `events.html` and `projects.html`: for now just the page title; their content is still on the home page.

The nav bar links to the three inner pages, plus the green "Become a Member" button, which links to the Discord. The inner pages have the same live background and grain as the home page but no paintings, a large page title set like the home page's, and the same four footer links in black. The header and footer are copied into each page (there is no build step), so change them in all four files.

## Home page layout

Everything below the hero lines up on one **centre column** (`--column`, 760px, in `css/styles.css`; the `.column` class). The About box, the calendar panel and the regular events share its width, and the projects gallery starts at its left edge.

1. **Hero:** the name on one line (it scales with the screen width), the description on two lines (on laptops and up), two buttons.
2. **About:** one left-aligned panel from "Rapid advances…" to the note about the School of Informatics, with the three goals as a short list.
3. **Upcoming events:** the Google Calendar panel, the "Add to Google Calendar" and "Open the full calendar" links, then "Weekly Events": the discussion group and introductory courses stacked, each in a panel.
4. **Projects:** just above the footer, a gallery of cards that scrolls sideways and snaps to each one (`js/gallery.js`). The first card starts inside the centre column; cards fade out as they pass either side of it. Each card is a panel like the About box, with an animated flyer in its upper part (`assets/flyers/*.webp`; a still first frame, `*-still.webp`, is shown when the visitor has asked for reduced motion). The flyers are lazy loaded: `js/gallery.js` adds `is-near` to the gallery once it is within about a screen of view, and only then does the CSS set the images. Without JavaScript the row still scrolls but shows no flyers, and the arrow buttons only appear with it.
5. **Footer:** four links in a row (the Discord button, Email us, Instagram, Newsletter), then the painting credits on one line along the bottom (they wrap on phones). On phones the Discord button takes its own row and the other three stay on one line below it.

**Boxes** are the `.panel` style in `css/styles.css`: light, translucent and grainy, after the brand's Instagram posts. They are used for the About box, the calendar, the two weekly events and the project cards.

**Type scale:** five sizes, set once at the top of `css/styles.css`: `--fs-display` (the page title), `--fs-title` (section titles), `--fs-heading` (subheadings and the hero description), `--fs-body` (text, buttons, links) and `--fs-small` (labels, details, notes). Everything uses one of these.

## Design decisions

Decided while reworking the site on 8 December 2026. The sections above describe the result; this is the list of choices, so they aren't undone by accident.

### Structure and content

- **Pages.** The home page holds the hero, About, Upcoming events and Projects. Team has its own page (`team.html`). `events.html` and `projects.html` exist but hold only their titles for now; their content stays on the home page until it's decided what moves.
- **Inner pages** use the same live background and grain as the home page, without the paintings, and open with a large page title set like the home page's.
- **Nav bar:** Team, Events, Projects, then a green (forest) "Become a Member" button linking to the Discord. Nav links are body-text size.
- **Phone menu:** a small, light, see-through panel under the menu icon, right-aligned, with plain links and no dividing lines. "Become a Member" is a green text link there, not a button.
- **Hero:** the name on one line at every width; the description on two lines on laptops and up; "See what's on" (green) and "Join the Discord" (outlined) buttons.
- **About:** no visible "About us" heading (screen readers still get one). One left-aligned box runs from "Rapid advances…" to "…School of Informatics". The goals are a tight list with the verb in bold and no numbers.
- **Upcoming events:** the hub's Google Calendar, with "Add to Google Calendar" and "Open the full calendar" links. Until an API key is added, the list shows a placeholder (faint rows and a link to the full calendar) instead of dates.
- **Weekly Events** (renamed from "Regular events"): Discussion Group, then Introductory Courses, stacked, each in a box, with the wording from `content/about-us.md`. The discussion group's day, time and place sit under its description, and "Appleton Tower 2.11" links to the map. The two course names link to their BlueDot pages.
- **Projects:** just above the footer, a sideways-scrolling gallery of cards in the same box style as About. The Crozier palette colours were tried on the cards and dropped. A faint floating glow sits under the heading.
- **Footer:** the "Join us" heading, the shed logo and name, and the old contact list are gone. It's four links in one row: a green "Join our Discord" button, Email us, Instagram and Newsletter (the Airtable form). On phones the button takes its own row and the other three stay on one line.
- **Painting credits:** one line along the bottom of the home page (wrapping on phones only).
- **Labels:** the "// …" lines above section headings are gone.

### Visual system

- **Centre column:** 760px (`--column`). The About box, the calendar and the weekly events share its width; the projects gallery starts at its left edge, and cards fade out as they pass either side of it.
- **Boxes, used sparingly:** only where they group something (About, the calendar, the two weekly events, the project cards). All use one style, `.panel`: light, see-through, softly blurred and grainy, after the brand's Instagram posts, with a thin light edge and a faint shadow.
- **Type scale:** five sizes, used everywhere: display (the page title, 24–76px, scaling with the screen), title (section titles, 30–40px), heading (subheadings and the hero description, 26px), body (18px) and small (15px).
- **Alignment:** headings and section introductions centred; text in boxes and the team list left-aligned.
- **Glows:** behind the hero text, and fainter under the Projects heading. Content always sits above them: a glow never covers text, a box or a button.
- **Footer text** is white over the Graham painting on the home page, with a soft, edgeless dark shadow behind it, and black on the inner pages.
- **Contact rows stay on one line**, shrinking a step on small phones rather than wrapping.

## Events calendar

`js/events.js` loads the next few events from the hub's public Google Calendar and lists them by date. Repeating events appear as separate dates. The calendar ID is already in `index.html`, so the "Add to Google Calendar" and "Open the full calendar" links work now.

Listing the dates on the page also needs an API key. Until one is added (or if the calendar can't be reached), the panel shows a placeholder: three faint rows and a note linking to the full calendar.

To connect it:

1. **Make the calendar public.** In Google Calendar, open the calendar's *Settings and sharing*, then under *Access permissions* tick *Make available to public* (show all event details). Under *Integrate calendar*, copy the *Calendar ID* (it looks like `abc123@group.calendar.google.com`).
2. **Create an API key.** In the Google Cloud console, create a project, enable the *Google Calendar API*, then under *APIs & Services > Credentials* create an API key. Restrict it to *HTTP referrers* (your site's domain, e.g. `https://aished.org/*`) and to the Google Calendar API only. The key appears in the page source, which is normal for public calendars, so these restrictions are what keep it safe.
3. **Fill them in** on the `#calendar` element in `index.html`:

   ```html
   <div class="calendar" id="calendar"
        data-calendar-id="abc123@group.calendar.google.com"
        data-api-key="AIza..."
        data-max-events="6"
        data-timezone="Europe/London">
   ```

Each event shows its title, time (or "All day"), location and the first two lines of its description, so fill those in on Google Calendar. Descriptions are shown as plain text.

## Before launch

- **Events calendar:** add an API key (see above).
- **Paintings:** the Crozier is 1024px wide, which is fine up to laptop size but soft on very large screens. The Graham original (`graham-wandering-shadows.jpg`, 4001px, 4.2 MB) is kept for reference; the page loads `graham-wandering-shadows-2400.jpg`, a 2400px copy (650 KB). If you replace the original, regenerate the copy. Check the image terms of whichever versions you use.

## The background

`js/field.js` draws one canvas fixed behind the whole page, so the sections read as a single surface rather than separate tiles. It is modelled on the brand slide background `../AISHED branding/Powerpoint Backgrounds/3.png`: round, translucent discs of green, terracotta and pink on brand grey (`mist`), under heavy grain. They overlap so the overlaps show, and grey shows between them.

The canvas is transparent and sits between the page ground and the text. Two paintings (`.page-painting`) sit under it, full width: Crozier's *Edinburgh* at the top, shown whole behind the nav bar and opening text and fading out at its bottom, and Graham's *Wandering Shadows* at the end of the page, behind the projects gallery and the footer, its clouds fading into the grey above. Each painting's `data-over` attribute in `index.html` sets how strong the blobs are over it (0.6 and 0.55); `field.js` eases that back to full blobs over each painting's fading edge, and clears the blobs entirely over the Graham's dark foreground behind the footer. Each painting also has its own coarse grain (soft-light) and is slightly desaturated, so it blends into the grainy field.

- **Blobs:** six soft colour blobs, each a small physics body. Each is pulled towards a slowly wandering anchor, pushed away from the others when they crowd, and damped so it never overshoots. The anchors keep wandering (`CONFIG.drift`, `CONFIG.driftSpeed`), so the blobs never come to rest.
- **Pointer:** moving the cursor pushes nearby blobs and drags them along with its motion.
- **Scrolling:** the blobs slide up past the page a little slower than the text, eased in over about a quarter of a second (`CONFIG.parallax`, `CONFIG.scrollEase`), so they glide rather than jump with each wheel notch. Bigger blobs slide less, which adds some depth. The slide is capped at 12% of the screen height (`CONFIG.scrollMax`) and then eases off (`CONFIG.scrollReturn`), so a fast scroll never shoves a blob off screen to spring back later; the blobs keep floating throughout.
- **Sizes:** the six blobs are deliberately uneven (radius 12% to 44% of the larger screen side) and placed off-balance, set in `ANCHORS`.
- **Planes:** off by default. `CONFIG.facets = true` gives each blob a soft-edged flat plane (chalk or oak), and turns on a brightness floor that keeps text readable over the shadow planes.
- **Colours:** the blobs use `fern` (green), `rust` (terracotta), `blush` (pink), `sage` and `chalk`, all on a `mist` ground. `field.js` reads the hex values from the CSS tokens, so the build script controls them. Each section's `data-field` attribute lists six of those names, and the blobs ease towards them as the section reaches the middle of the screen.
- **Overlaps and noise:** green blobs are drawn with multiply blending, so where two overlap they darken each other, as on the slide; the other blobs lie on top normally. A chromatic noise of red, green and neutral specks (`CONFIG.noise`, 0.2) is laid over the blobs only, leaving the grey between them clean apart from the page-wide grain. The noise is shifted with the scroll, so it stays on the page like printed texture rather than sliding over it.
- **Grain:** a single SVG noise layer (`<svg class="grain">` in `index.html`) covers the whole page and scrolls with it, over everything with overlay blending, the same recipe as the original generator but heavier: 55% opacity, `baseFrequency` 0.72 and 4 octaves. Raise the opacity for more grain; lower `baseFrequency` for coarser grain.
- **Floating glows:** the hero text, and more faintly the Projects heading (`.glow--faint`), each have two round glows behind them (the `.glow` class), light grey behind the black text, that float on their own slow loops and slowly grow and shrink. They are unequal, one big (`--glow-a`) and one small (`--glow-b`), each pushed off-centre to its own side (`--a-x`/`--a-y`, `--b-x`/`--b-y`). The footer's white text has a still, soft dark shadow behind it instead. Content always sits above the glows: every block in a section except the glow's own box is raised one level (`z-index: 1`), the footer sits above `main`, and the header above both. Elsewhere text sits straight on the field.

### Tuning

Every setting is in `CONFIG` at the top of `field.js`. You can also adjust them live in the browser console, for example:

```js
AISHEDField.config.drift = 0.2        // anchors wander further
AISHEDField.config.pointerPush = 1600 // the cursor shoves harder
AISHEDField.config.facets = true      // turn the flat planes on
```

### Accessibility and performance

- **Text colour:** black or white, whichever has more contrast. Black on the field, the cards and the top of the page; white on the green buttons (5.6:1, against 3.8:1 for black), on hover states, and in the footer over the Graham's dark foreground.
- **Measured** (before this session's redesign, so worth repeating): a test froze the glows at six points in their loops, screenshotted the page with and without text (glows kept) at 1440 wide and at 390 wide, and compared every text pixel with the background behind it. Black text: at least 4.5:1 everywhere (the nav at its weakest moment; body text at least 6:1). White footer text: at least 6.6:1. The only failures were the green buttons' own white text, measured against the painting rather than the button.
- **Header:** transparent, and it scrolls away with the page rather than sticking, so it never sits over other text.
- **Focus ring:** Saltire blue (4.2:1 on mist).
- **Reduced motion:** if the visitor's system asks for reduced motion, the field holds still and only changes colour between sections.
- **Speed:** the canvas renders at half screen resolution (`CONFIG.resolution`), so each canvas pixel is a 2px speck of noise; it is scaled up with `image-rendering: pixelated` to keep the specks crisp. Drawing pauses when the tab is hidden.
- **No JavaScript:** a static CSS gradient on `<html>` shows before the script runs, or if it doesn't run.

## Colours

Every colour is defined once, in `tools/palettes/build_edinburgh_palettes.py`, with a one-word Scottish or Edinburgh name. Running

```
python3 tools/palettes/build_edinburgh_palettes.py
```

regenerates:

| File | What it is |
| --- | --- |
| `css/palette.css` | `--edinburgh-<name>` tokens the site uses |
| `tools/palettes/edinburgh-palettes.css` | the same tokens, plus `.preset-<palette>` grainy gradient backgrounds and `.grainy-bg`, for posters and slides |
| `tools/palettes/edinburgh-palettes.json` | design tokens and blob layouts for the grain generator |
| `tools/palettes/edinburgh-palettes.gpl` | palette for GIMP, Inkscape and Krita |
| `tools/palettes/edinburgh-palettes.svg` | swatch sheet for Figma, Illustrator and Inkscape |

Five palettes: the AISHED brand colours (`../AISHED branding/colour hex code.txt`, plus the site's tints) merged into palettes drawn from William Crozier's *Edinburgh (from Salisbury Crags)* and retuned to the brand's Instagram posts. Each has five colours in fixed roles, and may list supporting colours. Every brand colour is used; the script checks this.

| Palette | Light | Shadow | Anchor | Highlight | Accent | Supporting |
| --- | --- | --- | --- | --- | --- | --- |
| Meadows | inverleith #CFE3C9 | tartan #4E5F25 | moss #5B7A46 | braid #8DAA7C | links #26901E | holyrood #017744 |
| Castle Rock | haar #D2D2D2 | kelpie #213261 | loch #586C7C | firth #8FA1B0 | saltire #005EB8 |  |
| Old Town | cairngorm #E6E5D6 | coo #945B0E | hogmanay #B8860B | lothian #D4AF60 | gorse #C99A1A |  |
| Salisbury Crags | unicorn #D9BDBA | craigleith #663826 | hutton #A8684B | portobello #BF9580 | lothians #9E2A2B |  |
| New Town | harl #F4F4F0 | greyfriars #3E3B34 | munro #7D6D52 | sandstone #C2BEA6 | heather #7A63B0 |  |

Where the site uses them (each page sets `data-theme` on `<html>`; see Page themes in `css/styles.css`):
- **Home** mixes palettes: Meadows blobs (tartan, braid, inverleith) with Salisbury Crags rims (portobello and unicorn), on Castle Rock haar; holyrood buttons, saltire focus ring.
- **Events:** Castle Rock, over Guthrie's *Oban*; saltire buttons.
- **Team:** Salisbury Crags, over Cameron's *Ben Ledi*; lothians buttons.
- **Projects:** Old Town, over Guthrie's shepherd boy; coo buttons.
- **Text:** black, or white on buttons and black.

## Brand

- **Logo:** the simple shed mark, `assets/logo/shed-mark.svg`, inlined in the header so it takes the text colour. The favicon is `assets/logo/shed-icon.png`, a 256px copy of `variations/shed.png` cropped to the shed.
- **Type:** the brand fonts, self-hosted from `assets/fonts` (all SIL Open Font Licence). Open Sauce Sans Bold for all titles, bold text, the AISHED wordmark, nav links and buttons; Open Sauce One Light for body text, labels and metadata. The Play files are kept in `assets/fonts` but the site doesn't use them.
- **Layout:** headings and section introductions are centred; text inside boxes, and the team list, is left-aligned. The home page opens with the Crozier painting behind the nav bar and the hub's name and description.
- **Paintings:** William Crozier, *Edinburgh (from Salisbury Crags)*, c. 1927, and Peter Graham, *Wandering Shadows*, 1878. They are credited on one line along the bottom of the home page.
