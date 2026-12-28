# Fingerprints

Every site you build with **scroll-craft** gets one row here, appended after it
ships. The registry exists so your next build can prove it is a different page
rather than a re-skin of one you already made.

This file is **yours**. It starts empty on purpose: the gate is about not
repeating *yourself*, so it has nothing to say until you have built something.

The rules and the gate live in the skill's
`references/uniqueness.md`. Short version:

**A new build must differ from EVERY row below on at least 4 of the 6
dimensions.** Four against each row individually, not four on average across the
table. If a planned build fails, change the plan. Never edit a row to make room
for it.

The six dimensions are: **grammar**, **nav treatment**, **hero device**,
**act-sequence shape**, **close pattern**, **signature move**.

Dimension 6 is free, because a signature move is unique by definition. So the
gate really asks for three more out of the remaining five, and a build that
changes only grammar and world will fail it.

---

## The registry

| Build | Grammar | Nav treatment | Hero device | Act-sequence shape | Close pattern | Signature move | World | Port |
|---|---|---|---|---|---|---|---|---|
| TraceLoop AI | Live surface | App chrome: status bar, tab strip, breadcrumb; the surface itself is the navigation | The surface already running: a load row and a status line, no title stage | flow, pin, flow, pin, flow (silence), pin (peak 3.2vh), flow, pin (close). 4 pins + 4 flows. | An actual input: a command line with a cursor that runs the loop on sample data | The scroll-drawn route: the stroke draws itself from `--sc-p`, a marker travels the path, the ETA lands on the destination | Nocturne (photographic, practical lights) | 4500 |

---

## What is taken

- **Live surface** grammar with app-chrome navigation (status bar, tab strip,
  breadcrumb) and the surface-as-hero.
- **The input-as-close**: the final pinned act is a real command-line input
  that computes, not a button.
- **The scroll-drawn route** signature move: an SVG stroke driven by `--sc-p`
  with a travelling marker and a landing ETA.
- The **4-pin / 4-flow act sequence** with a dedicated near-empty silence beat
  before a 3.2vh peak.

## Appending a row

After shipping, add one line to the table and one bullet to **What is taken** if
the build claimed something new. Fill every column. Say what the build shares
with existing rows.

Rows are append-only. A build that has been superseded stays in the table,
because the space it occupies is still occupied.
