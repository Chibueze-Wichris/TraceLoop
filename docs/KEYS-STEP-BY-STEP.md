# TraceLoop · every environment variable, step by step

This page tells you how to get each key the loop needs. One section per place the key
comes from. Every step is a click you can follow in order. No key is written down in this
file, and none should ever be written into the site, the repo, or a chat message.

Read the next two sections once, then work down the rest with a browser and the Vercel
tab open side by side.

---

## Before you start

You need:

- A Vercel account with the `traceloop-night` project open.
- A Google account (for Gmail and the sheet).
- A Meta developer account (for WhatsApp).
- Telegram installed (for the bot).
- A free Supabase account if you want the audit log. This one is optional.
- About 45 minutes.
- A note file that only you can see, to keep values in while you work.

Two habits:

1. **Never paste a key into this repo, into a chat, or into a screenshot.** Keys go into
   Vercel only. The site calls `/api/*` on the same domain, so the browser never needs a
   key of its own.
2. **A key is a password.** If one leaks, delete it at the provider and make a new one.

---

## Where every key goes (the same for all of them)

Vercel made these names for you already. Your job is only to fill in the values.

1. Open <https://vercel.com> and sign in.
2. Click the **traceloop-night** project.
3. Click **Settings** in the top row.
4. Click **Environment Variables** in the left list.
5. Find the name you are filling in, for example `GOOGLE_CLIENT_ID`.
6. Click the **three dots** at the right of that row, then click **Edit**.
7. Click into the **Value** box.
8. Paste the value you got from the steps below. Paste with `Ctrl + V` (Windows) or
   `Cmd + V` (Mac). Do not type it by hand if you can avoid it.
9. Make sure there is no space before or after the value.
10. Click **Save**.
11. Repeat for the next name.
12. When the whole list is filled in, click **Deployments**, then on the newest
    deployment click the **three dots**, then **Redeploy**. Keys are only read at build
    time, so nothing changes until you redeploy.

Check your work at any point by opening
<https://traceloop-night.vercel.app/api/health>. It lists each part and says `true` when
that part has its keys, without ever showing a value.

---

## Group 1 · Four settings you type by hand

These are not secrets. They are choices. Type them exactly as shown.

| Name | Type this | What it does |
| --- | --- | --- |
| `TRACELOOP_LANE` | `uk` | Which lane table the parser scores against. Use `us` for the Texas lane. |
| `TRACELOOP_AUTO_SEND` | `off` | Keeps a human on the send button. Leave it off until you trust the loop. |
| `TRACELOOP_COMPANY` | `Harding Freight` | The name printed at the bottom of the customer email. |
| `GOOGLE_SHEET_NAME` | `Loads` | The tab name at the bottom of your spreadsheet. |

How to set one:

1. Vercel, **traceloop-night**, **Settings**, **Environment Variables**.
2. Click **three dots** on the row, then **Edit**.
3. Paste the value from the table.
4. Click **Save**.

Five more settings exist but you can skip them. If you leave them empty the code uses
its own defaults: `TRACELOOP_GEMINI_FALLBACK` (default `off`),
`TRACELOOP_FROM_NAME` (default `Dawn`), `TRACELOOP_REPLY_TO` (default none),
`GEMINI_MODEL` (default `gemini-2.5-flash`), `SUPABASE_EVENTS_TABLE` (default
`trace_events`).

---

## Group 2 · Four secrets you make yourself in ten seconds

These have no website. You invent them. Make each one different.

The four names:

- `TRACELOOP_ADMIN_TOKEN`
- `WHATSAPP_VERIFY_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`
- `CRON_SECRET`

### Make one on a Mac

1. Press `Cmd + Space`.
2. Type `Terminal` and press `Enter`.
3. Type this and press `Enter`: `openssl rand -hex 32`
4. The screen shows 64 letters and numbers. That is your secret.
5. Select it with the mouse, press `Cmd + C`.
6. Paste it into the Vercel row and click **Save**.
7. Run the command again for the next one. Never reuse a value.

### Make one on Windows

1. Click **Start**.
2. Type `PowerShell` and press `Enter`.
3. Type this and press `Enter`:
   `-join ((1..64) | ForEach-Object { '{0:x}' -f (Get-Random -Max 16) })`
4. The screen shows a long string. That is your secret.
5. Select it, press `Ctrl + C`, paste into Vercel, click **Save**.
6. Run it again for the next one.

Two of these have a second job later in this guide: `WHATSAPP_VERIFY_TOKEN` is typed into
Meta, and `TELEGRAM_WEBHOOK_SECRET` is sent to Telegram. Keep them in your note file
until you have finished those steps.

---

## Group 3 · Google (five keys, one sitting)

You are making one door that lets the loop read a spreadsheet and save a Gmail draft. It
takes about 15 minutes the first time.

### 3a · Make the project

1. Open <https://console.cloud.google.com> and sign in.
2. At the top left, click the project list, then **New Project**.
3. Name it `traceloop`. Click **Create**.
4. Wait a few seconds, then make sure the project at the top of the page says
   `traceloop`.

### 3b · Turn on the two APIs

1. In the search bar at the top, type `Gmail API` and press `Enter`.
2. Click **Gmail API** in the results.
3. Click the blue **Enable** button. Wait for it to finish.
4. Go back to the search bar, type `Google Sheets API`, press `Enter`.
5. Click **Google Sheets API**, then **Enable**.

### 3c · Fill in the consent screen

1. Click the menu button (three lines, top left).
2. Click **APIs & Services**, then **OAuth consent screen**.
3. Choose **External**, then click **Create**.
4. Fill in app name `TraceLoop`, your email in both email boxes, then **Save and
   continue** three times.
5. On the last screen click **Back to dashboard**.
6. Find **Test users**, click **Add users**, type the Gmail address the loop will use,
   then **Save**.

While the app says **Testing**, only the address you added can approve it. That is fine
for a pilot.

### 3d · Make the client ID and the client secret

1. Click **Credentials** in the left list.
2. Click **+ Create credentials** at the top, then **OAuth client ID**.
3. Application type: **Web application**.
4. Name it `traceloop local`.
5. Scroll to **Authorised redirect URIs**, click **+ Add URI**, and paste exactly:
   `http://localhost:4587/callback`
6. Click **Create**.
7. A box opens with two values.
   - The one ending in `.apps.googleusercontent.com` is `GOOGLE_CLIENT_ID`.
   - The one starting with `GOCSPX-` is `GOOGLE_CLIENT_SECRET`.
8. Paste each into its Vercel row and click **Save**.

You can close the box. Click **Download JSON** first if you want a spare copy. Keep that
file off the repo.

### 3e · Make the refresh token

This is the one key you cannot copy from a page. A small script asks Google for it.

1. On your computer, open the folder that holds this repo.
2. Open Terminal (Mac) or PowerShell (Windows) in that folder.
3. Type `cp .env.example .env.local` and press `Enter`. On Windows use
   `copy .env.example .env.local`.
4. Open `.env.local` in any text editor.
5. Paste your client ID and client secret next to `GOOGLE_CLIENT_ID=` and
   `GOOGLE_CLIENT_SECRET=`. Save the file. This file is in `.gitignore`, so git never
   sees it.
6. In the terminal type `node scripts/google-auth.mjs` and press `Enter`.
7. The terminal prints a long web address. Copy it into your browser.
8. Sign in with the Google account you added as a test user.
9. Click **Continue** on the "Google hasn't verified this app" screen, then
   **Allow** on the permissions screen.
10. The browser says it is done. Look back at the terminal: it prints
    `GOOGLE_REFRESH_TOKEN=` followed by a long string starting with `1//`.
11. Copy that string only, not the label. Paste it into the Vercel row
    `GOOGLE_REFRESH_TOKEN`, then click **Save**.

If the terminal says the redirect does not match, go back to step 3d.5 and check the URI
is exactly `http://localhost:4587/callback`.

### 3f · Make the spreadsheet and take its ID

1. Open <https://sheets.new>. A blank spreadsheet appears.
2. Look at the address bar. It looks like
   `https://docs.google.com/spreadsheets/d/` then a long mix of letters, then `/edit`.
3. Select the long mix between `/d/` and `/edit`. That is `GOOGLE_SHEET_ID`.
4. Paste it into the Vercel row `GOOGLE_SHEET_ID` and click **Save**.
5. At the bottom left of the sheet, the tab is named `Sheet1`. Double click it, type
   `Loads`, press `Enter`. That matches `GOOGLE_SHEET_NAME`.
6. Leave the sheet empty. The header row writes itself the first time a load is saved.

---

## Group 4 · WhatsApp Cloud API (four keys)

The loop talks to drivers on WhatsApp. Meta gives you a free test number to start.

### 4a · Make the app and find two values

1. Open <https://developers.facebook.com/apps> and sign in.
2. Click **Create app**.
3. Pick **Other**, then **Next**.
4. Pick **Business**, then **Next**.
5. Name it `TraceLoop`, click **Create app**.
6. On the app dashboard find **WhatsApp**, click **Set up**.
7. You land on **API Setup**. On this page:
   - **Phone number ID** (a long number, not the phone number itself) is
     `WHATSAPP_PHONE_NUMBER_ID`.
   - **Temporary access token** is not the one you want. Leave it for now.
8. Paste the phone number ID into Vercel and click **Save**.

### 4b · Make a permanent token

The token on that page dies after 24 hours. Make one that does not.

1. Open <https://business.facebook.com/settings> in a new tab.
2. In the left list click **Users**, then **System users**.
3. Click **Add**, name it `traceloop`, role **Admin**, click **Create system user**.
4. With `traceloop` selected click **Add assets**, choose **Apps**, tick your TraceLoop
   app, click **Save changes**.
5. Click **Generate new token**.
6. Pick your app.
7. Tick `whatsapp_business_messaging` and `whatsapp_business_management`.
8. Click **Generate token**.
9. Copy the token now. Meta shows it once.
10. Paste it into the Vercel row `WHATSAPP_TOKEN` and click **Save**.

### 4c · Take the app secret

1. Go back to <https://developers.facebook.com/apps> and open your TraceLoop app.
2. In the left list click **App settings**, then **Basic**.
3. Find **App secret**, click **Show**, type your Facebook password.
4. Copy the value. That is `WHATSAPP_APP_SECRET`.
5. Paste it into Vercel and click **Save**. This is the key that proves an incoming
   message really came from Meta.

### 4d · Point the webhook at the site

1. Still in the app, click **WhatsApp**, then **Configuration** in the left list.
2. Find **Webhook**, click **Edit**.
3. **Callback URL**: type
   `https://traceloop-night.vercel.app/api/webhooks/whatsapp`
4. **Verify token**: paste the same value you invented for `WHATSAPP_VERIFY_TOKEN` in
   Group 2.
5. Click **Verify and save**. Meta calls the site and the site answers. If it fails,
   check the token matches the Vercel value and that you have redeployed.
6. Click **Manage** next to Webhook fields, tick **messages**, click **Subscribe**.

---

## Group 5 · Telegram (two keys)

Telegram is the second channel, and the easiest one to test, because there is no approval
step.

### 5a · Make the bot

1. Open Telegram and search for `@BotFather`. Open the one with the blue tick.
2. Press **Start**.
3. Type `/newbot` and send it.
4. It asks for a name. Type `TraceLoop ops` and send.
5. It asks for a username. Type something ending in `bot`, for example
   `traceloop_ops_bot`, and send.
6. BotFather replies with a token like `1234567890:AAE...`. That whole thing is
   `TELEGRAM_BOT_TOKEN`.
7. Paste it into Vercel and click **Save**.

Do not paste the token into a group chat. Anyone with it can run your bot.

### 5b · Register the webhook once

1. Make sure `TELEGRAM_WEBHOOK_SECRET` is filled in Vercel and you have redeployed.
2. Open Terminal or PowerShell.
3. Paste this line, replacing both placeholders, and press `Enter`:

   ```
   curl "https://api.telegram.org/botYOUR_BOT_TOKEN/setWebhook" -d "url=https://traceloop-night.vercel.app/api/webhooks/telegram" -d "secret_token=YOUR_WEBHOOK_SECRET"
   ```

4. The reply contains `"ok":true`. That means the bot is listening.
5. Send your bot a message in Telegram. The site answers in the ops channel.

Without that secret token the site refuses every Telegram call. That is on purpose.

### 5c · Find a chat id for the sheet

You need this later to test a real driver reply, but it is not an environment variable.
Leave the site tab for a moment:

1. Send your bot any message.
2. In a browser open
   `https://api.telegram.org/botYOUR_BOT_TOKEN/getUpdates`
3. Find `"chat":{"id":` and copy the number after it.
4. Put that number in the `telegram_chat_id` column of the load row in your sheet.

---

## Group 6 · Slack or Teams (choose one, or both, or neither)

This is only the one line that fires when a load goes late. With neither key the line is
skipped and the row still updates.

### Slack

1. Open <https://api.slack.com/apps> and click **Create New App**.
2. Click **From scratch**.
3. Name it `TraceLoop`, pick your workspace, click **Create App**.
4. In the left list click **Incoming Webhooks**.
5. Slide **Activate Incoming Webhooks** to on.
6. Click **Add New Webhook to Workspace**.
7. Pick the channel, for example `#ops`, click **Allow**.
8. Copy the address that starts `https://hooks.slack.com/services/`. That is
   `SLACK_WEBHOOK_URL`.
9. Paste it into Vercel and click **Save**.

### Teams

1. Open Teams and go to the channel you want, for example **Ops**.
2. Click the **three dots** next to the channel name, then **Workflows**.
3. Search for `webhook`, pick **Post to a channel when a webhook request is received**.
4. Click **Next**, name it `TraceLoop late`, pick the channel, click **Add**.
5. Copy the address it shows. That is `TEAMS_WEBHOOK_URL`.
6. Paste it into Vercel and click **Save**.

---

## Group 7 · Gemini (one key, optional)

The loop parses driver messages with its own code. Gemini is only used when you switch
`TRACELOOP_GEMINI_FALLBACK` to `on` and the message is too vague to score.

1. Open <https://aistudio.google.com/apikey> and sign in with the same Google account.
2. Click **Create API key**.
3. Pick your `traceloop` project from the list, or let it make a new one.
4. Copy the key. It starts with `AIza`.
5. Paste it into the Vercel row `GEMINI_API_KEY` and click **Save**.
6. If you want the fallback on, edit `TRACELOOP_GEMINI_FALLBACK` and set it to `on`.

---

## Group 8 · Supabase (two keys, optional)

This keeps a written record of every decision the loop made. Without it, events go to the
function log instead.

1. Open <https://supabase.com/dashboard> and sign in.
2. Click **New project**, name it `traceloop`, pick a region near you, set a database
   password, click **Create new project**. Wait two minutes.
3. In the left list click **SQL Editor**.
4. Open the file `docs/supabase.sql` from this repo in a text editor, copy all of it,
   paste it into the SQL editor, click **Run**.
5. In the left list click **Project Settings**, then **Data API**. Copy **Project URL**.
   That is `SUPABASE_URL`. Paste it into Vercel and click **Save**.
6. Still in Project Settings, click **API Keys**. Copy the **service_role** key, the
   secret one, not the publishable one.
7. Paste it into the Vercel row `SUPABASE_SERVICE_ROLE_KEY` and click **Save**.

The service role key can read and write everything in that project. Keep it in Vercel
only, never in the site, never in a repo file.

---

## The whole list, in one place

Twenty-six names. Twenty-one of them are already made in Vercel. Five are optional and
empty on purpose.

| Name | Where the value comes from | Needed |
| --- | --- | --- |
| `TRACELOOP_LANE` | you type `uk` | yes |
| `TRACELOOP_AUTO_SEND` | you type `off` | yes |
| `TRACELOOP_COMPANY` | you type `Harding Freight` | yes |
| `GOOGLE_SHEET_NAME` | you type `Loads` | yes |
| `GOOGLE_CLIENT_ID` | Google Cloud, Credentials, OAuth client | yes |
| `GOOGLE_CLIENT_SECRET` | same box, the `GOCSPX-` value | yes |
| `GOOGLE_REFRESH_TOKEN` | `node scripts/google-auth.mjs` | yes |
| `GOOGLE_SHEET_ID` | the spreadsheet address bar | yes |
| `WHATSAPP_TOKEN` | Meta system user token | yes |
| `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp API Setup page | yes |
| `WHATSAPP_APP_SECRET` | App settings, Basic, App secret | yes |
| `WHATSAPP_VERIFY_TOKEN` | you make it, openssl | yes |
| `TELEGRAM_BOT_TOKEN` | BotFather, `/newbot` | yes |
| `TELEGRAM_WEBHOOK_SECRET` | you make it, openssl | yes |
| `SLACK_WEBHOOK_URL` | Slack, Incoming Webhooks | optional |
| `TEAMS_WEBHOOK_URL` | Teams, Workflows webhook | optional |
| `GEMINI_API_KEY` | Google AI Studio | optional |
| `SUPABASE_URL` | Supabase, Data API | optional |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase, API Keys, service_role | optional |
| `TRACELOOP_ADMIN_TOKEN` | you make it, openssl | yes |
| `CRON_SECRET` | you make it, openssl | yes |
| `TRACELOOP_GEMINI_FALLBACK` | you type `on` or `off` | no, defaults to `off` |
| `TRACELOOP_FROM_NAME` | the name under the email | no, defaults to `Dawn` |
| `TRACELOOP_REPLY_TO` | a reply address | no |
| `GEMINI_MODEL` | you type `gemini-2.5-flash` | no |
| `SUPABASE_EVENTS_TABLE` | you type `trace_events` | no |

---

## Test it when you are done

1. In Vercel click **Deployments**, then **Redeploy** on the newest one.
2. Wait for the green tick.
3. Open <https://traceloop-night.vercel.app/api/health>.
4. Every part you filled in should say `true`, and `mode` should stop saying
   `unconfigured`.
5. In your sheet, add one row: a booking time, a driver name, and the driver's WhatsApp
   number.
6. From the driver's phone, send a message like `jestem po Stoke, 45 min`.
7. Watch the row: the ETA, the minutes late, the status and the draft subject fill in.
8. Watch the ops channel: one line about the load.
9. Open Gmail: one draft, waiting for a person to press send.

If nothing happens, check `/api/health` first. It names the part that is missing.

---

## Ten mistakes that cost the most time

1. **A space after the value.** It looks fine and it fails. Click the box, press `End`,
   then `Backspace` until the cursor sits right after the last character.
2. **Quotes around the value.** Vercel does not want them. Paste only the characters.
3. **No redeploy.** New keys are read only when the deployment builds again.
4. **The 24 hour WhatsApp token.** It works today and dies tomorrow. Use a system user
   token.
5. **The publishable Supabase key.** The audit log needs the `service_role` key.
6. **The whole spreadsheet address.** `GOOGLE_SHEET_ID` is only the part between `/d/`
   and `/edit`.
7. **A different redirect URI.** It must be `http://localhost:4587/callback`, no `https`,
   no trailing slash.
8. **The consent screen still in Testing with the wrong test user.** Add the exact Gmail
   address the loop will use.
9. **The sheet tab renamed.** If you call the tab `Loads`, `GOOGLE_SHEET_NAME` must say
   `Loads`.
10. **A key in the repo.** If you ever pasted one into a file under git, delete the key at
    the provider, make a new one, and paste it into Vercel only.

---

## What is never needed in the browser

Nothing on the page holds a key. The browser calls `/api/parse`, `/api/loads`,
`/api/approve` on the same domain, and the server adds the keys on its side. If you are
asked to put a key into `index.html`, `assets/`, or a `.js` file the browser downloads,
the answer is no.
