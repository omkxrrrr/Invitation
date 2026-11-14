# Aarti & Tejas — Invitation Site

A scroll-driven wedding/engagement invitation. Each section pins in place
while you scroll, then slides or fades aside to reveal the next — built
with React, GSAP ScrollTrigger, and Framer Motion.

## Run it

```bash
npm install    # fixes the native-binding error if you see one — see note below
npm run dev
```

> **Note:** the `node_modules` in this zip was installed on Windows and
> won't run on Mac/Linux (a native binary mismatch in `rolldown`, vite's
> bundler). Delete `node_modules` and `package-lock.json` and run
> `npm install` fresh on your machine before `npm run dev`.

## Structure

```
src/
  theme.css              design tokens: colors, fonts
  lib/Chapter.jsx         reusable "pin, then slide/fade away" scroll section
  components/
    Hero/                 mandap arch, names, date
    Story/                how you met
    Timeline/              event schedule (Haldi/Sangeet/etc.)
    Countdown/             live countdown to the big day
    Venue/                 address + Google Maps link
    Gallery/               photo grid (placeholders — swap in real photos)
    PhotoShare/            guests upload + view a shared photo wall
apps-script/
  Code.gs, SETUP.md        backend for the guest photo wall (Google Sheets + Drive)
```

## Things to edit before sharing

**Dates, names, venue, and the event schedule all live in `.env`** at the
project root — edit that one file, restart `npm run dev`, done:

```
VITE_BRIDE_NAME=...
VITE_GROOM_NAME=...
VITE_WEDDING_DATE=2026-12-19T18:00:00
VITE_VENUE_NAME=...
VITE_EVENT_1=Haldi;;17 December 2026;;10:00 AM;;Deshmukh Residence
...
```

A few things aren't date/venue data and still live in the component files
(marked `// EDIT ME`):

- `Story.jsx` — your own story, as prose
- `Gallery.jsx` — swap the placeholder frames for real photo imports
- `apps-script/Code.gs` + `.env`'s `VITE_PHOTO_SCRIPT_URL` — the guest
  photo wall backend (steps in `apps-script/SETUP.md`)

## Design

Palette: warm ivory (`#fbf6ea`) + cream + gold (`#c6a15b`) with a deep
maroon accent (`#7c2440`) — a daytime ceremonial look. Display type is
Cormorant Garamond, with Parisienne for the couple's names/eyebrow labels
and Poppins for body text.
