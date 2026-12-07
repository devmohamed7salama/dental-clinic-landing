# Smile Line — dental clinic landing page (demo)

A single-page, bilingual (Arabic / English) dental clinic landing page built as a portfolio piece.
Arabic is the default; the switch in the header flips the whole page to English (LTR) and the choice
is remembered in `localStorage`.

**This is a demo.** The clinic is fictional, the address, phone number, statistics and testimonials are
illustrative, the booking form sends and stores nothing, and the case study describes design decisions
rather than patient outcomes.

## Run it

Open `index.html` in a browser. No build step, no npm, no framework.

To publish it, drop the whole folder on any static host:

- **GitHub Pages**: push the folder to a repo, then Settings → Pages → Source: `Deploy from a branch`,
  branch `main`, folder `/ (root)`.
- Netlify / Vercel / Cloudflare Pages: upload the folder, no build command, publish directory `/`.

## Structure

```
index.html            all markup + all copy (both languages, inline)
assets/css/style.css  styles, one file, mobile-first breakpoints
assets/js/main.js     language switch, mobile nav, GSAP animation, demo form
assets/img/           hero.jpg, clinic.jpg, tools.jpg (Pexels, free license — see CREDITS.md)
assets/favicon.svg    tooth mark
```

## Editing the clinic details

Every piece of copy lives in `index.html` on the element itself:

```html
<h2 data-ar="النص العربي" data-en="English text">النص العربي</h2>
```

`data-ar` is the Arabic version, `data-en` is the English one, and the element's own text is the
Arabic fallback that shows before JavaScript runs. Placeholders use `data-ar-ph` / `data-en-ph`.

The phone number appears as `0100 000 0000` in three places (hero button, contact panel, footer) and
the call / WhatsApp controls are `<button data-demo-action>` on purpose — they show a demo notice
instead of dialling. To make them real:

1. Replace the number text and turn each `data-demo-action` button into
   `<a href="tel:+20...">` or `<a href="https://wa.me/20...">`.
2. In `assets/js/main.js`, replace the demo `submit` handler with a real endpoint or a
   `wa.me` deep link built from the form fields.

## Tech

- Plain HTML, CSS and vanilla JS. GSAP 3 + ScrollTrigger from jsDelivr for the hero tooth drawing,
  scroll reveals, counters and the case-study wipe.
- Design rules: blue palette, **zero border radius anywhere** (enforced globally in `style.css`),
  full-bleed photo hero with a dark blue overlay, logical CSS properties so RTL and LTR mirror cleanly.
- `prefers-reduced-motion` is respected: animations are skipped and content renders in its final state.
- Fonts: IBM Plex Sans Arabic (Arabic) and Inter (English), both from Google Fonts.

## Browser support

Evergreen Chrome, Edge, Safari and Firefox. `100svh` and logical properties are used for the hero and
layout; older browsers fall back gracefully.
