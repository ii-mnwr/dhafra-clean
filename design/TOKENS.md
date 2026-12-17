# Tokens and their materials · Moreeb Clean, "Made of here" v4

Source of truth for values: `src/app/globals.css` (`:root` and `:root[data-theme="night"]`).
Principle 1: colour is a material. Every token below has a material, and the signal tokens are kept apart
from the material tokens so status never depends on an item colour. Ratios are WCAG 2.x contrast ratios
computed from the hex values (16 Dec 2026).

## Material tokens

| Token | Value | Material | Used for | Contrast |
|---|---|---|---|---|
| `--crest` | #E2A65B | Sunlit dune crest at Tal Moreeb, late afternoon. Hue taken from Esri imagery of Moreeb's sunlit faces, lifted toward low-sun saturation. To confirm with a phone photo on site. | Plot sign, camper screens by day (the day ground), night buttons | Goat on crest 8.3:1 · crest on sky 9.1:1 |
| `--ghaf` | #2F4A22 | Ghaf leaf (Prosopis cineraria) in shade | Stamp ink by day, ticked checks, "clean" by day | On card 9.3:1 · on moonlit sand 7.3:1 · on crest 4.6:1 |
| `--ghaf-moon` | #A9C98A | The same ghaf leaf by moonlight | Stamp ink at night, clean markers on the night map | On sky 10.5:1 · on sky-2 9.5:1 |
| `--ember` | #F07A35 | Charcoal ember in the camp fire pit | Litter pins on the night map, pictogram tiles | On sky 6.9:1 |
| `--ember-deep` | #6E2805 | The burnt-out ember | Litter on light grounds (crew list by day, chosen pin kind) | On crest 5.0:1 |
| `--sky` | #0B0E12 | Liwa night sky, no street light | Night ground, crew map frame, night sections | — |
| `--sky-2` | #151A1F | The band of sky just above the horizon | Reserved for raised night surfaces | — |
| `--sand` | #EADBC0 | Moreeb sand by moonlight | Text on night; the ground under the success stamp by day | On sky 14.2:1 |
| `--sand-dim` | #A9A08C | Sand in shadow | Quiet text on night | On sky 7.5:1 |
| `--sabkha` | #F1EEE7 | Liwa salt flat (sabkha): the pale crusted ground between the Moreeb dunes | The front page's ground only (the survey sheet); other pages keep their grounds | Goat on sabkha 15.4:1 · goat-dim 8.3:1 · ghaf 8.5:1 · crest squares carry a goat border (crest alone is 1.8:1, never text) |
| `--card` | #FBF7EE | Print-shop card stock | The plot pass, the colophon, QR quiet zone | Goat on card 16.7:1 |
| `--goat` | #1B1714 | Goat-hair black of sadu weaving | Ink on light, day buttons | — |
| `--goat-dim` | #4D4337 | Worn goat hair | Quiet text on light | On crest 4.5:1 · on card 9.0:1 · on sand 7.1:1 |
| `--madder` · `--wool` · `--camel` | #A8221B · #EFE6D6 · #8A5A35 | Al Sadu: madder-dyed wool, undyed sheep's wool, camel hair | Only inside woven rows (one row = one clean season) and the share-card band | Pattern only, never text |

## Signal tokens (fixed meaning, never an item colour)

| Token | Value | Meaning | Where |
|---|---|---|---|
| `--sig-open` | = crest | A plot with a pass and no stamp yet | Map markers, route stops (outlined in ink on crest grounds) |
| `--sig-clean` (`-l` / `-d`) | = ghaf / ghaf-moon | Stamped clean, or walked clean by a crew | Map markers, the stamp, ticked checks, "Mark cleared" |
| `--sig-litter` (`-l` / `-d`) | = ember-deep / ember | An open litter pin | Pins with pictograms |

## Role tokens (switch with day / night)

`--ground`, `--ink`, `--ink-dim`, `--rule`, `--btn`, `--btn-ink`, `--ok`, `--ok-ink`, `--dune-ground`, `--dune-line`, `--stamp-ink`.
Day: crest ground, goat ink, goat buttons with card labels. Night: sky ground, sand ink, crest buttons with goat labels.
The pass is card stock in both themes. The crew map is always the night map (dimmed imagery) so crest and ghaf markers read.

## Type

| Family | Role |
|---|---|
| Archivo (variable, width 62–125) | Plot codes and display at 66–70% width, weight 850; UI text at normal width |
| IBM Plex Mono | The pass: header, dates, season labels |
| IBM Plex Sans Arabic | All Arabic. One optical step larger (16 → 20, 20 → 24), line height 1.7, never letter-spaced |
| Kufam (700, 800) | The two large Arabic headings on the front page only: the lead «اترك موقعك في تل مرعب كما وجدته.» and «المسح». Drawn by Wael Morcos for signs and wayfinding. `--k` |

Functional text is never below 12 px; Arabic functional text never below 16 px.

## Space: the nuqta

Base unit 4 px. All spacing, radius and type steps are multiples of 4 (radius 4 px on the pass only; everything else square).

## Tints and shades (no new hues)

Depth comes from the same materials at other strengths, never a new colour.

| Tint | Material | Used for |
|---|---|---|
| sand at 16 / 22 / 30% (index lines 32 / 42 / 55%) | moonlit sand | Hero contour layers by height: low, middle, high dune. Higher ground is lighter and nearer. |
| sand at 40%, 1.5 px outline | moonlit sand | The plot's footprint left on the ground when the stamped plot rises |
| goat hair at 12% / 22% | goat-hair black | Contour lines on the success-screen dune |
| goat hair at up to 10% | goat-hair black | The stamp's shadow on the card in the instant before the strike |
| white at up to 35%, soft-light, behind 60% opacity | the light on card stock | The paper sheen when the pass is tilted. A reflection, not a hue; it follows the light at 2.5× the card's tilt. |

## Motion

Values from `motion-rules`, `apple-design`, `choreograph` and the Apple Wallet research (§6.5–6.6). Only `transform` and `opacity` animate. Springs stay at bounce 0.15 or below; the stamp settle is the one exception, at 0.2 (Apple WWDC23: 0 default, 0.15 brisk, 0.3 bouncy, above 0.4 too much).

| Motion | Spec | Reduced motion |
|---|---|---|
| Stamp hover | 0–90 ms: opacity 0 → 1 at scale 1.25, rotateX 18° under a 600 px perspective, ease-out `cubic-bezier(.23,1,.32,1)` | — |
| Stamp strike | 90–210 ms: 1.25 → 0.96, rotateX → 0, ease-in `cubic-bezier(.5,0,.75,0)` (it accelerates into the paper) | — |
| Stamp settle | 210–510 ms: 0.96 → 1, spring bounce 0.2 / 300 ms, written as a CSS `linear()` curve (peak 1.045 of the travel) | — |
| Card dip | at 210 ms: translateY 2 px and back, 250 ms, bounce 0 | none |
| Ink spread | at 210 ms: opacity 0.85 → 1 and scale 0.975 → 1, 200 ms ease-out | none |
| Stamp shadow | 0–260 ms: goat hair 0 → 10% → 0, scale 1.2 → 0.9 | none |
| Haptic | `navigator.vibrate(12)` at 210 ms (Android; iOS has none) | none |
| Whole stamp | | 150 ms fade to the stamped state, no scale, tilt or dip |
| Ink spread | at 210 ms: one soft bloom of the stamp's ink from the impact, scale 0.2 → 1.35, opacity 0.3 → 0, 560 ms ease-out | none |
| Weave row (the loom's three beats) | 420–1520 ms, ease `cubic-bezier(.77,0,.175,1)`: warp lifts (0–18%: warp threads show and rise 4 px with the row's shed), weft crosses in reading direction (18–72%: a card-stock cover with a madder thread at its edge slides off, right to left in Arabic), row beaten tight (72–100%: 1 px past rest and home; warp threads go). Only seasons this phone stamped clean are rows; no gap row is invented. | the cover cross-fades off in place, 200 ms |
| Leaving → success screen | 1.7 s after the stamp (1.2 s with reduced motion) | |
| Success with a location: the dune clears | Only for a clean stamp the server has and a location from the stamp or the check-in (else the stamp screen below). A static card: 3 × 3 Esri tiles at z16 dimmed like the crew map's NIGHT paint, real contours inside the surveyed dune, drawn (unlabelled) footprints, tyre marks and a covered fire pit. 300–1400 ms a wind ripple crosses once (translateX, `cubic-bezier(.65,0,.35,1)`); each mark fades as it passes (500 ms). At 1100 ms the plot turns crest → ghaf-moon (cross-fade with scale 1.6 → 1, 300 ms) and sends one soft ring (800 ms); the label cross-fades "checked in" → "left as found". Whole stamp-to-green sequence about 3.6 s. | no wind, no ring: marks fade at 300 ms, plot and label cross-fade at 700 ms, 200 ms each |
| Success screen | the same stamp press, the dune ground dips 2 px | fade |
| Pass tilt | pointer or touch drag, ±6°, perspective 1000 px, critically damped follow (k 0.18 per frame ≈ response 0.3 s, bounce 0); flat again on leave. Phone tilt only after a tap (iOS permission); ±20° → ±6°, low-pass α 0.15, calibrated to the first reading. Listeners stop off screen and when the page is hidden. | flat, no listeners |
| Hero dune | 4 layers (imagery 0.25, low 0.5, middle 0.75, high 1.0) and the plot (1.15) shift up to 32 × 20 px against the pointer; on phones they follow scroll (5% of scroll, first 640 px). Critically damped follow, k 0.12. The stamped plot rises 8 px off its footprint, 500 ms ease-out. | layers still |
| Hero entrance (once per visit) | code, then "was left clean" +80 ms, lede +140 ms, pass +200 ms; each opacity + 12 px rise, 420–500 ms ease-out | none |
| Section entrances | scroll-linked (`animation-timeline: view()`): headings from 35% opacity and 16 px, finished by 40% into view; the main visual from 50% and 24 px, finished by 50%. Never hidden at rest. | none |
| Crew route intro | first load only: stops arrive in route order, 70 ms apart (capped at 8), each 300 ms opacity + scale 0.6 → 1; the dashed line fades in over 400 ms | shown at once |
| Mark cleared on the map | the marker turns green (300 ms, scale 1.6 → 1) and sends two contour-shaped rings, 480 ms each, 70 ms apart | colour change only |
| Pledge outline (on stamp) | at 210 ms, as the ink makes contact: the dashed outline goes opacity 1 → 0, scale 1 → 0.97, 200 ms ease-out. The stamp lands in the outline's exact box. | outline gone, stamp shown |
| Pin collected (My passes) | once, the first time a pin is seen collected: its line and tile rise 8 px and fade in, 420 ms ease-out, 300 ms after load | shown at once |
| Local norm line (Done) | 400 ms fade in | shown at once |
| Button press | scale 0.97 on press, 150 ms ease-out, never on disabled | kept (no travel) |

No motion loops. Nothing over about 600 ms except the stamp sequence: the strike, the weave row and the dune that follow it, once per stamp.

## Upgrades (17 Dec 2026)

- **Pledge row (full pass):** a row between the plot header and the dates. The pledge in the pass sans at 18 px (Arabic 20), a 14 px caption (Arabic 16) in `--goat-dim`, and a 144 px slot holding a 120 px dashed outline (`--goat-dim`, 1.5 px, dash 5/5) with 12 px clear on every side. The stamp (120 px) lands in that outline and the row then reads "Left as found." Passes that never checked in get the row only once stamped ("Left clean."). Nothing on the pass overlaps text; the lifecycle test checks it. The hero's compact pass keeps the 148 px stamp over the code.
- **Stamp ink on the pass:** stamps of 160 px or less keep more ink (lighter grain, pressure falling to 88% not 62%), so the ghaf ink reads at about 5:1 on card stock by day and by night. The night pass uses the same `--ghaf` ink as day (the pass is card stock in both themes).
- **"Checked by the crew":** ghaf (`--ghaf`) on card stock, 12 px mono / 16 px Arabic, with a 16 px ringed tick. Status colour only (signal token), never an item colour.
- **Crew check:** "Checked clean" fills with `--sig-clean`, "Not clean" is outlined in `--sig-litter`. No new hues.

## The Done screen ground

The success stamp never sits on imagery. It sits on a drawn dune: real contour lines (Terrarium/SRTM, 5 m
interval, heavier every 25 m; the hill-climb face of Tal Moreeb from its crest down to the grandstands) on `--sand` by day (ghaf ink 7.3:1) or `--sky` by night (ghaf-moon 10.5:1).
Contour strokes are ink at 12% (index 22%), so the stamp stays the strongest mark on the screen.

## Front page: the survey sheet (17 Dec 2026)

The public front page (`src/app/page.tsx`) is a survey sheet of Tal Moreeb on `--sabkha`, the same in day and night themes.

- **Hero:** `public/terrain/tanaka.svg`, the dune drawn from SRTM elevation (Terrarium tiles) as illuminated contours (Tanaka's method, light from the north-west): goat-hair ink in seven strengths (21–87%), heavier and darker where the slope turns from the light. The crest (pixel 710.6, 718.0) sits at 58% / 46% of the band (50% / 54% on a phone), marked by a 12 px crest square with a goat border.
- **Section:** north-south through the crest from `src/lib/profile.ts`: crest fill at 35%, a 2 px goat line; labels stay 12 px (Arabic 16 px) at every width.
- **The sweep:** one square per plot on the register (`AREAS`), from `/api/stats` `marks`. Empty: a 35% goat outline. `--sig-open` with a goat border: checked in, not yet left as found. `--sig-clean-l`: left as found (a crew found it clean, or the camp's own counted stamp). The typed plot gets a 3 px goat outline.
- **Motion:** sheet fades in (700 ms); the Arabic lead, then the English, rise 12 px (500 ms, +120 / +200 ms); the crest square pops (300 ms at 500 ms), its label fades after. The section is wiped on once when 40% in view (a sabkha cover scales off, 600 ms `cubic-bezier(.65,0,.35,1)`). The typed plot's outline lands from scale 2.2 (260 ms ease-out). Reduced motion: everything shown at once, the outline without travel.
