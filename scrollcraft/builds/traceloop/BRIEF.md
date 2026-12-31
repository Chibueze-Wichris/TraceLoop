# TraceLoop · build brief

Status: **interviewed, not self-authored.** Six questions asked in one pass, all six answered by the owner on 29 December 2026. Verbatim answers are quoted; authored decisions are labelled as such.

Deliverable: one static page, in this repository, served from the repo root (`index.html`, `assets/`). No build step, no keys, no network calls at runtime.

---

## 1. The interview, in the owner's answers

| # | Question | Answer given |
|---|---|---|
| 1 | What am I actually shipping? | **Scroll site + working browser demo.** "One deployable static site. The demo runs real JS on labelled sample freight data: driver message in, parse, sheet row update, ETA delta, Gmail draft out. No keys, no backend, $0 forever." |
| 2 | Which page grammar? | **Split stage: Manual vs Loop.** "Two columns held in tension the whole page, divider is the chrome... Scroll tips the balance; the close is the collapse into one full-width console." |
| 3 | The one moment they remember? | **The 47-minute replay.** "A scrubable trace of one real night... every plane resolves together: messages arrive, the sheet row fills, the ETA settles, the customer email lands." |
| 4 | Aesthetic family? | **Dense quayside ops.** "Near-black slate and hauler amber, tabular numerals, faint berth-grid lines, status chips... Dense, information-forward, zero AI-purple." |
| 5 | The close and the one action? | **"Run the night" to the live sandbox.** One label, everywhere. |
| 6 | Truth policy? | **Labelled demo, real limits.** "Fictional brokerage... sample loads clearly stamped DEMO, and any free-tier figure quoted with its real ceiling and date." |

Carried in from the original brief and kept, because they are the job rather than the design: the JTBD job story, the three job dimensions (functional, emotional, social), the four forces (push, pull, anxiety, habit), "say no to everything else", the $0 stack, shadow mode with hard authority limits, and a five-person board (Matt Pocock, Tech With Tim, Brad Traversy, Andrej Karpathy, Andrew Ng).

## 2. The brief

**What this is.** A dispatch loop for small freight operators, built for £0. The driver answers on the channel he already uses, in his own language. The reply becomes a typed record, a sheet row, an alert, and a customer draft that a person still has to sign.

**Who it is for.** The one dispatcher at a brokerage or forwarder of two to twenty vehicles, at 18:41 on a Friday, with a customer refreshing their inbox and a phone that is ringing out.

**What the visitor must believe by the end.** *The ETA can be known, and a person can still be the one who sends it.*

**What the visitor does next.** Presses **Run the night**. One label, used in the hero, in the sandbox, and on the rail.

**Who it is for.** The customer service lead at a broker or forwarder, not the dispatcher. The head says so in one line under the label. The price is not on the page: the page is for the person with the hour, and the invoice is a conversation with the buyer (§16).

**What already existed.** Nothing. No brand kit, no photography, no product shots, no logo. The page is therefore type, real markup and computed state: no generated imagery, no stock, no fake screenshots.

**Art direction.** Dense quayside ops: two grounds, one amber accent, Archivo for voice, JetBrains Mono for instruments. No violet, no cream-and-brass, no glass decoration.

## 3. Journey, beat by beat

1. **The gap.** One stage: "Forty one messages. No ETA." over three unread messages that each carry a piece of the answer, then an amber rule and the same minute resolved, "One trace. The answer in the row.", with the one action.
2. **Recognition.** The chase, on one ground and one column: the statement on the left, nine messages growing on the right, and one amber line at the end that says what the same hour cost the loop.
3. **The cost.** Authored silence, full width: 47 / 11 / 4 / 2 / 1 reading across the page, and one sentence beneath.
4. **The turn (peak).** The split returns, because here the comparison *is* the layout: one playhead from 18:41 to 19:28, the manual column filling with dead ends, the loop column resolving and stopping at 18:51.
5. **The price.** One warm ground, three plans side by side: a UK desk at £239 a month, a US desk at $299, bigger operations from $699 to $1,499, each card carrying its scope, a short reason and four lines of what is in it. The only cards on the page.
6. **Commitment.** The manual half slides away and the visitor is handed an input.

## 4. The feeling curve (written before the acts existed)

```
1  Curiosity      one minute, two worlds, a seam carrying an arrival time and its margin
2  Recognition    a log of nine messages grows and nothing gets answered
3  A sting        47 minutes against an almost empty stage, five figures, one sentence
4  Control        the playhead resolves the night; the jaws snap from ±38 to ±4   <- PEAK
5  Credibility    five names, five refusals, the code that enforces one of them
6  Trust          the bill is £0 and the ceilings are printed next to it
7  Resolve        the manual half leaves the frame and an input takes its place
```

No two adjacent acts carry the same feeling. Act 3 is deliberately quiet so act 4 has something to be loud against.

## 5. The peak

> The clock ran to 19:28 while the loop's column had already finished at 18:51, and the number on the seam snapped shut from ±38 minutes to ±4.

It lives in act 4, holds the largest span on the page (3.9 viewport-heights against 2.1 for the close), gets the only bespoke interaction, and is preceded by the quietest act.

## 6. The tell-someone sentence

> It's the site where scrolling runs one dispatcher's worst hour minute by minute, and the gap between the two halves closes until it is the width of an ETA you could actually quote.

## 7. Signature move

**The caliper on the seam.** The divider carries a live arrival time and its margin of error, drawn as a pair of jaws. Before the driver replies the jaws sit wide open (±38 minutes on the booking). The moment the reply parses they close on ±4 and the digits settle with a scramble. The caliper is not a one-off animation: it is bound to the same parser the sandbox uses, so whatever a visitor types re-opens it and re-settles it. In the sandbox the same instrument reads *no eta* when the driver has not given a number.

It is bespoke code in the page (`setGate`, `scramble`, the `--u` jaw mapping), not a parameter on a kit device.

## 8. Grammar: why split stage, and why not the other seven

- **Filmic one-shot** fails twice: the brief is a comparison, not a single argument, and the owner asked for a working sandbox at the end, which is chrome that a one-shot forbids.
- **Chaptered editorial** would be honest about the five memos and dishonest about the product: it forbids the full-bleed demo surface the scope answer requires.
- **Live surface** is the closest runner-up, but it bans the hero the owner asked for and buries the board inside app chrome.
- **Continuous world** is for a journey through a place; there is no place here, only one hour, and it would need a generated world we do not have.
- **Typographic poster** cannot carry a parser that computes.
- **Gallery / catalog** labels objects; this page argues about a decision.
- **Rhythmic cutlist** bans pin and dwell, which is exactly the device the peak needs.
- **Split stage** is the only grammar where the manual and the loop are held against each other the whole way down, with a chrome that can carry an instrument, and a close that is a collapse into one side.

## 9. Score table

| Act | Device | Why this one |
|---|---|---|
| 1 Split | `parallax` (planes, pointer depth) + two held grounds | the two ways of working in one frame, with the seam as a third object between them |
| 2 Chase | `pin` + cued log, statement beside a log | the log grows while nothing is answered |
| 3 Cost | `flow` + `count` (real scenario figures) | silence; numbers reading across an otherwise empty band |
| 4 Loop | `pin` + a bespoke scroll playhead + pointer scrub + `count` | the peak: one clock, two columns, the largest span on the page |
| 5 Price | `flow` + `reveal` (three cards, short stagger) | comparison at a glance, and the only place a customer price is named |
| 6 Close | `pin` + transform-only door + live input | the collapse resolves into something the visitor operates |

Families used: parallax, pin, flow, count, reveal, plus two bespoke interactions (the playhead, the caliper). No family twice in a row. No `scrub` at all: there is no footage, and inventing one would have meant generating a world this brand does not need.

Total: **6 acts, 10.1 viewport-heights at 1440 × 900** (measured: 9,110 px document, 900 px viewport; 9.9 at 1920 × 1080; 10.0 on a 390 × 844 phone). Act spans at 1440: split 0.95, chase 1.46, quiet 0.59, **loop 3.90**, price 1.07, close 2.10. On a phone: split 0.99, chase 0.93, quiet 0.67, loop 3.40, price 1.70, close 1.75.

**Where the split lives.** Only at the replay, and at the close, where it collapses. The head and the four middle acts are single-column, full-bleed sections on one ground each. The chrome agrees: on those acts the seam, the two margin labels and the caliper step back to nothing, so the page alternates between a divided frame and a whole one. Repeating the split for seven acts was the version this replaced (see §13).

## 10. Authored silence

- Act 3 in full: a mostly empty viewport between two dense acts. It is intended, not dead scroll.
- The first 500 px of act 7, where the manual half slides out of frame and the sandbox is still arriving.
- The console in act 4 between 18:41 and 18:43: an empty sheet row and an empty draft, because that is exactly how much the system knows at 18:41.

## 11. Fingerprint gate

The registry (`scrollcraft/FINGERPRINTS.md`) was empty before this build, so the gate has nothing to clear: this is the first row. Against each future row this build must differ on at least four of six dimensions. What it claims, for the next build to avoid: split stage grammar used only at the head and the peak, seam-as-chrome with a caliper, a 7-act 11.2vh shape whose longest act is a scroll playhead, a close that is a door slide into a live form, and the caliper signature move.

## 12. Verification, and its limits

Verified with headless Chromium (Playwright) at 390 × 844, 1024 × 768, 1280 × 800, 1440 × 900 and 1920 × 1080: layout, no horizontal overflow, hero headlines at two lines, the sandbox fitting without an inner scroll at every size, the act sequence and spans, the parser's five sample outcomes, the board accordion and its tied veto, the ruler drag and arrow keys, the rail jumps, the sandbox's approve and copy states, reduced motion, and a tab-order pass. The head, the price band and the market strip were measured after the revision: head 854 px at 1440 (one stage), 850 at 390, and every new string sampled at 7.4:1 or better.

The parser and the loop are also covered by `node scripts/test.mjs`: 21 checks over the five sample messages, both lanes, the draft copy, the row write, auto-send staying off, the token and signature refusals, and the public endpoints.

Not verified: a physical iPhone or Android device (no real video is used, so the usual iOS clip lifecycle does not apply, but touch scrolling and Low Power Mode were not tested), Safari and Firefox rendering, and any automation on a real phone. Screen-reader output was not tested with a real user.

## 13. Revision, 29 December

The owner asked, after the first build: *"remove the split screen on most of the pages"*. The first build held the split for all seven acts, which read as a template rather than an argument.

What changed:

- **Acts 2, 3, 5 and 6** are now single-column sections on one ground each: the chase (warm), 47 minutes (canvas), the board (cool), the bill (warm). They keep their content but lose the second ground, the second label and the seam.
- **The chase** became an editorial pair: the statement and its note on the left, the growing log on the right, and a single amber line where the loop's answer lands. Its second feed (seven rows of the loop's own events) was cut, because the peak shows those turns in full and repeating them here diluted both.
- **47 minutes** now reads across the full width: five figures on their own rules, then the statement.
- **The board** puts the five vetoes in a row above the memos, so the refusals arrive before the people who made them.
- **The bill** is a full-width ledger with the ceilings right-aligned, then the limits in two columns.
- **The chrome steps back** on every single-column act: seam, margin labels and caliper fade to nothing, and return at the peak. The caliper therefore lands harder when the replay starts.
- The split survives where it is the argument: the opening frame (two ways of working, same minute) and the replay (two columns, one clock), and at the close, where the manual half leaves the frame.

## 14. Revision, 29 December (second)

The owner asked next: *"remove the split screen at the head"*. The head was still the last place the two grounds met side by side outside the replay.

What changed:

- **The head is one stage** on the canvas ground: label, "Forty one messages. No ETA." at display size, the lede, the three unread messages in a row at staggered heights, then the amber rule with "One trace. The answer in the row.", one paragraph, **Run the night**, and the note.
- **The two headlines became one headline and one line.** The loop's half of the old head is now the resolution of the same block rather than a competing column, which also shortens the read before the first action.
- **The slips left the stack.** They were three absolute cards at parallax offsets; they are now a row of three at slightly different heights, still drifting with the pointer, so the desk reads without a column structure.
- **The copy that only worked as a column came out**: the second lede was folded into the answer paragraph, and the four minute chips ("18:41 question, 18:43 reply, 18:43 parse, 18:45 draft") were cut. The replay introduces those times properly.
- **The first rail stop is renamed** from "the split" to "the gap", and the head's phase label with it.
- The pointer depth survives: the grid plane still moves under the cursor, and the slips drift with it.

The split now exists in exactly one place, the replay, plus the close, where it closes.

## 15. Revision, 29 December (third): back to the original, and a server

The owner compared the page to the original product note and found three drifts, then
asked for the drifts fixed and for the loop to be connectable to real keys.

**The drifts, as named:**

1. **No price and no buyer.** The page argued to the dispatcher and never asked anyone
   for money. Now the first screen carries "for the customer service lead · £239 or
   $299 a month" beside the label, and the bill act carries the full band: £0 to run it,
   £239 to buy it, one desk at 300 loads, $699 to $1,499 above, plus the line that the
   free tiers are the seller's cost and not the buyer's.
2. **The US half was missing.** No dollar sign, no US broker, no South Asian driver. The
   bill act now sets the two markets side by side, and the parser gained a second lane
   table, Laredo to Dallas on I-35, with Hinglish detection. `/api/parse` takes
   `{"lane":"us"}` and returns 12:21 against a 12:15 booking: six minutes late, same
   bands, same row.
3. **"Never auto-send" was mine, not the owner's.** The veto is now "Sending without a
   person, on day one", and the send is a switch: `TRACELOOP_AUTO_SEND=off` by default,
   on per message type, and the row records the day it changed. The demo keeps the
   switch off and says so.

**Also fixed:** Microsoft Teams is named next to Slack in the ledger, in the runbook and
in the alert provider, so the alert is Slack or Teams, not Slack.

**The server.** The loop behind the page is now real code in this repo: `shared/parse.js`
is one parser, imported by the page and by the API, so "the sandbox is real" survives
contact with production. `lib/` holds the pipeline, the draft writer, the sheet store and
seven provider adapters (Gmail, Sheets, WhatsApp Cloud, Telegram, Slack and Teams,
Gemini). `api/` exposes parse, loads, approve, chase and two webhooks, each with its own
auth: bearer for the admin calls, HMAC for WhatsApp, a secret header for Telegram, a cron
secret for the chase. Keys live in environment variables only, `.env.example` lists every
one, and `docs/PRODUCTION.md` is the runbook from empty project to first live message.

**Deliberately still true:** the page itself makes no network call at runtime, and the
demo needs no key. The production loop is a second surface on the same parser, not a
rewrite of the first.

## 16. Revision, 29 December (fourth): the bill leaves, the head centres

The owner read the bill act and asked for it to come out: *"Keep the site but remove the
page containing the below info. The customer doesn't need to see it."* The same message
asked for the head to be centred, because a left-aligned block in a 1180 px measure read
as cramped.

**Removed, whole:** the act that carried the free-tier ledger, the who-pays argument, the
two price points, the two-market strip, the "what breaks first" limits and the not-built
line. Six acts now, not seven. Consequences, taken deliberately:

- **The price is off the public page entirely**, including the number in the head's top
  line. What remains is the buyer, in one sentence: for the customer service lead at a
  broker or forwarder.
- **The rail is six stops.** The £0 stop is gone, and `NAV_LABELS` no longer carries a
  `cost` entry.
- **The US market lost its home on the page.** The lane table, the Hinglish detection and
  the `lane: "us"` API path all survive in `shared/lanes.js` and the runbook; the visible
  Laredo example went with the act. Restoring it would mean one line somewhere the page
  already has room.
- **The head stopped pointing at a bill** ("The bill is in act six" is now just "The
  sandbox is real. The loads are not.").

**Centred:** the head is now centred as a block, not a column. The label and the buyer
sentence stack and centre, the headline, lede, answer, CTA and note all centre, and the
three slips sit in a 1000 px row with their text still left-aligned inside the bubbles,
because a centred message excerpt does not read like a message.

**Measured after:** head 859 px at 1440 × 900, 834 at 390 × 844, 1034 at 1920; the CTA
still lands above the rail at every size; document 9,041 px (10.0vh) on the desktop and
7,779 (9.2vh) on the phone. Contrast of the new strings 7.4:1 or better, no horizontal
overflow, six rail stops, and the sandbox, replay, ruler and approve all still work.

## 17. Revision, 29 December (fifth): the board leaves, the bill returns

Two instructions arrived in the same turn, and they pull in opposite directions. The
first took a whole act out; the second put a whole act back.

**Out: the board.** The owner pasted the act back and said: *"Remove the part of this
board report in the site, keep the site but remove that section."* That is the
five-veto row plus the five member memos, and the footer line that credited the five.
The reasoning in §16 holds here too: it argued with itself in public, in an engineer's
voice, and a customer did not need it. The page now has no act that takes a position on
how it was built.

- `section#board` (5,994 bytes) deleted, with the footer credit.
- `engine.js` lost the accordion block, `lightVeto`, and the `board` nav label.
- The dead `.vetoes--row`, `.board__label`, `#board .aside` and `#board .board` rules
  came out of `site.css` at the same time.

**Back: the bill.** The owner then asked: *"Put the pricing page section in that same
page."* The act returns exactly as it was in `1dd319c`: the eight-tool ledger with the
date the ceilings were read, the who-pays paragraph, the two price points (£239 a
month for one desk in the UK, $299 in the US; $699 to $1,499 for bigger operations),
the two-market strip with the Laredo Hinglish example, and the what-breaks-first list.

- `section#cost` restored between the replay and the close, `data-phase="£0"`.
- `NAV_LABELS` carries `cost: "the bill"` again, and the clock rule pins 19:28 on the
  bill as well as on the silence and the close.
- The `.buy`, `.tiers`, `.tier__price`, `.markets` and `.market` blocks and their mobile
  rules came back to `site.css`.
- The US market came back with the act, which is where it lived.

**Measured after:** six acts, 9,802 px document at 1440 × 900 (10.9vh), 11,473 at
1920 × 1080 (10.6vh), 8,454 at 390 × 844 (10.0vh). Act spans at 1440: split 0.95,
chase 1.46, quiet 0.59, **loop 3.90**, bill 1.83, close 2.10; on the phone split 0.99,
chase 0.93, quiet 0.67, loop 3.40, bill 2.18, close 1.75. No horizontal overflow at
1440, 1280, 1024, 390 or 1920, the CTA still above the rail at every size, six rail
stops, the ruler, the approve gate and the escalation path all still work. Contrast of
the restored strings 6.5:1 to 15.2:1. `scripts/test.mjs`: 21 of 21.

## 18. Revision, 29 December (sixth): the price is the customer's price

The owner corrected §17 in one line: *"When I said put the pricing page, i meant the
pricing page for what it costs the customer not what it costs me."* The act that came
back in §17 was the original bill, and the original bill was two arguments welded
together: what the loop costs to run, which is the seller's business, and what a desk
costs to buy, which is the buyer's.

**Out of the act**, because it priced the seller and not the customer:

- the eight-tool free-tier ledger and the note about re-reading each provider's terms;
- the heading "£0 a month, ceilings named", which led with the running cost;
- "What breaks first" (six minutes per run, template approval, rate limits, one human)
  and the "Not built" line, which were engineering notes wearing a price label;
- the "Every row above is the seller's cost, and it is nothing" sentence.

**In the act**, all of it addressed to the desk that pays:

- heading **"One desk. £239 a month."**, with the buyer named in the first line: the desk
  that owns the customer signs this, not the dispatcher;
- the two plans, unchanged in fact, and the date the prices were published;
- **six lines of what is in the price**: every load in one row, the alert once, the draft
  waiting for a person, both channels, both lanes, and the record;
- the same two-market strip, which is the product working, not the seller's bill;
- the rail stop renamed from "the bill" to **the price**, and the section id from `cost`
  to `price` with it.

**Why it reads better.** The old act answered "how is this so cheap", which invites the
customer to think about the seller's margins. The new one answers "what do I get for
£239", which is the question the buyer actually asks. The zero-cost story is still true
and still in the README and the brief; it is no longer the spine of the pricing act.

**Measured after:** six acts, 9,255 px at 1440 × 900 (10.3vh), 10,906 at 1920 × 1080,
8,013 at 390 × 844 (9.5vh). Price act 1.20vh on the desktop and 1.63vh on the phone. No
horizontal overflow at 1440, 1280, 1024, 390 or 1920, CTA above the rail at every size,
contrast 6.5:1 to 15.2:1 on the new strings, six rail stops, ruler, approve gate and
escalation unchanged, and `scripts/test.mjs` 21 of 21.

## 19. Revision, 29 December (seventh): the price as three plans

The owner sent a reference pricing page and asked for this act to copy its layout while
the rest of the site stayed as it was: *"Do the pricing section of the page TO COPY THIS
LAYOUT WHILE KEEPING THE BRAND SECTIONS THE SAME."* The stated reason: *"to improve the
pricing page ui"*.

**What was copied from the reference**, in structure only: a centred label, headline and
lede, then three equal cards in a row. Each card is a tinted band carrying plan name, a
small "starts at", the price at display size, a per-month line and a scope chip where the
reference puts its dropdown; then one sentence on who the plan is for; then a rounded
call to action; then a rule and a four-line feature list with ticks.

**What was not copied**, because it would have invented facts or broken the brand: the
pale green and white palette, the dropdown (a control that changes nothing is a lie, so
the scope is stated instead), "Talk to sales" (there is no sales address to point at), and
any figure the owner has not published. The page keeps one ground, one amber, Archivo and
JetBrains Mono, and one action: every card ends in **Run the night**, with a screen-reader
suffix naming the plan.

**The three plans**, from the two published price points:

  One desk, UK      £239 a month, up to 300 loads
  One desk, US      $299 a month, up to 300 loads, US lane table
  Bigger operations $699 to $1,499 a month, US list, quoted in sterling in the UK

Each card carries four lines of what is in it, in place of the six-line list that stood
under the old table. The table, the two-market strip and the "In the price" list are gone:
the cards do that work now, and the note underneath keeps the date and the terms.

**Why it is better.** The table made a buyer read across three columns to assemble one
plan. The cards let them read one column and stop. The act also gets shorter: 1.07vh
against 1.20vh, because the comparison is denser.

**Measured after:** six acts, 9,110 px at 1440 × 900 (10.1vh), 10,732 at 1920 × 1080,
8,464 at 390 × 844 (10.0vh); the price act 1.07vh desktop and 1.70vh phone. No horizontal
overflow at 1440, 1280, 1024, 390 or 1920, CTA above the rail at every size, contrast
6.5:1 to 11.4:1 across the new card text, six rail stops, ruler, approve gate and
escalation unchanged, `scripts/test.mjs` 21 of 21. Cards are the only cards on the page,
and the reveal still runs on scroll with reduced motion resolving instantly.

## 20. Revision, 29 December (eighth): the annual lock

The price page now sells time as well as desks. The heading hands over both numbers,
£239 a month or £1,500 a year, and a two-tab billing switch sits above the cards.

**The switch.** `role="tablist"`, two tabs, Monthly and Annual, with a note under them:
"Annual is one payment for the year. Monthly is paid each month." Annual is selected
when the page loads, so the first price a buyer reads is the yearly one. Arrow keys
move between the tabs, Home and End jump to either end, Enter or Space selects, and the
roving `tabindex` keeps the group to a single tab stop. The switch does not reflow the
cards: both blocks are in the markup and the panel's `data-billing` attribute hides the
other one, so pressing a tab swaps the figures in place.

**The figures.** The two one-desk cards carry both billing blocks. Annual: £1,500 a year,
billed yearly, with "£125 a month, saves £1,368 a year" under it; $1,700 a year, billed
yearly, with "$141.67 a month, saves $1,888 a year". Monthly: £239 and $299 as before.
The maths is exact: 1,500 ÷ 12 = 125, and 239 × 12 = 2,868, so a year at the monthly
rate costs £1,368 more. In dollars, 1,700 ÷ 12 = 141.67, and 299 × 12 = 3,588, so the
year saves $1,888. Bigger operations is unchanged: it is quoted per desk, monthly, and
carries no annual figure, because that desk is priced per load volume.

**The note.** "No annual lock in" is gone from the footnote. It was true when every
price was monthly; it is not true now, and nothing replaces it: the tab and the
equivalents say what the year costs without arguing.

**Measured after:** six acts, 9,246 px at 1440 × 900 (10.27vh) and 8,629 at 390 × 844
(10.22vh). The price act is 1,095 px (1.22vh) on desktop and 2,012 px (2.38vh) on the
phone. No horizontal overflow at 1440, 1280, 1024, 390 or 1920, CTA above the rail at
every size, contrast 6.04:1 to 9.19:1 across the switch, the equivalents and the note,
six rail stops, ruler, approve gate and escalation unchanged, `scripts/test.mjs` 21 of
21, and the phone switch responds to a click at 390 × 844. On the phone the card's scope
line takes a 14 px gap so it does not sit flush under the monthly equivalent.

## 21. Revision, 29 December (ninth): two card sets, one basis each

The tab switch now swaps the cards themselves. Monthly shows three cards priced by the
month and nothing else. Annual shows three cards priced by the year and nothing else. No
card carries both prices any more: the two billing blocks that hid inside each card are
gone, and so is the reserved band that used to leave a gap under a monthly price.

**Why the previous version was wrong.** It swapped the figures inside one card set. The
cards stayed the same shape, the band kept a fixed height for the longer annual block, so
the monthly view read as an annual card with the year taken out. Two bases on one card is
two offers on one card; the tab is supposed to answer "how do you pay", and the answer
should be readable without comparing lines.

**What the page does now.** The tabs control two panels, `#price-monthly` and
`#price-annual`, each a `.plans` grid of three cards with its own `role="tabpanel"` and its
own `aria-labelledby`. The unselected panel carries `hidden`, and the stylesheet adds
`.plans[hidden]{display:none}` because `.plans` sets a display of its own. A `noscript`
block reveals both panels when JavaScript is off, so no price is unreachable.

  Monthly   One desk UK  £239, per month, billed monthly
            One desk US  $299, per month, billed monthly
            Bigger ops   $699 to $1,499, per month, billed monthly

  Annual    One desk UK  £1,500, a year, billed yearly, saves £1,368 a year
            One desk US  $1,700, a year, billed yearly, saves $1,888 a year
            Bigger ops   Quoted, a year, per desk, "no fixed price"

The annual card states the saving and no monthly equivalent, because the tab already
answers the monthly question and a monthly figure on the annual card is the mixing this
change removes. The bigger operations desk has no yearly list price, so under Annual it
shows "Quoted" rather than twelve times a monthly figure that was never published.

**The heading follows the tab**, as asked: "£1,500 a year." when the page loads, "£239 a
month." on Monthly. It is one `h2#price-head` with `aria-live="polite"`, so a tab press is
announced as well as seen. Both strings are one short line, so the act does not jump when
the text changes.

**Spacing is per set, not shared.** The card band is 204 px in the monthly grid and 240 px
in the annual grid, and 0 on the phone where the cards stack; each grid aligns its own
three cards, and there is no reserved space for a line that is not there. Switching
re-measures the page and the rail cues, because the annual view is 36 px taller than the
monthly one on a desktop: without the re-measure, the rail's price stop and the ruler would
drift by that 36 px.

**Measured after:** six acts, 9,248 px at 1440 × 900 (10.28vh) on Annual and 9,212 px
(10.24vh) on Monthly, 10,872 at 1920 × 1080 (10.07vh), 8,599 at 390 × 844 (10.19vh). The
price act is 1,097 px on Annual and 1,061 on Monthly at 1440 (1.22vh and 1.18vh), 1,981 and
1,942 on the phone. On load only the annual panel is rendered visible and only its text is
in the accessibility tree; clicking Monthly leaves no "£1,500", no "$1,700" and no "billed
yearly" anywhere the browser renders. Arrow keys, Home, End, Enter and Space move and select
as before, Tab leaves the group for the first card's action, and the card bands, scope chips,
actions and feature lists line up within each set at 1440. No horizontal overflow at 1440,
1280, 1024, 390 or 1920, CTA above the rail everywhere, contrast 9.04:1 for the saving line,
8.23:1 to 9.19:1 for the tabs, 11.38:1 for the scope chip, six rail stops, ruler, approve
gate, escalation and `scripts/test.mjs` 21 of 21 unchanged, no console errors.

## 22. Revision, 29 December (tenth): one market, three plans, sterling only

The act is now priced for one market. TraceLoop sells to UK customers, so every figure on
the act is sterling and the dollar signs are gone, including the ones that were only there
to label a lane table. Two named plans replace the two one-desk cards, and bigger
operations keeps its name, its features and its "quoted per desk" line, with a price slot
that no longer carries a dollar range.

**The plans.**

  Starter            £239 a month, billed monthly
                     £1,500 a year, billed yearly, saves £1,368 a year
                     up to 300 loads
  Pro                £499 a month, billed monthly
                     £2,500 a year, billed yearly, saves £3,488 a year
                     up to 500 loads, with a team of up to 5 members
  Bigger operations  Quoted, "no fixed price", per month or a year, per desk,
                     quoted in sterling

Starter keeps the four lines it had: every load in one row, the alert once in #ops, the
draft waits for a person, WhatsApp or Telegram for the driver. Pro's head reads "Everything
in Starter, for a team of up to 5 members" and its four lines are English and Polish both
parsed, both lanes on one row, Slack or Teams for the desk, the audit trail kept for the
customer. Bigger operations reads "Everything in Pro, plus" over the four lines it already
had; the "Priced in dollars, invoiced in dollars" line went with the US card.

**The maths, stated rather than rounded.** 239 × 12 = 2,868, so a year at the monthly rate
costs £1,368 more than £1,500. 499 × 12 = 5,988, so it costs £3,488 more than £2,500.
Neither card claims a percentage, and bigger operations claims no figure at all, because
that desk is quoted.

**The switch.** Same control, brand typography: one rounded track with an amber hairline,
two tabs set in the mono face at 10 px with .16em tracking, the active one filled amber with
the dark ink. Under it a line now states the basis and changes with the tab: "Showing
monthly prices: paid each month." on Monthly, "Showing yearly prices: one payment for the
year." on Annual, announced politely. The heading keeps changing with the tab, £239 a month.
on one, £1,500 a year. on the other, because the top line is the Starter price.

**Aligned features.** Pro's feature head runs to two lines where Starter's and Bigger's run
to one, which pushed Pro's ticked list five pixels below the others. The head now reserves
two lines on every card, so all three lists, all three actions and all three scope chips
share a top at 1440 in both tabs.

**Measured after:** six acts, 9,246 px at 1440 × 900 (10.27vh) on Annual and 9,210 on
Monthly, 10,869 at 1920 × 1080 (10.06vh), 8,643 at 390 × 844 (10.24vh). The price act is
1,089 px on Annual and 1,059 on Monthly at 1440. No dollar sign anywhere in the document,
checked on both tabs. No horizontal overflow at 1440, 1280, 1024, 390 or 1920, CTA above the
rail everywhere, contrast 7.08:1 on the basis line, 8.23:1 and 9.19:1 on the tabs, 9.04:1 on
the saving line, 11.38:1 on the scope chip, 6.49:1 on the act's label, six rail stops, ruler
47, approve gate and escalation unchanged, 21 of 21 tests, no console errors.

## 23. Fix, 29 December: the switch that did not switch for you

You reported the Monthly and Annual tabs doing nothing on the live site, and looking like
something borrowed rather than something the page had drawn. Both are the same fault: your
browser was still holding an earlier `site.css` and `engine.js`.

**What that did.** The new markup puts each card set in its own panel and hides one with the
`hidden` attribute. The rule that makes `hidden` win over `.plans{display:grid}` and the
code that toggles the panels both arrived with this change, so a page assembled from new
HTML with an old stylesheet and an old script shows both sets, or neither moves, and the
tabs keep the old small pill. Nothing was broken in the deployed files; the pair the browser
assembled was.

**Three fixes.**

  1. The page now asks for versioned files: `assets/css/site.css?v=23`,
     `assets/js/night.js?v=23`, `assets/js/engine.js?v=23`. A browser that holds the old URL
     keeps the old file, and a browser asking for a new URL cannot be given the old one.
  2. `vercel.json` sends `Cache-Control: no-cache, must-revalidate` for `/` and
     `/index.html`, and `max-age=0, must-revalidate` for `/assets/css` and `/assets/js`, so
     the page can never pair fresh HTML with stale chrome. Fonts keep their one-year
     immutable rule.
  3. Three critical rules are inlined in the head, so they travel with the HTML and cannot
     go stale: `.plans[hidden]{display:none !important}` and the two rules that show the
     word "showing" on the chosen tab. A test that disables the stylesheet entirely and
     loads the old hide rule instead still switches cleanly and still hides the off panel.

**The control, on brand.** The rounded pill is gone. It is now two buttons the page could
have drawn itself: 50px tall, mono caps at 11px with .18em tracking, a hairline outline on
the one not chosen and solid amber with the dark ink on the one that is, a 7px state dot in
each (ring when off, filled when on), and the chosen one adds "· showing" to its own label,
so the state sits in the button as well as in the line beneath it. Arrows, Home, End, Enter
and Space are unchanged, and the buttons are the same single tab stop.

**Measured after:** six acts, 9,257 px at 1440 × 900 on Annual (10.29vh) and 9,221 on
Monthly, 10,880 at 1920 × 1080, 8,650 at 390 × 844 (10.25vh). The price act is 1,106 px on
Annual and 1,070 on Monthly at 1440. Buttons are 50px tall at 320, 360, 375, 390 and 414
wide with no overflow and no wrapped or clipped labels. Contrast 9.19:1 on the chosen
button, 15.2:1 on the unchosen one, 7.08:1 on the line beneath. No horizontal overflow at
five widths, CTA above the rail everywhere, six rail stops, 21 of 21 tests, no console
errors, and a click works at 390 × 844.
