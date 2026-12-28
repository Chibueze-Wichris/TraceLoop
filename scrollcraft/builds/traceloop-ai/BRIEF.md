# TraceLoop AI — BRIEF

scroll-craft build. Interviewed across two grilling rounds; all eight topics
answered by the user. Product decisions confirmed by the user. Nothing below is
inferred from the name.

## The eight topics

1. **Vibe.** Nocturne control room. Night, practical lights, wet reflections, a
   dispatch desk at 2am. User's pick.
2. **The scroll journey.** Live surface. The page IS the running loop: one
   chase, one load, one driver, end to end. The visitor never leaves the
   console.
3. **The energy curve.** Calm recognition at the surface, a steady trust beat
   on the stack, rising tension as the check-in goes out, authored silence,
   the peak, then relief and resolve. Not loud the whole way; not quiet the
   whole way.
4. **Feeling per stage and the ONE moment.** See the curve below. The one
   moment: the route draws itself under the hand and the ETA settles onto the
   destination.
5. **One thing no site they have seen does.** The route that draws itself from
   the driver's reply, scroll-driven, with the ETA landing on the destination
   node. This is the signature move.
6. **Range.** Premium-minimal inside the nocturne world. Dark, one accent,
   air. The world question governed; range authored as premium-minimal.
7. **One world or distinct scenes.** One continuous surface. The page never
   cuts away from the console; state advances inside it.
8. **Assets.** Nothing supplied. Fully generated photographic world, two
   stills, free. No brand kit.

## Product decisions (from the grill)

- **The belief:** "Chasing drivers stops being your job today."
- **The single action:** "Watch it run". The close is a real input, not a
  button: the visitor puts a cursor in a load ID field.
- **Demo scenario:** one chase, end to end, clearly labelled sample data.
- **Stack, named exactly:** Google Sheets (single source of truth), Gmail
  (trigger and customer drafts), Telegram (driver check-ins), Google Apps
  Script (the loop), one free LLM tier with structured JSON output. WhatsApp
  is documented as an extension, not load-bearing, because its free tier runs
  out.
- **Numbers:** none. No counters, no stat rows, no invented statistics. The
  live loop is the proof.

## The feeling curve (written before the acts)

| # | Emotion | What on screen causes it |
|---|---|---|
| 1 | Recognition | the console is already running; their own 2am, real markup, a load row |
| 2 | Trust | the stack, named line by line; the $0 claim is checkable |
| 3 | Tension | the check-in goes out; the status line says waiting |
| 4 | Patience (authored silence) | near-empty ground, the route faint, no copy |
| 5 | Clarity (PEAK) | the reply parses; the route draws itself; the ETA lands |
| 6 | Relief | the sheet updates, the draft is saved, a human signs off |
| 7 | Resolve | the input with a cursor in it |

No two adjacent acts carry the same feeling. The peak gets the largest span
(3.2vh) and the silence before it (act 4).

## The peak

> You watch a driver's text turn into a clean ETA while the route draws itself
> under your hand.

Lives in the peak pin. It is also the signature move, so the two point at the
same moment, as required.

## The completed tell-someone sentence

It's the site where you watch a driver's reply turn into a clean ETA while the
route draws itself under your hand.

## Authored silence

Act 4 (patience) is an intentionally near-empty flow section: ground, a faint
route, no copy. It is the silence before the peak, not dead scroll. The
verification pass must tell it from a failure.

## Grammar

**Live surface** (uniqueness.md §2.3). App chrome replaces nav: a status bar,
a tab strip, a breadcrumb. The hero is the surface already in a state, not a
title. The close is an actual input.

Bans honoured: no `scrub`, no `kinetic`, no `spotlight`, drift at zero steps
(one ground across the page). Leans on: `pin` (the surface holds while state
advances), `flow` + `in`, `reveal` in flow sections, `--sc-p` driven CSS for
the signature move. The surface is real markup computing real state from
sample data, and the page says on its face that the scenario is a demo.

## Signature move

**The scroll-driven route.** An SVG route whose stroke draws itself from the
peak act's `--sc-p`, a marker that travels the path, and the ETA landing on
the destination node. Coded in the page off the engine's published `--sc-p`;
the engine is untouched.

## Fingerprint gate

Registry empty at start. First build, nothing to clear. Row appended after
shipping.
