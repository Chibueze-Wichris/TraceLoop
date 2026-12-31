TRACELOOP · INSTRUCTION AND CHANGE LOG
Branch arena/e00e6632-traceloop · built 29 December 2026 · log rewritten 29 December 2026
Live: https://traceloop-night.vercel.app/ · production commit 84e0e54

WHAT THIS FILE IS
Every instruction you gave this build, in the order you gave it, with the three things
you asked to be recorded every time:

  WHAT    the exact instruction, or the exact parameter that changed
  WHY     the symptom or the goal behind it
  RESULT  what changed, and whether it passed the check

Written for this request only. No source file was touched: index.html, assets/,
scrollcraft/ and vercel.json are untouched, nothing was committed, nothing was deployed,
and git still points at 84e0e54 with a clean tree apart from this file.

On the quotes. Your sentences are copied verbatim where I kept them. A dagger (†) marks
the four instructions I did not keep word for word, so the list is honest about what is
quotation and what is reconstruction. Where this log can be wrong is at the end.

The version you pasted is superseded. It stopped at 90f5655, it was written into lab/
which is gitignored, and it had no What / Why / Result shape. This file replaces it.


========================================================================
AT A GLANCE
========================================================================

I1   Build the TraceLoop site †                    92c1743   seven acts, parser demo, no keys
I2   Six interview answers (verbatim)              92c1743   grammar, peak, palette, truth policy
I3   "remove the split screen on most of the pages" bb617eb  split cut from acts 2, 3, 5, 6
I4   Somewhere public to send people †             c08732c   live HTTPS on Vercel
I5   "remove the split screen at the head"          90f5655   head collapsed to one stage
I6   "do NOT change the codebase, build a log…"     none      log only, tree clean
I7   Price cells read aloud, US list labelled †     7b1e820   £239 (UK) or $299 (US)
I8   The loop gets a server †                       3d4103f   api/, lib/, shared parser, 21 tests
I9   Where do I paste the keys †                    1dd319c   21 variables made in Vercel
I10  The bill leaves the page                       914529f   price off the page, head centred
I11  Remove the board report                        6530f8a   board act and footer credit gone
I12  All the env variables, click by click, simple  6530f8a   docs/KEYS-STEP-BY-STEP.md, 26 names
I13  Put the pricing page section back              6530f8a   price act restored, then corrected
I14  Update the log, atomic, What/Why/Result        6530f8a   log rewritten as blocks
I15  The price is the customer's price              84e0e54   seller costs out, buyer price in
I16  "where is the instruction log"                 84e0e54   moved to docs/, named in README
I17  Rebuild the log from the pasted version        this file no code touched


========================================================================
I1 · BUILD THE SITE †
========================================================================
WHAT
  Build TraceLoop: a scroll-driven site for a fictional freight broker, the manual
  dispatcher hour set against the same load running as a trace, ending in a runnable
  sandbox that uses the real parser on loads stamped DEMO. No keys, no backend, no
  network at runtime. One engineered peak, the 47-minute replay. No invented numbers.
  At least four device families. Reduced-motion support.

WHY
  Make the hour felt before it is explained, and make the comparison a layout rather
  than a paragraph.

RESULT
  PASS. Commit 92c1743, ten files, 2,461 lines: index.html with seven acts,
  assets/js/night.js (sample night, five presets, the parser, the state machine, bands at
  0.72 and 0.50), assets/js/engine.js (rail, cues, caliper, playhead, ruler, accordion,
  sandbox, sliding-door close), assets/css/site.css (two grounds, one amber, Archivo and
  JetBrains Mono), two self-hosted woff2 files, BRIEF and FINGERPRINTS.
  Checked in headless Chromium at 390x844, 1024x768, 1280x800, 1440x900 and 1920x1080:
  no console errors, no horizontal overflow, the sandbox fitting without an inner scroll
  at every size, all five parser outcomes, ruler drag and arrow keys, rail jumps, approve
  and copy states, reduced motion, tab order.


========================================================================
I2 · SIX QUESTIONS, SIX ANSWERS (verbatim, BRIEF section 1)
========================================================================
WHAT
  Six decisions, quoted: one deployable static site running real JS on labelled sample
  freight data; two columns held in tension with the divider as the chrome and the close
  collapsing into one console; a scrubable trace of one real night as the moment people
  remember; near-black slate with hauler amber, tabular numerals, no AI purple; "Run the
  night" as the one action; a fictional brokerage with DEMO stamps and every free-tier
  figure carrying its real ceiling and date.

WHY
  These decided every later argument, so they are recorded rather than summarised.

RESULT
  PASS. Each answer is traceable to something in the build: no framework, the seam as
  chrome, act 4 as the peak, the palette with no violet anywhere, the same three words in
  head, rail and console, and the dated ledger.


========================================================================
I3 · "remove the split screen on most of the pages"
========================================================================
WHAT
  Take the split stage out of every act where the comparison is not the point.

WHY
  A page divided everywhere is a page where the division means nothing. It read as a
  template, not an argument.

RESULT
  PASS. Commit bb617eb, six files, +190 -100. Acts 2, 3, 5 and 6 became single-column,
  full-bleed sections on one ground each. The seam, the two margin labels and the caliper
  stand down on those acts and return for the replay. overflow:hidden became
  overflow:clip, because hidden made the pinned chase a scroll container. Cue progress
  was fixed for acts that are not pinned. The second feed inside the chase was cut.
  BRIEF section 13, README and FINGERPRINTS updated.


========================================================================
I4 · SOMEWHERE PUBLIC TO SEND PEOPLE †
========================================================================
WHAT
  Put the site on a real HTTPS address.

WHY
  A local file is not something you send to a customer service lead.

RESULT
  PASS. Commit c08732c, deployed to the Vercel project traceloop-night, framework Astro
  static, build command "echo static-site-ready", output directory ".". Live URL added to
  the README, one-year immutable cache header on the two fonts in vercel.json.
  Deployment dpl_8useiwPgxgWKioutH5KbB6h32RA5, promoted to production.


========================================================================
I5 · "remove the split screen at the head"
========================================================================
WHAT
  Collapse the opening frame to one stage.

WHY
  I3 left the head divided, which made the first screen a diagram of two ways of working
  instead of a scene.

RESULT
  PASS. Commit 90f5655, six files, +102 -51. The head is one stage: label, "Forty one
  messages. No ETA.", the lede, three message slips in a row at staggered heights, an
  amber rule with "One trace. The answer in the row.", one paragraph, Run the night, and
  "The sandbox is real. The loads are not." The four minute chips and the second lede were
  cut. First rail stop renamed from "the split" to "the gap".
  Measured: head 854 / 781 / 741 / 1034 / 828 px at 1440x900, 1280x800, 1024x768,
  1920x1080, 390x844. No overflow, CTA above the rail at every size, document 10,036 px
  desktop (11.15vh), 8,821 px phone (10.45vh). Contrast of the new head text 6.83 to
  17.84. Deployment dpl_BReAo6EnrdZ1edEGuUWvVdcXMxUj.


========================================================================
I6 · "do NOT change the codebase, build a log of every instruction I've given"
========================================================================
WHAT
  Write the instruction log, including the corrections. Do not touch the site.

WHY
  You wanted the record separated from the build.

RESULT
  PASS at the time. The log was written to lab/instruction-log.md, nothing else opened for
  writing, tree clean at 90f5655. That placement later failed you (see I16), which is why
  the file now lives in docs/.


========================================================================
I7 · PRICE CELLS READ ALOUD, US LIST LABELLED †
========================================================================
WHAT
  Make the price table legible to a screen reader and say which list each figure is from.

WHY
  "£239" on its own is ambiguous between two markets, and the US list needed naming.

RESULT
  PASS. Commit 7b1e820. The one-desk row reads "£239 (UK) or $299 (US)", the bigger row
  reads "$699 to $1,499 (US list)", and the covers column says prices are quoted in
  sterling in the UK.


========================================================================
I8 · THE LOOP GETS A SERVER †
========================================================================
WHAT
  Take it back to the brief and put the loop behind the page: real endpoints, real
  providers, keys held server-side only.

WHY
  The demo proved the parse. To be a product the same parser had to run on real messages,
  with a row, an alert and a draft on the other side, and keys that never reach a browser.

RESULT
  PASS. Commit 3d4103f. Added shared/lanes.js and shared/parse.js, imported by both the
  page and the server, so there is no second implementation to drift. Added lib/ (env,
  http, auth, pipeline, compose, store, audit, providers for gmail, sheets, whatsapp,
  telegram, alerts, gemini), api/ (health, parse, loads, approve, cron/chase,
  webhooks/whatsapp, webhooks/telegram), scripts/dev.mjs, scripts/test.mjs,
  scripts/google-auth.mjs, docs/PRODUCTION.md, docs/supabase.sql and .env.example.
  With no keys the API still runs end to end on an in-memory store. 21 checks pass.
  /api/health reports booleans only, never a value.


========================================================================
I9 · WHERE DO I PASTE THE KEYS †
========================================================================
WHAT
  Say where the keys go, and make the places for them.

WHY
  The server was ready and the keys had nowhere to live.

RESULT
  PASS. Commit 1dd319c. Twenty-one variables created in Vercel, all empty, on production,
  preview and development: seventeen sensitive (TRACELOOP_ADMIN_TOKEN, GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, GOOGLE_SHEET_ID, WHATSAPP_TOKEN,
  WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_APP_SECRET, WHATSAPP_VERIFY_TOKEN,
  TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, SLACK_WEBHOOK_URL, TEAMS_WEBHOOK_URL,
  GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, CRON_SECRET) and four plain
  (TRACELOOP_LANE, TRACELOOP_AUTO_SEND, TRACELOOP_COMPANY, GOOGLE_SHEET_NAME). README
  gained the section that points at docs/PRODUCTION.md. No value was ever written into a
  tracked file.


========================================================================
I10 · THE BILL LEAVES THE PAGE
========================================================================
WHAT
  "Keep the site but remove the page containing the below info. The customer doesn't need
  to see it."

WHY
  A customer lead does not need the seller's running costs.

RESULT
  PASS. Commit 914529f. section#cost deleted from index.html (5,180 bytes), the cost nav
  label removed from engine.js, the bill CSS block replaced. The head was centred in the
  same pass. Six acts, document 9,041 px at 1440x900 (10.0vh). Contrast, tab order and
  overflow re-checked, parser outcomes unchanged. Deployment
  dpl_HZcn3ZwvY1qea2aZWMqd8sZNVAUH.


========================================================================
I11 · REMOVE THE BOARD REPORT
========================================================================
WHAT
  "Remove the part of this board report in the site, keep the site but remove that
  section." The block was the heading "Five people, five vetoes", the five refusals, the
  memo disclaimer, the five member memos (Matt Pocock, Tech With Tim, Brad Traversy,
  Andrej Karpathy, Andrew Ng) and the footer line that credited them.

WHY
  Same reason as I10. It argued with itself in an engineer's voice, on a page a customer
  reads.

RESULT
  PASS. section#board (5,994 bytes) and the footer credit deleted from index.html. The
  accordion block, the lightVeto helper and the board nav label deleted from engine.js.
  The dead .vetoes--row, .board__label, "#board .aside" and "#board .board" rules deleted
  from site.css. node --check clean, no console errors, no horizontal overflow, contrast
  and tab order unchanged. Five acts at that checkpoint.


========================================================================
I12 · ALL THE ENVIRONMENT VARIABLES, CLICK BY CLICK, SEVENTH GRADE ENGLISH
========================================================================
WHAT
  "Give me step by step instructions click by click instructions in simple 7th grade
  english to get ALL the environment variables."

WHY
  Twenty-one empty rows existed in Vercel and the steps for getting each value were
  spread through a runbook written for an engineer.

RESULT
  PASS. docs/KEYS-STEP-BY-STEP.md, 462 lines, eight sections, in the order of
  .env.example: where every key goes (one click path, repeated), the settings you type by
  hand, the four secrets you make with openssl, Google (client id, client secret, the
  refresh token from node scripts/google-auth.mjs, the sheet id out of the address bar,
  the tab name), WhatsApp (system-user token, phone number id, app secret, webhook and
  verify token), Telegram (BotFather plus the one-line setWebhook call), Slack or Teams,
  Gemini, Supabase, then a table of all 26 names, a test sequence, ten mistakes that cost
  the most time, and one section on why no key ever goes in the browser. No value appears
  anywhere in the file.


========================================================================
I13 · PUT THE PRICING PAGE SECTION BACK
========================================================================
WHAT
  "Put the pricing page section in that same page."

WHY
  The price is the one argument a buyer needs, and it had left with the rest of the act in
  I10.

RESULT
  PART PASS, later superseded by I15. section#cost was restored exactly as it stood in
  1dd319c, which brought the seller's free-tier ledger back along with the price. Six
  acts, 9,802 px at 1440x900 (10.9vh). The wrong half of that restore is what I15 removes.


========================================================================
I14 · THE LOG, ATOMIC AND PLAIN TEXT
========================================================================
WHAT
  "For the instruction/change log update the one below, Keep logs atomic and plain-text.
  Record three things every time: what was changed, why it was changed, the result."

WHY
  The old log was narrative prose with tables. It was hard to scan and awkward to copy.

RESULT
  PASS. The log became one block per instruction, three fixed lines, WHAT / WHY / RESULT,
  plain text, no tables, so it copies cleanly into a doc, a note or a chat.


========================================================================
I15 · THE PRICE IS THE CUSTOMER'S PRICE, NOT YOURS
========================================================================
WHAT
  "When I said put the pricing page, i meant the pricing page for what it costs the
  customer not what it costs me."

WHY
  I13 restored the act whole. The act was two arguments welded together: what the loop
  costs to run, which is the seller's business, and what a desk costs to buy, which is the
  buyer's. Leading with "£0 a month, ceilings named" invites the customer to think about
  margins instead of about what they get.

RESULT
  PASS. Commit 84e0e54. The act is now id="price", rail label "the price", heading
  "One desk. £239 a month."

    OUT   the eight-tool free-tier ledger and its "re-read the terms" note
    OUT   "£0 a month, ceilings named"
    OUT   "Every row above is the seller's cost, and it is nothing"
    OUT   "What breaks first" (six minutes, template approval, rate limits, one human)
    OUT   the "Not built" line
    KEPT  one desk £239 (UK) or $299 (US), bigger operations $699 to $1,499 (US list),
          with the date the prices were published and the no per-message-fee note
    KEPT  the two-market strip, because that is the product working, not your bill
    NEW   six lines of what is in the price: every load in one row, the alert once, the
          draft waiting for a person, both channels, both lanes, and the record

  The zero-cost story stays in the README and the brief. It is no longer the spine of the
  pricing act. Measured: six acts, 9,255 px at 1440x900 (10.3vh), 10,906 at 1920x1080,
  8,013 at 390x844 (9.5vh). Price act 1.20vh on the desktop and 1.63vh on the phone. No
  horizontal overflow at five widths, CTA above the rail at every size, contrast 6.5:1 to
  15.2:1 on the new strings, six rail stops, ruler, approve gate and escalation all
  working, 21 of 21 tests. Deployment dpl_6764DgWqTCz6QauM66xN2zj8rCvZ, verified live at
  commit 84e0e54.


========================================================================
I16 · "WHERE IS THE INSTRUCTION LOG"
========================================================================
WHAT
  You could not find it.

WHY
  It was written to lab/instruction-log.md and lab/ is in .gitignore. The file existed on
  the build machine and nowhere you could open it. That was my error, not yours.

RESULT
  PASS. The log moved to docs/INSTRUCTION-LOG.md, tracked and committed, and named in the
  README so it can be found without being told the path. lab/instruction-log.md is now a
  two-line pointer at the new location.


========================================================================
I17 · THIS FILE
========================================================================
WHAT
  "For the instruction/change log update the one below, Keep logs atomic and plain-text…
  Give me the UPDATED instruction log that is easy to copy and paste with every change you
  have made. Below is the last instruction log. DO NOT change the codebase."

WHY
  The pasted log stopped at 90f5655, described a seven-act page that no longer exists, and
  had no What / Why / Result shape. Ten commits of change were missing from it.

RESULT
  PASS, this file. Ten commits folded in, I1 to I17, every entry in three parts, plain
  text, no tables, one block per instruction. No source file touched: index.html, assets/,
  scrollcraft/ and vercel.json are as they were at 84e0e54, nothing committed, nothing
  deployed, and the only file written for this request is docs/INSTRUCTION-LOG.md.


========================================================================
THE CHANGE LEDGER, IN ORDER
========================================================================
  97dafda  2026-12-28  initial commit, the empty repo
  92c1743  2026-12-29  TraceLoop: split-stage scroll site with a working parser demo
  bb617eb  2026-12-29  Reserve the split for the head and the peak            +190 -100
  c08732c  2026-12-29  Add the live URL and a cache header for the fonts         +14
  90f5655  2026-12-29  One stage at the head: the split is now only the replay  +102 -51
  7b1e820  2026-12-29  Price cells read aloud: £239 (UK) or $299 (US)
  3d4103f  2026-12-29  Back to the brief, and the loop gets a server
  1dd319c  2026-12-29  README: where to paste the keys
  914529f  2026-12-29  The bill leaves the page, the head is centred
  6530f8a  2026-12-29  The board leaves, the bill returns: six acts, and a keys guide
  84e0e54  2026-12-29  The price is the customer's price, and the log moves where it
                       can be found

Deployments, in order:
  dpl_BhoXvU44iiqvhayCptQuzic4cN5o  bb617eb
  dpl_8useiwPgxgWKioutH5KbB6h32RA5  c08732c  production
  dpl_BReAo6EnrdZ1edEGuUWvVdcXMxUj  90f5655  production
  dpl_HZcn3ZwvY1qea2aZWMqd8sZNVAUH  914529f  production
  dpl_Ai4Xa3E1SkQC18oGpeFTfiW9K6s1  6530f8a  production
  dpl_6764DgWqTCz6QauM66xN2zj8rCvZ  84e0e54  production, current


========================================================================
CORRECTIONS THAT OUTRANK ANYTHING ABOVE
========================================================================
  Fictional company only. Harding Freight, Leicester. Every load stamped DEMO.
  No invented performance numbers. Free-tier figures carry the date they were read.
  The human presses send. TRACELOOP_AUTO_SEND stays off until you switch it on.
  No key, token or driver number in index.html, assets/ or any committed file.
  No em dashes in visible text, no act counters, no scroll cues, two fonts maximum, one
  engineered peak, the ending resolves, body contrast at least 4.5:1, reduced motion
  honoured, real text in the markup.
  Customer-irrelevant material does not go on the public page. I10 and I11 are that rule
  twice. I15 is the same rule on the pricing act: a price shown to a customer is what the
  customer pays, never what the product costs you to run.
  Logs are atomic and plain text, three lines each: what, why, result.


========================================================================
WHERE THIS LOG CAN BE WRONG
========================================================================
  I1, I4, I7, I8 and I9 are paraphrase. I kept the commits and the outcomes, not your
  sentence.
  I2 is quoted from BRIEF section 1, which recorded your answers at the time, not from
  this conversation.
  I3, I5, I6, I10, I11, I12, I13, I14, I15, I16 and I17 are your words.
  Anything small you said in passing, a word choice, a preset, a colour, is in the page
  but not in this list, because it was not kept as an instruction.
  Measurements are from the headless Chromium runs recorded in lab/, taken after each
  change on the machine that built it. They are not field data, and no real device or
  screen reader was used.
