TRACELOOP · INSTRUCTION AND CHANGE LOG
Branch arena/e00e6632-traceloop · updated 29 December 2026
Status: deployed to production, live at https://traceloop-night.vercel.app/
File: docs/INSTRUCTION-LOG.md (tracked, so it is in the repo and on GitHub)

HOW TO READ THIS FILE
One block per instruction, in the order you gave them. Every block has the same three
lines and nothing else:

  WHAT    the exact instruction, or the parameter that changed
  WHY     the symptom or the goal behind it
  RESULT  what actually changed, and whether it passed the check

Plain text on purpose. No tables, no markup tricks, so it copies cleanly into a doc, a
note or a chat. A dagger (†) means the words are my paraphrase, not your quotation,
because I did not keep the exact sentence.

THE STATE RIGHT NOW
  Live page      https://traceloop-night.vercel.app/
  Page shape     six acts, 9,255 px at 1440x900 (10.3 viewport heights)
  Act 5          the price: what the customer pays, not what it costs to run
  Tests          node scripts/test.mjs: 21 passed, 0 failed
  Keys           21 names made in Vercel, all empty until you paste values
  Board          removed
  Seller costs   off the page


------------------------------------------------------------------------
I1 · BUILD THE SITE †
------------------------------------------------------------------------
WHAT
  Build TraceLoop: a scroll-driven site for a fictional freight broker, the manual
  dispatcher hour set against the same load running as a trace, ending in a working
  sandbox that uses the real parser on loads stamped DEMO. No keys, no backend. One
  engineered peak. No invented statistics. Reduced-motion support.

WHY
  The aim was to make the 47 minutes felt before it was explained, and to show the loop
  doing the work rather than describing it.

RESULT
  PASS. Commit 92c1743, ten files, 2,461 lines. Seven acts, a parser with five sample
  outcomes, the split stage, the caliper, the trace rail. Checked in headless Chromium at
  390x844, 1024x768, 1280x800, 1440x900 and 1920x1080: no console errors, no horizontal
  overflow, the sandbox fitting without an inner scroll at every size.


------------------------------------------------------------------------
I2 · SIX QUESTIONS, SIX ANSWERS (verbatim, see BRIEF section 1)
------------------------------------------------------------------------
WHAT
  Six decisions were handed to the build: what is shipping (one static site, real JS on
  labelled sample data), the page grammar (two columns in tension, the divider as
  chrome, the close collapsing to one console), the moment people remember (a scrubable
  trace of one night), the aesthetic (near-black slate, hauler amber, tabular numerals,
  no AI purple), the close and its one action ("Run the night"), and the truth policy
  (fictional brokerage, DEMO stamps, every free-tier figure with its real ceiling).

WHY
  These were the constraints that decided every later argument.

RESULT
  PASS. Each answer is traceable to a thing in the build: no framework, the seam as
  chrome, act 4 as the peak, the palette, the same three words in head, rail and console,
  and the dated ledger.


------------------------------------------------------------------------
I3 · "remove the split screen on most of the pages"
------------------------------------------------------------------------
WHAT
  Take the split stage out of everything except where the comparison is the point.

WHY
  Seven acts of two columns read as a template. A division used everywhere stops meaning
  anything.

RESULT
  PASS. Commit bb617eb (+190, -100). Acts 2, 3, 5 and 6 became single-column sections on
  one ground each. The seam, the two margin labels and the caliper stand down on those
  acts and return for the replay. Also fixed: overflow:clip instead of hidden, because
  hidden turned the pinned chase into a scroll container, and cue progress on acts that
  are not pinned.


------------------------------------------------------------------------
I4 · SOMEWHERE PUBLIC TO SEND PEOPLE †
------------------------------------------------------------------------
WHAT
  Put the site on a real HTTPS address.

WHY
  A local file is not something you can send to a customer service lead.

RESULT
  PASS. Commit c08732c, deployed to the Vercel project traceloop-night, framework set to
  Astro static, build command "echo static-site-ready", output directory ".". The live
  URL went into the README and the two fonts got a one-year immutable cache header.


------------------------------------------------------------------------
I5 · "remove the split screen at the head"
------------------------------------------------------------------------
WHAT
  Collapse the opening frame to one stage.

WHY
  I3 left the head divided, which made the first screen a diagram of two ways of working
  instead of a scene.

RESULT
  PASS. Commit 90f5655 (+102, -51). The head is one stage on the canvas ground: label,
  "Forty one messages. No ETA.", the lede, three message slips in a row at staggered
  heights, an amber rule with "One trace. The answer in the row.", then the one action.
  The four minute chips and the second lede came out. First rail stop renamed from "the
  split" to "the gap". Head measured 854 / 781 / 741 / 1034 / 828 px at the five sizes.


------------------------------------------------------------------------
I6 · "do NOT change the codebase, build a log of every instruction I've given"
------------------------------------------------------------------------
WHAT
  Write the instruction log, including the corrections. Do not touch the site.

WHY
  You wanted the record of what you asked for, separate from the build.

RESULT
  PASS. lab/instruction-log.md written, nothing else opened for writing, git status clean
  at 90f5655. That log is the file this one replaces, in your new format.


------------------------------------------------------------------------
I7 · PRICE CELLS READ ALOUD, AND LABEL THE US LIST †
------------------------------------------------------------------------
WHAT
  Make the price table legible to a screen reader and say which list each figure comes
  from.

WHY
  "£239" alone is ambiguous between two markets, and the US list needed naming.

RESULT
  PASS. Commit 7b1e820. The one desk row now reads "£239 (UK) or $299 (US)", the bigger
  row reads "$699 to $1,499 (US list)", and the UK row says prices are quoted in sterling
  in the UK.


------------------------------------------------------------------------
I8 · THE LOOP GETS A SERVER †
------------------------------------------------------------------------
WHAT
  Take the page back to the brief and put the loop behind it: real endpoints, real
  providers, keys stored server-side only.

WHY
  The demo proved the parse. To be a product the same parser had to run on real messages
  with a row, a draft and an alert on the other side.

RESULT
  PASS. Commit 3d4103f. Added shared/lanes.js and shared/parse.js (one parser, imported by
  both the page and the server), lib/ (env, http, auth, pipeline, compose, store, audit,
  providers for gmail, sheets, whatsapp, telegram, alerts, gemini), api/ (health, parse,
  loads, approve, cron/chase, webhooks/whatsapp, webhooks/telegram), scripts/dev.mjs,
  scripts/test.mjs and scripts/google-auth.mjs, docs/PRODUCTION.md, docs/supabase.sql and
  .env.example. With no keys the API still runs end to end on an in-memory store. 21
  checks pass. /api/health reports booleans only, never a value.


------------------------------------------------------------------------
I9 · WHERE DO I PASTE THE KEYS †
------------------------------------------------------------------------
WHAT
  Say where the keys go, and make the place for them.

WHY
  The server was ready and the keys had nowhere to live.

RESULT
  PASS. Commit 1dd319c plus 21 variables created in Vercel: 17 sensitive ones
  (TRACELOOP_ADMIN_TOKEN, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN,
  GOOGLE_SHEET_ID, WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_APP_SECRET,
  WHATSAPP_VERIFY_TOKEN, TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET, SLACK_WEBHOOK_URL,
  TEAMS_WEBHOOK_URL, GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
  CRON_SECRET) and 4 plain ones (TRACELOOP_LANE, TRACELOOP_AUTO_SEND, TRACELOOP_COMPANY,
  GOOGLE_SHEET_NAME). All created empty, on production, preview and development. README
  gained a section pointing at docs/PRODUCTION.md.


------------------------------------------------------------------------
I10 · THE BILL LEAVES THE PAGE
------------------------------------------------------------------------
WHAT
  "Keep the site but remove the page containing the below info. The customer doesn't need
  to see it." The block was the free-tier ledger, the who-pays argument, the two price
  points, the two-market strip and the what-breaks-first list.

WHY
  A customer lead does not need the seller's running costs.

RESULT
  PASS. Commit 914529f. section#cost deleted from index.html, the cost nav label removed
  from engine.js, the bill CSS block replaced. The head was centred in the same pass. Six
  acts, document 9,041 px at 1440x900 (10.0vh). Contrast, a11y, overflow and the parser
  outcomes all re-checked. Deployed as dpl_HZcn3ZwvY1qea2aZWMqd8sZNVAUH.


------------------------------------------------------------------------
I11 · THE BOARD LEAVES THE PAGE
------------------------------------------------------------------------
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
  from site.css. Five acts at that checkpoint. node --check clean, no console errors, no
  overflow, contrast and tab order unchanged.


------------------------------------------------------------------------
I12 · ALL THE ENVIRONMENT VARIABLES, CLICK BY CLICK, SEVENTH GRADE ENGLISH
------------------------------------------------------------------------
WHAT
  "Give me step by step instructions click by click instructions in simple 7th grade
  english to get ALL the environment variables."

WHY
  The keys existed as empty rows in Vercel and the steps for getting each one were spread
  across a runbook written for an engineer.

RESULT
  PASS. docs/KEYS-STEP-BY-STEP.md, eight sections in the order of .env.example:
  where every key goes (one click path, repeated), the four settings you type by hand,
  the four secrets you make with openssl, Google (five keys, including the one-time
  scripts/google-auth.mjs run and how to read the sheet id out of the address bar),
  WhatsApp (four keys, including the permanent system-user token and the webhook), Telegram
  (BotFather plus the one-line setWebhook call), Slack or Teams, Gemini, Supabase, then a
  single table of all 26 names, a test sequence, and ten mistakes that cost the most time.
  No value appears anywhere in the file.


------------------------------------------------------------------------
I13 · THE PRICING SECTION COMES BACK
------------------------------------------------------------------------
WHAT
  "Put the pricing page section in that same page."

WHY
  The price is the one argument a buyer needs and it had come off the page with the rest
  of act 6.

RESULT
  PART PASS, then superseded by I15. section#cost was restored exactly as it stood in
  1dd319c, which brought back the seller's free-tier ledger along with the price. See I15
  for what that cost line was replaced with.


------------------------------------------------------------------------
I14 · THIS LOG, IN YOUR FORMAT
------------------------------------------------------------------------
WHAT
  "For the instruction/change log update the one below, keep logs atomic and plain-text.
  Record three things every time: what was changed, why it was changed, and the result."

WHY
  The old log was a narrative with tables. It was hard to copy and harder to scan.

RESULT
  PASS, this file. One block per instruction, three fixed lines, plain text, newest last.
  The old narrative version is replaced rather than kept, so there is one log and not two.


------------------------------------------------------------------------
I15 · THE PRICE IS THE CUSTOMER'S PRICE, NOT YOURS
------------------------------------------------------------------------
WHAT
  "When I said put the pricing page, i meant the pricing page for what it costs the
  customer not what it costs me."

WHY
  I13 restored the act whole, and the act was two arguments welded together: what the
  loop costs to run (the seller's business) and what a desk costs to buy (the buyer's).
  Leading with "£0 a month, ceilings named" invites the customer to think about margins
  instead of about what they get.

RESULT
  PASS. The act is now id="price", rail label "the price", heading "One desk. £239 a
  month.", and it carries only the buyer's side:

    out  the eight-tool free-tier ledger and its date note
    out  "£0 a month, ceilings named" and the who-pays line about the seller's cost
    out  "What breaks first" and the "Not built" line
    kept the two plans: one desk £239 (UK) or $299 (US), bigger operations $699 to
         $1,499 (US list), with the date the prices were published
    new  six lines of what is in the price: every load in one row, the alert once, the
         draft waiting for a person, both channels, both lanes, and the record
    kept the two-market strip, because that is the product working, not your bill

  The zero-cost story stays in the README and the brief. It is no longer the spine of the
  pricing act. Measured: six acts, 9,255 px at 1440x900 (10.3vh), 10,906 at 1920x1080,
  8,013 at 390x844; price act 1.20vh desktop, 1.63vh phone; no overflow at five widths,
  CTA above the rail at every size, contrast 6.5:1 to 15.2:1, six rail stops, ruler,
  approve gate and escalation working, 21 of 21 tests.


------------------------------------------------------------------------
I16 · "WHERE IS THE INSTRUCTION LOG"
------------------------------------------------------------------------
WHAT
  You could not find it.

WHY
  It was written to lab/instruction-log.md, and lab/ is in .gitignore. So the file existed
  on the build machine and nowhere you could open it, which makes it my error, not yours.

RESULT
  PASS. The log now lives at docs/INSTRUCTION-LOG.md, tracked and committed, and it is
  named in the README so it can be found without being told the path. lab/instruction-log.md
  is now a two-line pointer at the new location. Plain text, same WHAT / WHY / RESULT
  shape, so it still copies cleanly.


------------------------------------------------------------------------
CORRECTIONS THAT OUTRANK ANYTHING ABOVE
------------------------------------------------------------------------
  Fictional company only. Harding Freight, Leicester. Every load stamped DEMO.
  No invented performance numbers. Free-tier figures carry the date they were read.
  The human presses send. TRACELOOP_AUTO_SEND stays off until you switch it on.
  No key, token or driver number in index.html, assets/ or any committed file.
  No em dashes in visible text, no act counters, no scroll cues, two fonts maximum,
  one engineered peak, the ending resolves, body contrast at least 4.5:1, reduced motion
  honoured, real text in the markup.
  Customer-irrelevant material does not go on the public page. I10 and I11 are that rule
  twice, and I15 is the same rule applied to the pricing act: a price shown to a customer
  is what the customer pays, never what the product costs you to run.


------------------------------------------------------------------------
WHERE THIS LOG CAN BE WRONG
------------------------------------------------------------------------
  I1, I4, I7, I8 and I9 are paraphrase. I kept the commits and the outcomes, not your
  sentence.
  I2 is quoted from the brief, not from this conversation.
  I3, I5, I6, I10, I11, I12, I13, I14, I15 and I16 are your words.
  Anything small you said in passing, a word choice, a preset, a colour, is in the page
  but not in this list, because it was not kept as an instruction.
