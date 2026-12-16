# Reference lock: Moreeb Clean · "Made of here" v4

Status: user-approved design concept (16 Dec 2026), rebuilt into the live app on branch `redesign-v4`.
Binding philosophy: `design/PHILOSOPHY.md` (7 principles, each with a check). Tokens and materials: `design/TOKENS.md`.
Approved concept file: `moreeb-v4.html` (Lavish board, tatweer-concepts).

## Direction
Every colour, line and pattern traced to Tal Moreeb. The shell is quiet; each thing brings its own colour from
what it is made of: the crest of the dune for the sign and camper screens, ghaf leaf for the stamp ink, ember for
litter, the night sky for the crew, card stock for the pass, goat-hair black for ink, sadu wools only in woven rows
that count real clean seasons.

## Story (public page, in this order)
1. One true fact: the latest real stamp ("TM-0xx was left clean"), or a labelled example when none exists.
2. The sign, the colour of the crest it stands on.
3. Three checks and a stamp.
4. The share card (reached from the pass wallet, never pushed on the success screen).
5. The crews' morning route, with six pictograms.
6. What we measure: real numbers only, or a designed empty state.
7. Privacy: we watch the dune, not the people.
8. Why it looks like this (colophon with sources) and the token table.

## Components
Stamp (ink grain, falling pressure, second strike) · plot pass on card stock with perforation and woven season rows ·
sadu weave row and band · six crew pictograms on a 24 px grid (bags, fire, glass, broken gear, tent, buried) ·
drawn dune from real contours · crest plot sign with a real QR.

## Do
1. The plot code leads; the app name is small and last.
2. Numbers only in ledgers (crew page, the "What we measure" section), always from the database.
3. Never invent seasons: woven rows come only from stamps this phone holds.
4. Arabic one step larger, line height 1.7, never letter-spaced; the leaving screen is designed Arabic-first.
5. Targets ≥ 44 px, functional text ≥ 12 px, AA contrast, reduced motion respected.

## Don't
1. No stamp on imagery (the v4 Done-screen slip: green stamp over a green farm grid).
2. No gradients, glow, purple, emoji icons, `transition: all`, tracked-caps kickers.
3. No sample numbers presented as real; examples are labelled "Example".
4. No names, faces, accounts or phone trails; crews see plot codes only.

## Changelog
| Date | Change | Reason | Decided by |
|---|---|---|---|
| 2026-12-16 | created: "field instrument woven from Al Dhafra" (Readex Pro / Reem Kufi, sand paper, madder accent) | kickoff | Claude, approved by Munawwar |
| 2026-12-16 | 16 Dec 2026: superseded by Made of here v4, user-approved | user approved the v4 concept and asked for the live app to be rebuilt | Munawwar |

```slop-gate
allow: []
token_files: [src/app/globals.css]
```
