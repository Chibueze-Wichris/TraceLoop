# TraceLoop

A scroll-driven site for **TraceLoop**, a dispatch loop for small freight brokerages that runs on free tiers and keeps a person in charge of the customer email.

The page is the pitch and the demo: scroll through one dispatcher's night minute by minute, then type a driver's reply into the sandbox at the end and watch the same parser produce the same row, the same ETA and the same draft.

> Harding Freight is fictional. TRL 4482 is invented. Every load is stamped DEMO and no message is sent anywhere: there is no backend, no key and no network call at runtime.

**Live:** https://traceloop-night.vercel.app/

**Positioning:** UK brokers and forwarders only, sterling only, three plans: [`docs/POSITIONING.md`](docs/POSITIONING.md).

**Production:** the same parser behind `/api`, with Gmail, Sheets, WhatsApp, Telegram and Slack or Teams, on your own keys. Runbook: [`docs/PRODUCTION.md`](docs/PRODUCTION.md).

## Run it

Any static server over the repo root. No build step, no dependencies, no environment variables.

```bash
python3 -m http.server 4500        # then open http://localhost:4500
# or
npx serve .
```

## Test it

```bash
npm install                  # once: playwright-core plus a bundled Chromium
node tests/run.mjs           # 45 checks: repo, API, frontend, the log
node tests/run.mjs --only api
node scripts/test.mjs        # the 21 parser checks
```

Every check is tagged with the instruction it validates, so the suite re-measures what
`docs/INSTRUCTION-LOG.md` recorded rather than trusting the note: the six acts, the price
acts on both bases, the two buttons, the contrast, the API's refusals. A changelog entry
with no check fails the run. The runner starts its own dev server, writes
`lab/test-report.md`, and exits 1 on any failure. From now on a change ships with its
Playwright and API checks in the same commit.

## Deploy

The site is static: no build step and no runtime dependencies. `package.json` exists for the test suite only, its two dev dependencies are never shipped, and no build script is defined. On Vercel, import the repo with the framework set to Other and the build command `echo static-site-ready`, output directory `.`. `vercel.json` adds the cache headers: no-cache for the page, revalidate for the css and js, a long immutable cache for the two fonts, no-store for the API. Deployed as the `traceloop-night` project, production branch `arena/e00e6632-traceloop`.

The page also works from `file://`, since everything is relative and nothing is fetched at runtime apart from the two font files in `assets/fonts/`.

## What is on the page

1. **The gap.** One stage, no columns: "Forty one messages. No ETA.", the three unread messages that carry the answer in pieces, then a rule and the same minute resolved: "One trace. The answer in the row." The split screen is gone from the head; it survives only at the replay, where the comparison is the layout, and at the close, where it collapses.
2. **The chase.** Nine messages, two calls, one guess, on one ground: the statement on the left, the log growing on the right, and one amber line at the end for the hour the loop needed.
3. **47 minutes.** What the hour cost, five figures reading across the page.
4. **The same load, run twice.** The peak, and the only split left: one scrubable clock from 18:41 to 19:28 over two columns. The left fills with dead ends, the right resolves once and stops changing, and the caliper on the seam closes from ±38 minutes to ±4.
5. **The price.** What a desk costs the customer, on one warm ground, as three plans in sterling: Starter at £239 a month or £1,500 a year, Pro at £499 a month or £2,500 a year, and Bigger operations quoted per desk. Two brand buttons above the cards, the active one filled amber and marked "showing", open on Annual and swap the card set whole: Monthly shows three cards priced by the month, Annual shows three priced by the year, with the saving over twelve monthly payments (£1,368 on Starter, £3,488 on Pro). Every figure is a UK price, for UK customers, and no dollar sign appears on the act. The only cards on the page. It is the customer's cost, never the seller's running cost.
6. **Run the night.** A working sandbox: paste a driver's message in Polish, English or Hinglish, and the page parses it, writes the row, sets the ETA, decides the band, and drafts the customer email. Nothing is sent; the send button stays disabled until a human approves, and the status line says so.

## The demo

Five presets, all real parser paths:

| Preset | Result |
|---|---|
| Polish, with a number | 19:26, 26 min late, **auto** band (±4), draft ready for sign off |
| English, with a number | same row, same band, written in English |
| Polish, no number | no ETA, **escalate** band, holding reply |
| Hedged, so review | 19:11, 11 min late, **review** band (±9) |
| Already there | ETA cell says *at the gate*, late cell says *on site* |

The parser lives in `shared/parse.js`, with the lane tables in `shared/lanes.js`. It is one file, loaded by the page and required by the API, so the sandbox and the server cannot drift apart. The demo scenario and its copy are in `assets/js/night.js`; the page behaviour is in `assets/js/engine.js`.

## The stack behind it

Gmail trigger → Google Sheets as the single source of truth → Apps Script or the API in this repo → WhatsApp or Telegram → Slack or Teams → a Gmail draft a person signs. The free-tier ceilings the loop was designed against are in the build brief and in the runbook, not on the page: the page is for the person who has the hour, not for the person auditing the invoice. Nothing on the page claims a plan, a licence or a metric.

## Production

The page needs nothing. The loop needs keys. Both run from this repo.

```
shared/parse.js         the parser, imported by the page and the API
lib/pipeline.js         driver reply in, row + alert + draft + optional send out
lib/providers/          gmail, sheets, whatsapp, telegram, alerts, gemini
api/                    serverless functions: parse, loads, approve, chase, webhooks
scripts/dev.mjs         the page and the API on one port, no dependencies
scripts/test.mjs        21 checks, including the five parser outcomes
```

| Method | Path | Auth |
|---|---|---|
| GET | `/api/health` | none, booleans only |
| POST | `/api/parse` | none, rate limited |
| GET | `/api/loads` | bearer |
| POST | `/api/approve` | bearer |
| POST | `/api/cron/chase` | cron secret |
| GET, POST | `/api/webhooks/whatsapp` | Meta signature |
| POST | `/api/webhooks/telegram` | secret token |

The key names are already in the Vercel project, empty and waiting: Settings, Environment Variables, https://vercel.com/wichriswealth-1859/traceloop-night/settings/environment-variables. Paste a value, redeploy, and `/api/health` flips that capability to `true`. `mode` turns from `unconfigured` to `production` once Gmail, Sheets, WhatsApp or Telegram is reachable.

Auto-send is a switch, not a policy: `TRACELOOP_AUTO_SEND=off` by default, and when it is on the loop only sends on the auto band, stamping the row with `approved_by: auto`. Every key, scope and webhook is in [`docs/PRODUCTION.md`](docs/PRODUCTION.md), and [`docs/KEYS-STEP-BY-STEP.md`](docs/KEYS-STEP-BY-STEP.md) walks through getting all 26 values, click by click, in plain language; the audit table is in [`docs/supabase.sql`](docs/supabase.sql). Every instruction this build was made to, with what changed and whether it passed, is in [`docs/INSTRUCTION-LOG.md`](docs/INSTRUCTION-LOG.md), one plain-text block per request.

## Accessibility and motion

- Real text in markup, no text-in-canvas, no images of words.
- Body contrast measured on the render at ≥4.5:1, including the dim microcopy.
- The ruler is a `role="slider"` with arrow-key, Home and End support. The rail is a nav of buttons. There is a skip link.
- `prefers-reduced-motion: reduce` removes every scroll effect, shows every cued item at once, and leaves the page complete and readable: the replay still has its ruler, its rows and its draft.
- No autoplaying video, no sound, no autofocus.

## Structure

```
index.html              the page, seven acts, no framework
assets/css/site.css     all styles, one file, ground and instrument tokens at the top
shared/lanes.js         the UK and US lane tables
shared/parse.js         the parser: minutes, place, language, confidence, band
assets/js/night.js      sample night, draft copy, status mapping
assets/js/engine.js     rail, cues, caliper, replay, ruler, sandbox, close
assets/fonts/           Archivo and JetBrains Mono, self-hosted, latin subsets
lib/, api/              the production loop and its serverless endpoints
scripts/                dev server, tests, one-time Google OAuth helper
docs/                   the production runbook and the Supabase audit table
scrollcraft/            the build brief, the score table and the fingerprint row (BRIEF.md §13, §14 and §15 record the revisions)
lab/                    screenshots and verification artifacts (not part of the site)
```

## Verify

The screenshots in `lab/` were taken with headless Chromium at 390 × 844, 1024 × 768, 1280 × 800, 1440 × 900 and 1920 × 1080. `lab/sheet.png` is the contact sheet.

`node scripts/test.mjs` runs the parser and pipeline checks: 21 passed, 0 failed.

Checked on this build: no console or page errors, no horizontal overflow, headlines holding at two lines, the sandbox fitting without an inner scroll at every tested size, all five parser outcomes, keyboard order, contrast, and reduced motion. Not checked: Safari, Firefox, a physical phone, or a screen reader with a real user.
