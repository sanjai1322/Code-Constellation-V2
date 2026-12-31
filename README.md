# Code Constellation website

Light-theme studio site for Code Constellation — *From idea to orbit.* Built in Tamil Nadu, India; working worldwide.

The deployable site is the buildless static folder `dist/` (HTML, CSS, JS, local assets). The interaction patterns follow https://two26.studio/ (see `docs/REFERENCE-CHECKLIST.md`), with our own brand, content and artwork.

## Run

```bash
python tools/serve.py
```

Then open http://127.0.0.1:8765/.

## Vercel

Import this repository with Root Directory left at the repository root (`./`),
Framework Preset **Other**, and Production Branch **main**. The root
`vercel.json` generates the pages and publishes `dist/`. No dependency install
is needed. `cleanUrls` serves `/about` and `/work/...` from their HTML files;
the published `404.html` handles unknown URLs with the custom error page.
Do not add a catch-all rewrite to `index.html`, since this is a multi-page site.

Unknown paths return the custom page with HTTP 404 locally. Preview it directly at `/404.html`.
The 404 page uses three independent transparent character animations in
dist/assets/404/: coder-loop.webm, designer-loop.webm and
companion-loop.webm. Each has an animated WebP fallback and matching poster.
The supplied clips are keyed from chroma green, despilled and joined with an
eight-frame circular dissolve, giving 184-frame / 7.667-second forward loops
at 24 fps. Character layers preserve their portrait proportions, with separate
desktop and mobile positions; the companion is scaled below human height.
Pause, reduced-motion, offscreen and background-tab controls apply to every layer.
The older combined trio assets are retained as a fallback archive and are no
longer loaded by the 404 page. Run `node tools/build-pages.mjs` after page edits.

## Search, AI search and share previews

Everything lives in `tools/seo.mjs`: the title and description Google shows for each page, the share card, the structured data, `sitemap.xml`, `robots.txt` and `llms.txt`. `node tools/build-pages.mjs` writes it all.

- New project: add one line for it in `PROJECT` at the top of `tools/seo.mjs`, and a 1200 x 630 picture at `dist/assets/share/<slug>.jpg`. The build prints a reminder if the line is missing.
- Then run `python3 tools/pictures.py` (makes the share picture and the phone copies that are missing) and `node tools/check-search.mjs` (checks every page; nothing should be left to fix).
- Every publish tells Bing and the other IndexNow engines which pages changed. Google reads the sitemap by itself.
- Questions on the home page: edit them in `dist/index.html`. The structured data and `llms.txt` follow by themselves.
- Dates look after themselves: `tools/page-dates.json` remembers a fingerprint of the words and pictures of every page, and a page gets a new date only when those change. Commit that file with your change.
- File versions look after themselves: on Vercel the build adds a fingerprint (`?v=...`) to every script, style and picture. Browsers keep them for a year and still see a change at once.
- Phone pictures: `<name>-m.webp` next to `<name>.webp` in `dist/assets/work/` is the copy phones load.
- On Vercel the build also turns `/work.html` links into `/work`, so nothing goes through a redirect.
- Addresses never show a `#`. `/services` and `/contact` are the home page opened at that place: `rewrites` in `vercel.json`, `PLACES` in `dist/js/site.js`.

## Contact form

The form (`contactDialog` in `tools/build-pages.mjs`, sending in `dist/js/site.js`) posts to our own Google script "Website form". The script saves the enquiry in the tab Enquiries of the Google Sheet "Code Constellation website" and emails codeconstellation.business@gmail.com. Reply in Gmail goes to the visitor. If Google cannot be reached, the visitor sees it, keeps the text and gets a link that opens the email app with everything filled in.

- Code: `tools/google/form`. It belongs to the Sheet (Extensions, Apps Script) in the account sanjai131418@gmail.com. The copy here has no key.
- After a change in Google: Deploy, Manage deployments, pencil, New version. That keeps the address. A "New deployment" would make a new address, and then `FORM` in `build-pages.mjs` has to change.
- Every morning at about 10:30 the script tests the form through the address it finds on the live /contact page and opens the main pages. Results: tab Checks.
- Robots: a hidden field (`homepage`) marks them as Spam in the Sheet, without an email. At most 30 enquiries in ten minutes.

## Numbers

- Visitors: Metricool, brand sanjai.builds, website codeconstellation.in. `dist/js/site.js` asks for their counting picture, with no cookie and no outside script. Only codeconstellation.in is counted.
- Do not count ourselves: open https://codeconstellation.in/?team once in each browser we use. That browser is never counted again.
- Google: `tools/google/numbers`, a second script. Every morning at about 10:00 it reads Search Console and hands the numbers to the form script, which writes them into the Sheet. It uses the Google Cloud project "Code Constellation" (id code-constellation). The form does not depend on it.
- The daily report is a scheduled task in Claude: "Code Constellation daily website report", 11:24.
- `/privacy` says in plain words what the form and the counter do. Change it when they change.

## 3D websites page

`/3d-websites` is for people who search for a studio that builds 3D websites: `threePage` in `tools/build-pages.mjs`, `three.css`, `three.js`. Its search words are in `tools/seo.mjs`, its share picture is `dist/assets/share/3d-websites.jpg`.

- `SHOW_3D_PAGE = false`: online, but no page links to it and search engines are told to leave it out. `true`: linked from Home (3D and motion card), Work and the footer, and listed in the sitemap and `llms.txt`.
- "Start" opens `/play/breathe-out` full screen. It is only loaded then (about 7 MB).
- The questions are in `THREE_ASKED`. No prices, no promises about time.

## The opening of the home page

The loading screen is at the top of `dist/index.html` (markup and logic) and in `dist/css/home.css` (`.opening`). It waits for the letters, the hero pictures and the scripts, never longer than 6.5 seconds, and shows once in a visit: not on a reload and not when somebody comes back. What is further down the page loads later on purpose: pictures with `data-later` and `data-poster`, the flight (`.sky.is-near`), and the `later()` jobs (see "Work that can wait" in `dist/js/site.js`). Keep the hero pictures in both formats (`.avif` and `.webp`).

## From page to page, and back

All of it is in `dist/js/boot.js` (before the first paint) and `dist/js/site.js` ("Curtain", "The next page is fetched", "Places", "Start").

- **The curtain** closes at the click (0.42 s) and opens in 0.62 s. The browser moves it by itself (`element.animate`), so it stays smooth while the page is busy. Never move it with GSAP: GSAP reads the `translateY(100%)` in the CSS as pixels, and the closing curtain then moves below the screen where nobody sees it.
- **The next page** is on its way before the click: `CC.warm` fetches the page when the mouse rests on a link or a finger touches it, then its styles, scripts and first picture. Browsers may keep a page for two minutes (`Cache-Control` in `vercel.json`). The styles and scripts of the other kinds of pages come in when the current page has loaded (`<template id="comes-next">`).
- **Behind the curtain** a page builds what the first screen needs, measures itself once, waits a moment for its pictures and then opens. Everything else is a job for `CC.later(job)`: in small pieces, a moment later or with the first scroll.
- **Back** ends exactly where they were. Every step in the browser's history has a number (`history.state.cc`); the place is kept under it in `sessionStorage` (`cc-places`) until the tab closes. A page script that has something of its own to remember adds it with `CC.keep.push(() => ({ film: now }))` and finds it again in `CC.back`.
- **"All work"** on a project goes back to where they came from, and says "Back" when that was the homepage. After a few projects in a row it opens the list at the last one.
- **The contact window** and the "Services" jump are steps of their own: back closes the window, or leads to where they jumped from.
- **While scrolling is held** (window open, page changing) the scrollbar stays on computers, or the whole page jumps sideways. The window itself must still scroll (`data-lenis-prevent`): on a 1366 x 768 laptop the Send button is below the edge.
- Most browsers keep the last pages in memory and show them at once on back, without a curtain. Test both ways.

## Structure

| Path | Purpose |
| --- | --- |
| `dist/index.html` | Homepage (hand-written) |
| `dist/about.html`, `dist/work.html`, `dist/work/*.html`, `dist/404.html` | Generated by `tools/build-pages.mjs` — edit content there, then run `node tools/build-pages.mjs` (it also rewrites the project cards in `dist/index.html` between the `work-cards` markers) |
| `dist/css/site.css` | Tokens, base type, header, buttons, curtain, cursor, dialog, footer |
| `dist/css/home.css`, `about.css`, `case.css`, `work.css` | Page styles (project cards and type chips are shared in `site.css`) |
| `dist/js/boot.js` | Runs before paint: decides whether the page starts with the opening, behind the closed curtain or as it is, and looks up where the visitor was |
| `dist/js/site.js` | The only owner of Lenis and the Lenis ↔ ScrollTrigger bridge; header, page transitions, anchors/deep links, dialog, cursor, footer motion |
| `dist/js/home.js` | Hero, ribbon, pinned intro, marquee, project cards, services journey + clips, card deck, FAQ |
| `dist/js/about.js`, `case.js`, `work.js`, `sound.js` | About motion, case-study motion, Work-page filters, opt-in ambience |
| `dist/js/liquid-carousel.js` | Liquid-glass Selected Work carousel (Three.js module), loaded on demand by `home.js` |
| `dist/js/sound.js` | Sound engine (all pages); see "Sound" |

Each animated element has exactly one controller; the ownership list is at the top of `js/home.js`.

## Services journey

The winding line is generated at runtime from the real positions of the illustrations (the services-journey `build()` in `js/home.js`). Segments are cubic curves whose handles never point upward, so the line is monotonic in Y: a fixed viewport line (62% of the height) maps to exactly one point, which is where the stroke ends and the marker sits. Geometry is rebuilt on ScrollTrigger refresh, after fonts load and on any size change of the journey. On mobile the illustration sits on the line's side and the text column on the other, and the line exits each illustration sideways into the free channel.

Clips play only while visible and the tab is visible; the "Pause animations" button pauses them; reduced motion shows posters only. Safari (no VP9 alpha) gets animated WebP that swaps back to the poster when paused.

## Selected work carousel (liquid-glass lens)

`js/liquid-carousel.js` (ES module, loaded on demand by `home.js`) renders the carousel with **Three.js r169** (MIT, vendored at `assets/vendor/three/`):

1. The six project panels are drawn into an off-screen `WebGLRenderTarget` (4× MSAA).
2. A full-screen shader refracts that target through an animated glass lens: a rotated ellipse with a wavy rim, chromatic dispersion toward the edge, an inner glow, a coloured rim ring, a halo and a moving shimmer band.
3. Motion: target/current scroll with a glide factor, drag inertia, delayed snapping, speed-based shrink, panels that bow against their motion, image glide inside each frame, a GSAP entry (small scattered images rise, grow into the strip, then the glass develops) and a focus state (the selected project scales up, neighbours dim, the glass eases back).

The starting values are the reference component's settings, kept in `SETTINGS` at the top of the module: `panelHeight 450, gap 12, glide 0.075, wheelSensitivity 1, snap true, snapDistance 60, snapDelay 120, speedShrink 60, lensShape "circle", lensRotation 65, lensWidth 0.565, lensHeight 1, lensX 0.5, lensY 0.5, dispersion 11, zoom 0, blur 0, glow 4.2, blueRing 6, blueColor "#009dff", shimmer true, rimWave 0.6, entryAnimation true, focusScale 1.18, pixelRatio 2`, with the background set to Starlight `#F1F2FB`.

- Titles, type labels, the counter and the "View project" link are HTML outside the canvas.
- Horizontal drag, horizontal trackpad swipe, previous/next buttons, ←/→/Home/End, Enter to select and Escape to close. Vertical wheel and vertical touch scrolling always scroll the page (`touch-action: pan-y`).
- Three.js downloads only when the section is near; rendering runs only while the stage is visible and the tab is visible (and only while moving when "Pause motion" is on); device pixel ratio is capped at 2; textures, materials, geometry, the render target and the context are released on `pagehide` and rebuilt on back/forward restore.
- Reduced motion, no WebGL2, software-only rendering or a lost context fall back to the static project card list.
- `?glass-test` enables software WebGL and a test hook for automated checks.

**About the reference.** The lens shader and its optical defaults are adapted from Liquid Carousel by [@luxarma](https://luxarma.fr), module version kpCFFax8ciLkuLf0kMrs: https://framer.com/m/liquid-glass-carousel-SkrkTr.js@kpCFFax8ciLkuLf0kMrs. Its height-normalized lens axes, angular tangential distortion, 16-sample chromatic dispersion, rim highlights and shimmer are preserved. The site integration provides navigation, visibility/paused rendering, resource cleanup and accessible fallbacks. Panel sizing follows the reference's container-height and mobile-width limits.

## Work page and card hover

`work.html` lists every project with type filters (All / Client work / Concept / Unofficial concept / Lab). Cards share one hover, adapted from the reference recording: a blob in the project's palette colour grows from the corner the pointer entered, then a detail crop of the cover follows it; leaving reverses it. Colours and crop focus points are set per project in `CARD_STYLE` in `tools/build-pages.mjs`. Touch and reduced motion get a simple, static card.

## About page

One page, six parts, each with one job (template: `aboutPage()` in `tools/build-pages.mjs`, styles: `css/about.css`, motion: `js/about.js`):

| Part | What it does |
| --- | --- |
| Stage | Title, the illustrated duo, one sentence and three facts, all inside the first screen. The duo's height is worked out from the title, so the two never touch. Phones load `studio-duo-sm.webp`. |
| Mission and vision | Words light up while they pass the screen. |
| Story | One drawing made of stars. Scroll 0 to 45%: designer, developer and automation are three lonely stars that find each other. 50 to 100%: they fly to their places in our mark, the other stars and the seven services join, the line draws, the mark fades in. Star positions: `MARK_STARS`; names: `STORY_SERVICES`. |
| Team | A night panel with one glitter star for each person. See below. |
| Values | Five rows. The one in the middle of the screen is lit and the companion acts it out (`pose` in `VALUES`). |
| Client journey | Three stages with the twelve services, and one link to `/services`. |

The header gets light letters (`.on-night`) while it lies on the night panel. Without JavaScript or with reduced motion the page shows every drawing in its finished state.

### Team cards and photos

Each card has its own colour (`tone` in `TEAM`: blue, violet, silver). The star behind the name is drawn live by `js/about-stars.js` (WebGL, loaded only when the team comes near): thousands of small mirrors, lit by a lamp that drifts slowly, follows the scroll and goes to the mouse. It stops when it is out of view or when "Pause motion" is on. Browsers without WebGL show `assets/team/star-<tone>.webp`; a machine that is too slow keeps the still star.

The cards are complete without photos. To add one:

1. Cut the person out (transparent background), 4:5, at least 1000 x 1250, front facing, feet of the picture at the bottom edge. Save it as `dist/assets/team/sanjai.webp`, `subhiksha.webp` or `sandeep.webp`.
2. Run `node tools/build-pages.mjs`. The person stands in front of the star, the name stays readable on the dark foot of the card.

Only names and roles are shown; there are no biographies, links or credentials.

## Sound

`js/sound.js` plays real recordings, mixed as one piece in D major: `assets/sound/day.mp3` (felt piano, plucked cellos, strings, harp) and `night.mp3` (the same bars with a quiet organ, for the flight through the stars) as seamless loops, and `kit.mp3`, all small sounds in one file (our own clicks, pops and whooshes, harp, vibraphone). Off by default; nothing is downloaded before a visitor turns it on. Once on, it stays on for the session and the music goes on where it was on the next page. Hover and tap sounds, a note for each website that passes in the flight and for each stop on the services line, a card flick, and the music moves "to the next room" behind the contact window. Instruments: Versilian Community Sample Library and VSCO 2 Community Edition (CC0). Add `?sfx-debug` to log sound errors.

## Motion control

Everything animates by default. One "Pause motion" button in the corner dock (every page) stops looping motion everywhere — hero clip, marquee, ribbon, orbit star, service clips, carousel shimmer, the team stars on About — and is remembered for the session. It is kept because WCAG 2.2.2 requires a way to stop motion that loops for more than five seconds. Reduced-motion users get static versions.

## Third-party code and fonts

- GSAP and ScrollTrigger 3.14.2 — GreenSock standard licence (https://gsap.com/standard-license).
- Three.js r169 — MIT (`dist/assets/vendor/three/LICENSE`), from the npm registry (integrity `sha512-Ed906MA3…`).
- Lenis 1.1.20 — MIT.
- Geist and Geist Mono — SIL Open Font License 1.1.

## Content notes

- Poppio and Vespera are concepts; their briefs and deliverables are marked "awaiting content".
- Tesla Roadster is clearly labelled as unofficial, with no affiliation.
- Sanjai creative portfolio is a lab project built around an interactive 3D head; its technology stack is marked "awaiting documentation".
- Team: Sanjai — Founder & CEO; Subhiksha — COO & Automation Engineer; Sandeep — Lead Editor. No photos yet: the cards show each person's star.
- The contact form opens an email draft; nothing is sent or stored.

## Characters and artwork

The approved characters are the illustrated coder and designer and the smooth 3D blue mascot (curled cyan/lavender crest, ivory face, star-highlighted eyes, orbital C chest emblem). The earlier hand-drawn blue companion is **rejected** and has been removed from the site; do not reintroduce it or mix mascot identities.

| File | Pose | Used on |
| --- | --- | --- |
| `assets/hero-coder.webp`, `assets/hero-designer.webp` | Holding boards (straight crops of `assets/mascots.png`, faces untouched) | Home hero |
| `assets/mascot-wave.webm` / `.webp` / `-poster.webp` | 3D mascot waving (animated, transparent) | Home hero |
| `assets/characters/coder-present.webp` | Presents to his right | Home Work heading |
| `assets/characters/designer-present.webp` | Presents to her left | Home Services heading |
| `assets/characters/coder-wave.webp`, `designer-wave.webp` | Waving | Footer contact point (all pages) |
| `assets/characters/mascot-front.webp` | 3D mascot, front | Home FAQ |
| `assets/characters/mascot-hello.webp` | 3D mascot, waving | Contact dialog |
| `assets/characters/mascot-jump.webp` | 3D mascot, jumping (spare) | — |
| `assets/characters/mascot-point.webp` | 3D mascot, pointing | 404 page |
| `assets/characters/mascot-wave.webp` | 3D mascot, waving (spare) | — |

The pose PNGs were supplied as AI-assisted reproductions of the approved sheet; they were trimmed and exported to WebP with alpha and explicit dimensions (no recolouring or redrawing).

The hero mascot clip was re-keyed from the original green-screen source (`Mascot_character_waving_animatio…mp4`): green-excess matte, despill, interior holes filled so the eyes stay solid, edge colour taken from the nearest solid body pixel. Outputs: VP9-alpha WebM (Chrome, Firefox, Edge), animated WebP fallback (Safari), WebP poster.

The hero boards show two brand pillars, using the supplied illustrations (`assets/boards/board-build.webp`, `board-brand.webp`, generated from the prompts in `docs/HERO-BOARD-PROMPTS.md`): **Build** on the coder's board and **Brand** on the designer's, painted on with a brush-stroke mask. The official mark (master SVG, never redrawn) spins into the Brand board's empty circle.

Service illustrations are the transparent clips in `assets/services/` (VP9-alpha WebM, animated WebP fallback, PNG poster). The supplied logo is unchanged at `assets/cc-mark-light.svg`.

### Character prompt (for new poses)

Attach the approved character sheet every time and generate one PNG per pose:

> Preserve the exact approved character's face, silhouette, proportions, costume, materials and colors. Change only the requested pose: [POSE]. For the mascot preserve the smooth 3D cobalt body, single curled cyan/lavender crest, ivory face, star-highlighted navy eyes, lavender cheeks and feet, and orbital C chest emblem. For humans preserve the original hand-drawn style and exact outfits. One full-body character, all limbs within frame, clean transparent alpha background, no ground shadow, no haze, no labels or decorative borders. Never substitute the rejected hand-drawn blue companion.

## Brand book

Layout and copy follow the Code Constellation Brand Book v1.0 (October 2026): Geist 400/500 with tight headline tracking; Geist Mono eyebrows, uppercase, tracked 14%; sentence case everywhere else; left-aligned by default with only single lines centred; graphic devices used: orbit lines, the star dot, constellation links, orbit path, a 4px dot grid (image slots) and mono technical annotations; one glow per frame. About-page mission, vision, values and client journey are quoted from the book.

## Image placeholder slots (case studies)

Each case page has a "Selected frames" gallery of reserved slots (16:9, 4:5, 4:3, 21:9 and three 1:1). To add an approved image, edit `tools/build-pages.mjs` (or the generated page) and replace the slot's `.slot-frame` element with `<img src="…" alt="…">`; the slot keeps its aspect ratio and corner radius.

## Reference research
- https://two26.studio/
- https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- https://github.com/darkroomengineering/lenis
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices

## About-page image
The About stage uses `assets/studio-duo.webp` (phones: `studio-duo-sm.webp`), a flat-bottom crop of `assets/studio-original-duo.png` (the studio's illustrated characters, not portraits of real people).
