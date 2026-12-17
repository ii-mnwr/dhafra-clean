# Moreeb Clean identity · the survey sheet · ورقة المسح

Moreeb Clean is drawn the way a surveyor draws a place: from measurements, in one ink, with a fixed collar for the facts and the land left free. Approved direction: the v4 front page (17 Dec 2026). Board: `design/identity.html` (open it from the repo; it draws every asset with `design/identity-assets.js`). Files: `public/brand/` (marks, app icon, symbols, install icons); the favicon, apple icon and social images are `src/app/icon.svg`, `apple-icon.png`, `opengraph-image.png` and `twitter-image.png`. In code: `src/components/Brand.tsx` (mark, lockup, the set motion) and `src/components/Symbols.tsx`. Research with sources: `docs/research-identity.md`; ranked additions and microcopy: `docs/ideas.md`.

## The mark: the Moreeb trig
- **What it is:** the survey symbol for a fixed, measured point (a triangle and a dot, as on Ordnance Survey and Japan GSI maps), drawn with Tal Moreeb's own section.
- **Construction:** d = dot width. Base 9d. Left (windward) flank 36°, right (slip) face 61°: the 20° and 42° measured on our north–south profile (30 m elevation cells smooth the slip face; the face itself is steeper), heights doubled as sections are drawn. The front page says the same: steepest about 42° in our data. Dot centred on the triangle's incentre; it stands for the crest, 224 m above sea level.
- **Versions:** solid (goat triangle, sabkha dot), reversed (sabkha triangle, goat dot) for the collar, large with contour cuts at 120, 160 and 200 m (180 px / 25 mm and up only), favicon drawn separately on a 32 px grid, app icon on crest stock.
- **Clear space** 2d. **Minimum** 12 px / 4 mm (solid). Never symmetric, rounded, shaded, outlined or tinted.

## Lockups
Arabic leads, at the same height as the English capitals, with a hairline between: «تل مرعب نظيف | MOREEB CLEAN». Stacked: mark, Arabic, English, then the survey line `TAL MOREEB · 22.981 N 53.787 E · CREST 224 M`. The favicon and app icon carry no letters.

## The collar
A goat-black band across the top of every printed or shared piece, like the band on US park brochures and the margin text on a survey sheet. It carries names reversed out and real data only: place, coordinates, data source, contour interval, season, night of the festival.

## Colour is a material (one job each, and a "never")
| Token | Value | Material | Job | Never |
|---|---|---|---|---|
| sabkha | #F1EEE7 | Liwa salt flat | Ground of public pages and prints | A card on a card |
| goat | #1B1714 | Sadu goat-hair black | All ink, the collar (15.4:1 on sabkha) | Large flat fills except the collar |
| crest | #E2A65B | Lit dune crest | Sign stock, plots in use (black on crest 8.3:1) | Text on white (about 2:1) |
| ghaf | #2F4A22 | Ghaf leaf | Only "left as found" (8.5:1 on sabkha) | Any other meaning |
| ember | #A8432A | Burnt ember | Only the litter symbol (5.2:1 on sabkha) | Filling a whole plot on a public page |
| card | #FBF7EE | Print-shop card | Only the pass | Page grounds |

Everything must also work in black ink alone.

## Type
| Role | Family |
|---|---|
| Arabic display | Kufam 800 (Wael Morcos, drawn for signs and wayfinding) |
| English display, plot codes | Archivo 850 at 62–66% width |
| Measured things | IBM Plex Mono |
| Arabic text and UI | IBM Plex Sans Arabic |
Arabic is never letter-spaced or set in capitals and sits one optical step larger.

## Symbols (survey map vocabulary, 24 px grid, square ends)
Crest / trig · plot (square and dot) · left as found (ghaf square, bench-mark arrow) · camp here now (crest square) · litter (ember diamond) · crew route (dashed line with stops) · spot height (dot and number). Files: `public/brand/symbols/`; in code `src/components/Symbols.tsx` (`mono` draws them in one ink for print).

## Pieces
- **Plot sign:** A6, one ink on crest stock: collar, plot code (reads from a car), area, the promise in both scripts, QR, mark.
- **Share card** 1080×1350: the dune, the sweep with the camp's plot outlined in crest, "Left as found. تُرك كما وُجد." Good news only.
- **Social image** 1200×630: the dune cropped on the crest, "CREST · 224 M", stacked lockup, collar strip.

## Rules
1. Draw from the survey: survey symbols and our own data; never swooshes, camels, palms or falcons.
2. Keep the measured slopes.
3. Every number is measured or counted.
4. Arabic leads at equal size, written not translated.
5. Crest is a ground, never text on white.
6. Green means left as found.
7. Draw the small sizes; never shrink the large mark.
8. Feedback, never shaming.

## Notes for the repo
- Elevation source: the app's drawing, section and sign cite SRTM (Terrarium tiles, 30 m cells), as in `src/lib/profile.ts`. The research notes also used a Copernicus GLO-30 profile; say SRTM on anything printed from this repo unless the data is re-sampled.
- The app keeps its older night tokens (sky, sand, ghaf-moon, the brighter ember for night) for camper screens; the identity tokens above govern the public page, prints and the brand pieces.
