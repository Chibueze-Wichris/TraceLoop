# TraceLoop · production runbook

The static page is the pitch and the demo. This directory turns it into a working
loop: a driver replies on WhatsApp or Telegram, the server parses it, writes the
row, alerts the ops channel, drafts the customer email, and a person presses send
(or, if you switch it on, the loop sends on the auto band).

Nothing here runs until you paste your own keys. With no keys the API still runs
end to end against an in memory store seeded with two demo loads, which is how the
tests pass on a laptop.

## What is where

```
index.html                the page
shared/lanes.js           the lane tables: UK (DIRFT to Trafford Park), US (Laredo to Dallas)
shared/parse.js           THE parser. The page and the API both import this file
assets/js/night.js        the demo scenario, using shared/parse.js
api/                      serverless functions (Vercel, Node runtime)
lib/pipeline.js           one driver reply in, row + alert + draft + send out
lib/compose.js            the customer email, from the parse
lib/store.js              the row: Google Sheets, or memory when unconfigured
lib/providers/*.js        gmail, sheets, whatsapp, telegram, alerts, gemini
lib/audit.js              optional Supabase event log
scripts/dev.mjs           static page + api, one command, no dependencies
scripts/test.mjs          21 parser checks, the ones that keep the page honest
tests/                    the suite: repo, API and Playwright frontend, one check per log entry
scripts/google-auth.mjs   one-time OAuth, prints GOOGLE_REFRESH_TOKEN
docs/supabase.sql         the audit table
```

The important line is the third one. The browser sandbox and the server run the
same parser, from the same file. There is no second implementation to drift.

## Run it locally

```bash
cp .env.example .env.local     # leave it empty for the memory store
node scripts/dev.mjs          # http://127.0.0.1:4501
node scripts/test.mjs         # 21 passed, 0 failed
npm install                   # once: playwright-core and a bundled Chromium
node tests/run.mjs            # 45 checks: repo, API, frontend, the log
```

`node tests/run.mjs` starts its own dev server on a free port with test values for the
four secrets, drives the page in Chromium, and tags every check with the instruction it
validates. `--only repo`, `--only api` or `--only frontend` runs one group; `--list`
prints the checks without running them. It exits 1 if anything fails and writes the same
table to `lab/test-report.md`. On a minimal Linux image the bundled Chromium needs
`libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1
libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2`, or point `CHROME_PATH` at a Chrome
you already have.

Then:

```bash
curl -s localhost:4501/api/health | head -40
curl -s -X POST localhost:4501/api/parse \
  -H 'content-type: application/json' \
  -d '{"text":"jestem po Stoke, jakies 45 min, korek przy 16"}'
```

## Connect the keys

Set these in `.env.local` for local runs, and in the Vercel project under
Settings, Environment Variables, Production, for the live loop. Every value is
read through `lib/env.js`; an empty string is treated as missing.

### 1 · Google (Gmail and Sheets): the trigger, the draft, the row

1. In Google Cloud Console create a project, then enable **Gmail API** and
   **Google Sheets API**.
2. Configure the OAuth consent screen. While the app is in **Testing**, only the
   accounts you add as test users can authorise it. Publish it if you want the
   loop to run on a real dispatcher's mailbox, which needs Google verification
   for the Gmail scopes.
3. Credentials, **Create credentials, OAuth client ID, Web application**. Add
   `http://localhost:4587/callback` as an authorised redirect URI.
4. `GOOGLE_CLIENT_ID=`, `GOOGLE_CLIENT_SECRET=` into `.env.local`.
5. `node scripts/google-auth.mjs`, open the URL it prints, approve, and copy the
   `GOOGLE_REFRESH_TOKEN` it returns.
6. Create a spreadsheet and copy the id out of the URL into `GOOGLE_SHEET_ID`.
   Leave `GOOGLE_SHEET_NAME=Loads`. The header row writes itself on first use:

   ```
   id  customer  driver  channel  lane  booked  eta  against_booking  status
   confidence  band  last_contact  draft_id  draft_subject  approved_by
   sent_at  auto_send
   ```

7. Add the driver's number to the row (`whatsapp_number`) or their chat id
   (`telegram_chat_id`), because that is how an inbound message finds its load.

### 2 · WhatsApp Cloud API: the check-in

1. Create a Meta app, add the **WhatsApp** product, take the test number.
2. `WHATSAPP_TOKEN=` a permanent token from a system user, not the 24 hour one.
   `WHATSAPP_PHONE_NUMBER_ID=` from the API setup page.
3. `WHATSAPP_VERIFY_TOKEN=` any random string. `WHATSAPP_APP_SECRET=` from App
   settings, Basic. This one is what makes inbound messages trustworthy.
4. Webhook URL: `https://YOUR-DOMAIN/api/webhooks/whatsapp`, verify token as
   above, subscribe to the `messages` field.
5. First contact with a new driver must use an approved template (24 hour rule).
   `lib/providers/whatsapp.js` has `sendTemplate(to, name, language, params)` for
   that. Replies inside an open conversation use plain text.

### 3 · Telegram: the second channel

1. Talk to `@BotFather`, `/newbot`, take the token into `TELEGRAM_BOT_TOKEN=`.
2. `TELEGRAM_WEBHOOK_SECRET=` any random string, then register once:

   ```bash
   curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
     -d "url=https://YOUR-DOMAIN/api/webhooks/telegram" \
     -d "secret_token=$TELEGRAM_WEBHOOK_SECRET"
   ```

   Without that secret the endpoint refuses every call, by design.

### 4 · Slack or Teams: one line when a load goes late

Create an incoming webhook in Slack (`SLACK_WEBHOOK_URL`) or Teams
(`TEAMS_WEBHOOK_URL`). Either, both, or neither. With neither, the late line is
skipped and the row still updates.

### 5 · Supabase: the audit trail (optional)

Run `docs/supabase.sql` in the SQL editor, then set `SUPABASE_URL=` and
`SUPABASE_SERVICE_ROLE_KEY=`. RLS stays on with no policy, so only the server
role can read or write. Without it, events go to the function log instead.

### 6 · Your own two secrets

```bash
openssl rand -hex 32   # TRACELOOP_ADMIN_TOKEN
openssl rand -hex 32   # CRON_SECRET
```

Both are bearer tokens for the endpoints you call yourself. Neither is ever sent
to the browser.

## Deploy

```bash
vercel --prod        # or connect the repo and promote the branch
```

The project is `traceloop-night`. Static output is the repo root; `api/*.js` is
built as serverless functions with no configuration. After the deploy:

```bash
curl -s https://YOUR-DOMAIN/api/health
```

`capabilities` tells you which providers the deployment can actually reach.
`"mode": "unconfigured"` means no keys yet: the page works, the loop does not.

## The endpoints

| Method | Path | Auth | What it does |
|---|---|---|---|
| GET | `/api/health` | none | booleans only, never values |
| POST | `/api/parse` | none, rate limited | parse a message, return the analysis and the draft |
| GET | `/api/loads` | `TRACELOOP_ADMIN_TOKEN` | the rows, or one row with `?id=` |
| POST | `/api/approve` | `TRACELOOP_ADMIN_TOKEN` | send the draft, stamp who approved it |
| POST | `/api/cron/chase` | `CRON_SECRET` | check in on loads that have gone quiet |
| GET, POST | `/api/webhooks/whatsapp` | Meta signature | the driver's reply |
| POST | `/api/webhooks/telegram` | secret token header | the driver's reply |

Examples:

```bash
# a person sends the customer email
curl -s -X POST https://YOUR-DOMAIN/api/approve \
  -H "authorization: Bearer $TRACELOOP_ADMIN_TOKEN" \
  -H 'content-type: application/json' \
  -d '{"loadId":"TRL 4482","by":"Dawn"}'

# the cron, every 20 minutes
curl -s -X POST https://YOUR-DOMAIN/api/cron/chase \
  -H "authorization: Bearer $CRON_SECRET" \
  -d '{"afterMinutes":25}'
```

Vercel cron on a daily schedule, in `vercel.json`, if you want it without a
separate scheduler:

```json
{ "crons": [{ "path": "/api/cron/chase", "schedule": "0 * * * *" }] }
```

Note that Vercel's cron calls do not send your bearer token. Either keep an
external scheduler (a free one will do), or let the cron path also accept
`Authorization: Bearer $CRON_SECRET` from the scheduler you control.

## Auto-send: the switch, and what it costs to turn on

`TRACELOOP_AUTO_SEND=off` is the default and the recommended setting for the
first month. With it off, the loop writes the draft and a person presses send,
and the row records who.

With it on, the loop sends the customer email itself, but only when the parser
lands on the auto band (confidence 0.72 and above, the same threshold the page
shows), never on review or escalate. The row is stamped `approved_by: auto:Dawn`
and `sent_at`, so an automatic send is never invisible.

Before you turn it on: your own forty labelled driver messages, the dispatcher's
corrections on file, and a week of shadow mode where the loop drafts and nobody
sends what it wrote without reading it.

## Security, in the order it matters

1. **No key reaches the browser.** The page has no fetch at all. Everything with
   a key lives in `api/` and `lib/`.
2. **Webhooks fail closed.** No `WHATSAPP_APP_SECRET` means every WhatsApp POST is
   refused with `no_app_secret`. Same for Telegram without its header.
3. **Timing-safe comparisons** for every token, `lib/auth.js`.
4. **The audit table is not public.** RLS on, no policy, service role on the
   server only.
5. **Rotate** the refresh token and both bearer tokens the day anyone with access
   leaves. They are all revocable and all cheap to replace.
6. **Limit what the parser returns.** `/api/parse` is public and rate limited to
   60 calls a minute per address per instance. It returns no customer data.

## What still needs a person

- WhatsApp template approval, which takes days and is the real onboarding cost.
- Google OAuth verification if the loop is going to touch a mailbox you do not
  own. Testing mode caps you at 100 test users.
- Driver numbers and chat ids on the rows. Nothing arrives if the row does not
  know who it is waiting for.
- The first month: reading every draft before it goes out.

## Costs

The stack is designed to sit on free tiers: Apps Script, Sheets, Gmail, the
WhatsApp service allowance, Telegram, Slack webhooks, Gemini's free tier, Vercel's
Hobby plan. Vercel Hobby is for non commercial use, so a paid deployment of this
loop on Vercel needs Pro. The commercial price is deliberately not on the public
page any more: the page is for the dispatcher, and the invoice is a conversation
with the buyer. What the loop costs to run is the free-tier list in the build
brief, and it is not the same number.
