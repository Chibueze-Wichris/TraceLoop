# TraceLoop

A scroll-driven site for **TraceLoop**, a dispatch loop for small freight brokerages that runs on free tiers and keeps a person in charge of the customer email.

The page is the pitch and the demo: scroll through one dispatcher's night minute by minute, then type a driver's reply into the sandbox at the end and watch the same parser produce the same row, the same ETA and the same draft.

> Harding Freight is fictional. TRL 4482 is invented. Every load is stamped DEMO and no message is sent anywhere: there is no backend, no key and no network call at runtime.

**Live:** https://traceloop-night.vercel.app/

## Run it

Any static server over the repo root. No build step, no dependencies, no environment variables.

```bash
python3 -m http.server 4500        # then open http://localhost:4500
# or
npx serve .
```

## Deploy

The repo is a static site: no build step, no dependencies. On Vercel, import the repo with the framework set to Other and the build command `echo static-site-ready`, output directory `.`. `vercel.json` only adds a long cache header for the two fonts. Deployed as the `traceloop-night` project, production branch `arena/e00e6632-traceloop`.

The page also works from `file://`, since everything is relative and nothing is fetched at runtime apart from the two font files in `assets/fonts/`.

## What is on the page

1. **The split.** The same minute written twice: a warm, cluttered dispatch desk on the left, a quiet trace console on the right, and a seam between them carrying a live arrival time with its margin of error. The split is used here and at the peak, and nowhere else: the four acts between them are single-column, full-width sections, and the seam and the margin labels step back while they are on screen.
2. **The chase.** Nine messages, two calls, one guess, on one ground: the statement on the left, the log growing on the right, and one amber line at the end for the hour the loop needed.
3. **47 minutes.** What the hour cost, five figures reading across the page.
4. **The same load, run twice.** The peak, and the second and last split: one scrubable clock from 18:41 to 19:28 over two columns. The left fills with dead ends, the right resolves once and stops changing, and the caliper on the seam closes from ±38 minutes to ±4.
5. **The board.** Five vetoes across the page, then five memos from five people, opened one at a time.
6. **What £0 buys.** The ledger of free ceilings as a full-width bill, the date the terms were read, and what breaks first.
7. **Run the night.** A working sandbox: paste a driver's message in Polish, English or Spanish, and the page parses it, writes the row, sets the ETA, decides the band, and drafts the customer email. Nothing is sent; the send button stays disabled until a human approves, and the status line says so.

## The demo

Five presets, all real parser paths:

| Preset | Result |
|---|---|
| Polish, with a number | 19:26, 26 min late, **auto** band (±4), draft ready for sign off |
| English, with a number | same row, same band, written in English |
| Polish, no number | no ETA, **escalate** band, holding reply |
| Hedged, so review | 19:11, 11 min late, **review** band (±9) |
| Already there | ETA cell says *at the gate*, late cell says *on site* |

The parser, the bands and the night's data live in `assets/js/night.js` and are pure functions: no DOM, no network. The page behaviour is in `assets/js/engine.js`.

## The £0 stack it argues for

Gmail trigger → Google Sheets as the single source of truth → Apps Script → WhatsApp or Telegram → Slack → Gemini free tier → a Gmail draft in shadow mode. The board section prints the ceilings these come with and the date they were read (29 December 2026). Nothing on the page claims a plan, a licence or a metric beyond that.

## Accessibility and motion

- Real text in markup, no text-in-canvas, no images of words.
- Body contrast measured on the render at ≥4.5:1, including the dim microcopy.
- The ruler is a `role="slider"` with arrow-key, Home and End support. The board is a disclosure set with `aria-expanded`. The rail is a nav of buttons. There is a skip link.
- `prefers-reduced-motion: reduce` removes every scroll effect, shows every cued item at once, and leaves the page complete and readable: the replay still has its ruler, its rows and its draft.
- No autoplaying video, no sound, no autofocus.

## Structure

```
index.html              the page, seven acts, no framework
assets/css/site.css     all styles, one file, ground and instrument tokens at the top
assets/js/night.js      sample night, lane data, parser, status mapping
assets/js/engine.js     rail, cues, caliper, replay, ruler, board, sandbox, close
assets/fonts/           Archivo and JetBrains Mono, self-hosted, latin subsets
scrollcraft/            the build brief, the score table and the fingerprint row (BRIEF.md §13 records the revision that removed the split from most of the page)
lab/                    screenshots and verification artifacts (not part of the site)
```

## Verify

The screenshots in `lab/` were taken with headless Chromium at 390 × 844, 1024 × 768, 1280 × 800, 1440 × 900 and 1920 × 1080. `lab/sheet.png` is the contact sheet.

Checked on this build: no console or page errors, no horizontal overflow, headlines holding at two lines, the sandbox fitting without an inner scroll at every tested size, all five parser outcomes, keyboard order, contrast, and reduced motion. Not checked: Safari, Firefox, a physical phone, or a screen reader with a real user.
