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

Functional text is never below 12 px; Arabic functional text never below 16 px.

## Space: the nuqta

Base unit 4 px. All spacing, radius and type steps are multiples of 4 (radius 4 px on the pass only; everything else square).

## Motion

- Stamp lands: 0.44 s, `cubic-bezier(.2,.9,.25,1.15)`, from 1.8× and −24° to its resting −8°.
- This season's weave row: clip reveal in 16 steps over 0.9 s, after a 0.28 s delay.
- Leaving screen to success screen: 1.8 s after the stamp (1.2 s with reduced motion).
- `prefers-reduced-motion: reduce` cuts every animation and transition to ~0. No `transition: all`.

## The Done screen ground

The success stamp never sits on imagery. It sits on a drawn dune: real contour lines (Terrarium/SRTM, 5 m
interval, heavier every 25 m) on `--sand` by day (ghaf ink 7.3:1) or `--sky` by night (ghaf-moon 10.5:1).
Contour strokes are ink at 12% (index 22%), so the stamp stays the strongest mark on the screen.
