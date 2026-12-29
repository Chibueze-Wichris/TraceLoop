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

**What already existed.** Nothing. No brand kit, no photography, no product shots, no logo. The page is therefore type, real markup and computed state: no generated imagery, no stock, no fake screenshots.

**Art direction.** Dense quayside ops: two grounds, one amber accent, Archivo for voice, JetBrains Mono for instruments. No violet, no cream-and-brass, no glass decoration.

## 3. Journey, beat by beat

1. **Split established.** The same minute, written twice. Left, warm and cluttered: 41 messages, three slips, no ETA. Right, quiet and precise: one trace, one row, one draft.
2. **Recognition.** The chase: nine messages, two calls, one guess, against a loop that needs one reply.
3. **The cost.** Authored silence: 47 / 11 / 4 / 2 / 1 against a near-empty stage, and one sentence.
4. **The turn (peak).** The same load, run twice, on one playhead from 18:41 to 19:28. The manual column fills with dead ends; the loop column resolves and stops changing at 18:51.
5. **Substance.** The board, five memos, five vetoes. This is the "why it holds up" beat.
6. **Range.** What £0 buys, with the ceilings named, and what breaks first.
7. **Commitment.** The manual half slides away and the visitor is handed an input.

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
| 2 Chase | `pin` + cued log + `count` | the log grows while nothing is answered |
| 3 Cost | `flow` + `count` (real scenario figures) | silence; numbers against an empty stage |
| 4 Loop | `pin` + a bespoke scroll playhead + pointer scrub + `count` | the peak: one clock, two columns, the largest span on the page |
| 5 Board | `flow` + disclosure (accordion, keyboard) | information, short stagger, no cards |
| 6 Cost of £0 | `reveal` (staggered wipes) | information, short stagger |
| 7 Close | `pin` + transform-only door + live input | the collapse resolves into something the visitor operates |

Families used: parallax, pin, flow, count, reveal, plus two bespoke interactions (the playhead, the caliper). No family twice in a row. No `scrub` at all: there is no footage, and inventing one would have meant generating a world this brand does not need.

Total: **7 acts, 10.8 viewport-heights at 1440 × 900** (measured: 9,721 px document, 900 px viewport; 11.4 viewport-heights on a 390 × 844 phone). Act spans at 1440: split 0.95, chase 1.46, quiet 0.84, **loop 3.9**, board 0.72, cost 0.78, close 2.10.

## 10. Authored silence

- Act 3 in full: a mostly empty viewport between two dense acts. It is intended, not dead scroll.
- The first 500 px of act 7, where the manual half slides out of frame and the sandbox is still arriving.
- The console in act 4 between 18:41 and 18:43: an empty sheet row and an empty draft, because that is exactly how much the system knows at 18:41.

## 11. Fingerprint gate

The registry (`scrollcraft/FINGERPRINTS.md`) was empty before this build, so the gate has nothing to clear: this is the first row. Against each future row this build must differ on at least four of six dimensions. What it claims, for the next build to avoid: split stage grammar, seam-as-chrome with a caliper, a 7-act 10.8vh shape whose peak is a scroll playhead, a close that is a door slide into a live form, and the caliper signature move.

## 12. Verification, and its limits

Verified with headless Chromium (Playwright) at 390 × 844, 1024 × 768, 1280 × 800, 1440 × 900 and 1920 × 1080: layout, no horizontal overflow, hero headlines at two lines, the sandbox fitting without an inner scroll at every size, the act sequence and spans, the parser's five sample outcomes, the board accordion and its tied veto, the ruler drag and arrow keys, the rail jumps, the sandbox's approve and copy states, reduced motion, and a tab-order pass.

Not verified: a physical iPhone or Android device (no real video is used, so the usual iOS clip lifecycle does not apply, but touch scrolling and Low Power Mode were not tested), Safari and Firefox rendering, and any automation on a real phone. Screen-reader output was not tested with a real user.
