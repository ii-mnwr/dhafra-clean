# Moreeb Clean identity: the survey sheet

> Copied into the repo on 17 Dec 2026 from the design workspace. Files it names "in this folder" (`profile.json`, `research-liwa.md` and the other research notes) stay in that workspace and are not part of the repo.

Research date: 17 Dec 2026. Question: how to build a full visual identity for Moreeb Clean (Tal Moreeb, Liwa) around the "survey sheet" idea, so the mark, lockups, colours, type, symbols, plot sign and share images feel authored and specific to this one dune.

Starting point (already on the front page, kept): Tanaka contours of the real dune on a white sabkha ground; goat-hair black ink `#1B1714`; crest yellow `#E2A65B` for plot signs; ghaf green `#2F4A22` for "left as found"; ember for litter (no token on the page yet); Kufam (Arabic, leading), Archivo condensed (English), IBM Plex Mono (survey data); the label "Crest · 224 m"; a north–south section; "The sweep", 400 plot squares after Burning Man's MOOP map.

Confidence tags: CONFIRMED = read in the source; OBSERVED = seen in an image or our own data; INFERRED = my reasoning.

Earlier research in this folder (not repeated here): `research-terrain-graphics.md` (Tanaka, Imhof, GSI relief), `research-arabic-design.md` (Kufam, bilingual parity, the list of clichés), `research-liwa.md` (Moreeb facts, GLO-30 DEM).

---

## Findings (strongest first)

### 1. The trig symbol is a triangle with a dot, and it means "a fixed, surveyed point you can stand on". CONFIRMED
- **Reference:** Ordnance Survey, "Benchmark or trig pillar: what's in a name?" https://www.ordnancesurvey.co.uk/blog/benchmark-trig-pillar-whats-name and "What is a trig pillar" https://osmaps.com/discover/guides/what-is-a-trig-pillar
- **What they did:** On OS Explorer maps a trig pillar is "a small blue triangle with a dot in the middle". Brigadier Martin Hotine designed the pillar in 1935, and the first went in on 18 April 1936. About 6,500 were built between 1936 and 1962, each about four feet tall. Each one sits on a hilltop so at least two others can be seen from it, with a brass "spider" on top for the theodolite. Trig pillars fix horizontal position; bench marks fix height.
- **Why it works:** It is a public symbol with a single meaning: a known point that others are measured from. Walkers treat touching the trig as reaching the top. A camp that "leaves the plot as found" is itself a fixed reference.
- **Fit for us:** The triangle with a dot is the right base for the mark. The crest of Tal Moreeb is our trig point, and every plot is measured from it.

### 2. Three height conventions, three meanings: trig triangle, bench-mark arrow, spot height. CONFIRMED
- **Reference:** OS map-reading guides https://getoutside.ordnancesurvey.co.uk/guides/guide-to-os-map-symbols and https://osmaps.com/discover/guides/how-to-spot-history-in-your-map/ ; OS benchmarks https://www.ordnancesurvey.co.uk/blog/25-years-since-last-benchmark
- **What they did:** A spot height is "a non-physical point" whose height was fixed by levelling, shown as a dot and a number to the nearest metre. The bench mark is an engraved upward arrow under a horizontal bar, cut into walls and milestones. Hundreds of thousands were cut; about 190 "fundamental" bench marks are still maintained, and OS says the rest are historic. Heights printed next to a trig refer to the ground at the pillar, not always the true summit.
- **Why it works:** The marks are small, can be engraved, and read in one colour at any size. Each one has a single job.
- **Fit for us:** Use the triangle with a dot for the crest and the brand, a dot with a number for plot heights, and the bench-mark arrow (arrow under a bar) as the "checked" stamp on a plot that passed the sweep. Never mix up their meanings.

### 3. Japan's GSI uses the same grammar: triangle with dot for a triangulation point, square with dot for a bench mark. CONFIRMED (description) / OBSERVED (artwork not opened)
- **Reference:** GSI geodetic survey page https://www.gsi.go.jp/ENGLISH/page_e30030.html ; list of Japanese map symbols https://en.wikipedia.org/wiki/List_of_Japanese_map_symbols
- **What they did:** Triangulation point = a dot in an upward triangle. Electronic (GNSS) point = the same with a flag. Bench mark = a dot in a square. GSI: these give "the exact position and elevation of that particular point".
- **Why it works:** Two countries' national surveys arrived at the same shapes, so the meanings carry across languages. That matters for a bilingual Arabic/English audience of locals and visitors.
- **Fit for us:** The square with a dot is a ready-made plot symbol: a plot is a surveyed square, and the dot is the camp. Triangle = crest, square = plot. Our app symbols come straight from survey convention, not invented icons.

### 4. Our own dune gives the mark its shape: the N–S section has a 20° windward flank and a 42° slip face. OBSERVED (our data)
- **Reference:** `profile.json` in this folder (Copernicus GLO-30 DEM, 6 m steps, crest at 22.9806 N, 53.7866 E, 224.3 m). The DEM source is cited in `research-liwa.md`: https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model
- **What they did (measured):** Steepest 30 m stretch: the north (windward) flank rises at about 20.0°, and the south side falls at about 42.2° (the slip face). The W–E section is nearly symmetric (22.8° / 23.9°). Elevation range in the tile: 80–225 m. GLO-30 smooths the terrain, so the real slip face is steeper. Local sources quote about 50°.
- **Why it works:** An asymmetric triangle whose flanks are this dune's measured slopes belongs only to Tal Moreeb. A symmetric triangle could be any hill.
- **Fit for us:** The mark is a trig triangle bent by Moreeb's real section. Its construction can be written down and checked (see proposal §1).

### 5. Plain civic marks scale from one unit and give a hard minimum size: GOV.UK's dot system. CONFIRMED
- **Reference:** GOV.UK logo elements https://brand.design-system.service.gov.uk/logo-system/logo-elements ; Inside GOV.UK on the crown change https://insidegovuk.blog.gov.uk/2024/02/19/updating-gov-uks-crown ; Public Digital, "The radical simplicity of GOV.UK's logo" https://public.digital/pd-insights/blog/2024/07/the-radical-simplicity-of-gov-uks-logo
- **What they did:** Every part of the lockup scales from one dot. Crown-to-wordmark gap = 3 dots. Clear space = one wordmark dot. Wordmark minimum 50 px wide, crown minimum 16 px. Below 16 px a separate "small crown" is drawn for favicons, and an "enlarged crown" is used in the app icon. The only accent is a teal dot. In one-colour print it goes all black or all white.
- **Why it works:** A single unit makes the rules easy to check. A separately drawn small-size version admits that a big mark does not shrink cleanly.
- **Fit for us:** The crest dot becomes our unit "d". Draw separate versions for 16 px and 180 px, not a scaled copy. Allow one accent (crest yellow) and drop it in one-colour print.

### 6. Roundel rules: clear zone measured from the mark itself, one mark per piece, fixed corner. CONFIRMED
- **Reference:** TfL Basic Elements standard https://content.tfl.gov.uk/tfl-basic-elements-standards-issue-08.pdf ; TfL advertising standard https://content.tfl.gov.uk/tfl-advertising-standard.pdf ; "Our roundel" https://tfl.gov.uk/corporate/about-tfl/culture-and-heritage/art-and-design/the-roundel
- **What they did:** The exclusion zone is 0.25 × the bar width on all sides. A roundel with the mode name in the bar must not go below 12 mm wide (2021 issue). The roundel sits "towards the bottom right-hand corner" of each piece, and "only one roundel should ever be displayed on a piece".
- **Why it works:** Fixing a corner and allowing one mark per piece means people find the mark without searching.
- **Fit for us:** On plot signs, passes and share cards the mark lives in one fixed corner (proposal: bottom-left in English, mirrored in Arabic; INFERRED), and appears once per surface.

### 7. NPS Unigrid: a single black band carries the identity, so the content area can vary freely. CONFIRMED
- **Reference:** NPS, "A Brief History of the Unigrid" https://www.nps.gov/subjects/hfc/a-brief-history-of-the-unigrid.htm ; NPCA, "Raising the bar" https://www.npca.org/articles/963-raising-the-bar ; Unigrid archive https://www.nps.gov/parkhistory/online_books/brochures/unigrid/index.htm
- **What they did:** Massimo Vignelli, commissioned in 1977. Titles reverse out in white on a 100-point black band at the top edge. The grid is about 16 × 23 in and yields ten formats. Original type: Helvetica and Times Roman; now Frutiger and NPS Rawlinson. The arrowhead was added to the band only in 1999. 1985 Presidential Design Award.
- **Why it works:** The band identifies the piece "in a heartbeat" even when the photo or map below it changes completely. The logo became almost secondary.
- **Fit for us:** Use a goat-black **collar band** (the survey-sheet collar) on every printed and shared surface: name, sheet number, coordinates. The content below changes (plot number, map, stat). This band is a stronger identifier than the mark.

### 8. The map collar: the quadrangle name, series, datum and scale live in the margin, in fixed places. CONFIRMED (that the standard fixes them) / INFERRED (exact layout)
- **Reference:** USGS US Topo Product Standard, TM 11-B2 https://pubs.usgs.gov/tm/tm11b2 (style-sheet templates fix "placement of map elements, marginalia, and font sizes"); collar example image https://www.usgs.gov/media/images/example-information-bottom-a-topographic-map-collar ; symbol booklet https://pubs.usgs.gov/gip/TopographicMapSymbols
- **What they did:** Every quad carries the same collar: the quadrangle name (top right and bottom right), the producing agency (top left), datum and projection notes (bottom left), scale bar and contour interval (bottom centre), and the adjoining-sheet diagram. I did not open the appendix that gives the font sizes.
- **Why it works:** A map reader knows where to look on any sheet. The collar is a quiet authority signal: this was measured, not drawn for decoration.
- **Fit for us:** Our collar text is real: `TAL MOREEB · 22.9806 N 53.7866 E · GLO-30 · CONTOUR INTERVAL 10 m · SHEET 1 OF 1 · SEASON 2026–27`. Set in Plex Mono at the edge of every surface. It gives the "survey sheet" feel at no extra cost.

### 9. Swiss national map redesign: a legibility-first system, one sans, and minimum sizes raised. CONFIRMED
- **Reference:** swisstopo, "Modernisation of the national maps 2001–2021" https://www.swisstopo.admin.ch/en/modernisation-of-the-national-maps-2001-2021 ; swisstopo cartography brochure https://www.swisstopo.admin.ch/dam/en/sd-web/U-tViexLTbXT/Imagebroschuere-Kartografie-2015-EN.pdf
- **What they did:** They adopted Frutiger, dropped shaded double lines, and applied minimum dimensions and spacing "consistently, with slightly larger minimums for better legibility". The relief shading was kept so that "the unmistakeable character of the Swiss national map has been preserved".
- **Why it works:** They modernised the type and minimums while keeping the one thing people recognise, the relief.
- **Fit for us:** Keep the Tanaka dune as the recognisable element and make everything around it plainer and larger. I could not find a published swisstopo corporate logo spec (their page says logos are supplied on request): https://www.swisstopo.admin.ch/en/swisstopo-logos

### 10. A mark built on a rule system, not a picture: MIT Media Lab's 7×7 grid. CONFIRMED
- **Reference:** Pentagram https://pentagram.com/news/mit-media-lab ; Dezeen https://www.dezeen.com/2014/10/29/pentagram-mit-media-lab-rebrand-visual-identity/ ; MIT, "Every 7x7 binary grid" https://www.media.mit.edu/projects/every-7x7-binary-grid/overview/
- **What they did:** Michael Bierut and Aron Fay (2014) built an "ML" monogram on the 7×7 grid from Richard The's anniversary logo (2010/11). The same grid produces separate glyphs for each research group.
- **Why it works:** One construction rule yields a family, and the family reads as related without repeating the logo.
- **Fit for us:** "The sweep" grid (20 × 20 = 400 plots) is our rule system. The plot square, the sweep register, the pass's plot locator and the share card's mini-map all come from it. Use the grid, not the logo, as the repeating element.

### 11. Data-driven feedback, not shaming: Burning Man's MOOP map. CONFIRMED
- **Reference:** "Leaving No Trace: MOOP Map 2025" https://journal.burningman.org/2026/03/black-rock-city/leaving-no-trace/moop-map-2025/ ; MOOP map archive https://history.burningman.org/brc-history/moop-maps/
- **What they did:** The map is a grid of city blocks addressed by street letter and clock position. Clear = "normal forward progress", yellow = "moderate MOOP … stop-and-go", red = "difficult-progress cleanup … stopped us in our tracks". Extra dots mark pre-inspection results. It is framed explicitly as "feedback for the BRC community". The DIY test passes at less than 3.8 sq in of MOOP.
- **Why it works:** Public, place-addressed results with a clear threshold and kind framing. People improve because they can find their own square.
- **Fit for us:** Our sweep reverses the colours. The default is unswept (outlined), and green means left as found. Ember is kept for the litter symbol and never fills a whole plot on a public card. Give plots addresses like a city grid ("Row K · 07").

### 12. NYC Parks: a plain civic leaf, two typefaces, one system on 1,700 sites. CONFIRMED
- **Reference:** Pentagram NYC Parks https://www.pentagram.com/work/nyc-parks-1 ; "A signage system takes root in NYC Parks" https://www.pentagram.com/news/a-signage-system-takes-root-in-nyc-parks ; CityLab https://www.citylab.com/design/2019/06/nyc-parks-signage-design-pentagram-leaf-logo-paula-scher/591271/
- **What they did:** In 2011 Pentagram smoothed the leaf's edges and thinned the circle. Paula Scher limited signs to two typefaces (Akkurat, Chronicle). By 2019 the system covered almost all of the city's more than 1,700 parks. Partner logos pair with the leaf in horizontal and vertical lockups.
- **Why it works:** A modest mark plus very strict type rules made it legible everywhere and kept it cheap to produce.
- **Fit for us:** Three typefaces, each with a fixed job, and no fourth. Plan partner lockups (Liwa festival, Al Dhafra municipality) from the start: a hairline divider and our mark always on the reading-start side.

### 13. Outdoor legibility: about 25 mm of cap height per 3 m (10 ft) of viewing distance, dark on light, sans. CONFIRMED (rule of thumb; vendor and NIST sources)
- **Reference:** NBS/NIST Technical Note 1180 on sign legibility https://nvlpubs.nist.gov/nistpubs/Legacy/TN/nbstechnicalnote1180.pdf ; sign-visibility bibliography https://journals.shareok.org/ijsw/article/view/9 ; Signs.com letter-height guide https://www.signs.com/blog/?p=16381
- **What they did:** The common rule is 1 in (25 mm) of letter height per 10 ft of viewing distance. The road-sign figure (MUTCD) is laxer, 30 ft per inch, so treat 1 per 10 as the safe bound. Contrast matters as much as size: dark on light or the reverse. I found no source with a sunlight-specific number.
- **Why it works:** At midday in Liwa, glare washes out mid-tones. Only high ink contrast survives (INFERRED from the general sources).
- **Fit for us:** The plot number must read from a 4×4 vehicle about 15 m away, so it needs about 125 mm cap height; 150 mm to be safe. Crest yellow is a sign ground only with goat ink on it (about 9:1; INFERRED from the hex values). Never yellow text on white (about 2:1).

### 14. Favicon, app icon and share-image sizes. CONFIRMED (secondary guides)
- **Reference:** Evil Martians, "How to favicon in six files" https://evilmartians.com/chronicles/how-to-favicon-in-six-files-that-fit-most-needs ; favicon.io size guide https://favicon.io/favicon-sizes/
- **What they did:** 16, 32 and 48 px in the ICO plus an SVG favicon. Apple touch icon 180 × 180 with no transparency (iOS fills transparency with black and rounds corners itself). For maskable icons, keep the art inside a centre circle of radius 40% (409 px on 512). Open Graph image 1200 × 630. Do not draw strokes thinner than 2 px at 16 px.
- **Fit for us:** At 16 px the mark is only a solid triangle and a knocked-out dot. Contours appear only from 180 px up.

### What I could not reach
- The USGS TM 11-B2 Appendix 2 font sizes, GSI's official symbol artwork, and swisstopo's corporate logo spec (supplied only on request).
- A published case study of a brand mark generated from a real DEM. The uxdesign.cc "short history of logos made of data" returned 403. So the "mark from our own elevation" approach rests on findings 1–4 and 10, plus our own measurement, rather than on one precedent.
- Liwa festival's official brand spec (also missing in `research-liwa.md`).

---

## The identity proposal

The one idea in a sentence: **Moreeb Clean is a survey of one dune, published as a survey sheet.** Every surface has a collar band, a fixed point (the crest), a grid of plots, and a legend. Nothing is decorative; each mark means one thing, as on a real map.

### 1. The mark: "the Moreeb trig"

- **Drawn from:** the survey triangle with a dot (findings 1–3), with its flanks set to Tal Moreeb's measured N–S section (finding 4).
  - Left flank (north, windward): measured 20.0°. Right flank (south, slip face): measured 42.2°.
  - Both are drawn at **×2 vertical exaggeration**, the usual convention for section profiles: left about 36°, right about 61°. Unexaggerated, the triangle is too flat to read at small sizes. The ×2 is stated in the brand notes, so the mark stays honest (INFERRED choice; the measurements are OBSERVED).
  - The **dot** is the crest at 224 m. It sits on the triangle's vertical through the apex, at one-third of the height from the base (the centroid band), as on the OS symbol (INFERRED).
- **Construction rules:**
  - The unit **d** = the dot's diameter.
  - Triangle base = 9d. Apex offset toward the slip-face side, set by the two angles.
  - Optical stroke: none. The mark is a solid goat-black triangle with the dot knocked out to the ground (one colour), or the dot in crest yellow (the one allowed accent).
  - Large-size version (180 px and up, print over 25 mm): two or three Tanaka contour lines run inside the triangle, taken from the real DEM at 40 m intervals (120, 160, 200 m) and clipped to the triangle. They show as hairline ground-colour cuts, darkest on the slip-face side. Below 180 px they are removed.
  - Clear space: 2d on all sides (TfL/GOV.UK logic, findings 5–6).
- **Minimum size:**
  - Solid mark: 12 px on screen, 4 mm in print.
  - Contoured mark: 180 px on screen, 25 mm in print.
  - Below 12 px, use a drawn 16 px favicon (base 14 px, dot 3 px knocked out, pixel-snapped) rather than scaling.
- **Why it is ours:** The triangle with a dot is the world's sign for "a surveyed fixed point". Only this dune's slopes give it this lean. It also answers the brand promise: a camp that leaves its plot as found becomes a fixed point too.

### 2. Lockups (Arabic leads)

- **Wordmark text:** Arabic «مريب نظيف» or the project's chosen Arabic name (confirm the wording with a native writer; INFERRED). English: MOREEB CLEAN.
- **Horizontal (main):** reading right to left: mark · Arabic wordmark in Kufam SemiBold · a hairline vertical rule · MOREEB CLEAN in Archivo Condensed SemiBold, tracked +2%.
  - Match the Arabic tooth height to the Latin cap height, and both cap heights to 1.5 × the mark height (research-arabic-design finding 4).
  - Gap from mark to Arabic = 2d. Hairline rule = d/4 wide, with 1.5d either side.
- **Stacked:** mark centred on top. Arabic below at full width. English below that, set to the same width as the Arabic by tracking, not by scaling.
  - A Plex Mono line under everything: `22.9806 N · 53.7866 E · 224 m`. Optional, and only above 40 mm or 240 px wide.
- **Collar lockup (used most):** the mark plus both names reversed out in sabkha white on the goat-black collar band. Coordinates are set flush to the far end of the band. This is the Unigrid move (finding 7).
- **Favicon and app icon:**
  - 16/32 px: solid mark only, knocked-out dot, no text, no contours.
  - 180 px Apple touch icon and 512 px maskable: sabkha ground, contoured mark inside the 40% safe circle, crest-yellow dot.
  - No letters in the icon. At that size Kufam and Archivo cannot both survive, and dropping one breaks bilingual parity (INFERRED).

### 3. Colour roles (with when not to use)

| Token | Hex | Role | Never |
|---|---|---|---|
| Sabkha | `#F1EEE7` | ground of everything; the "paper" | never tinted warm toward cream; never a gradient |
| Goat ink | `#1B1714` | mark, text, contours, collar band | never pure `#000`; never at under 70% opacity for text |
| Goat dim | `#4D4337` | secondary text, grid outlines, unswept plots | never for the mark |
| Crest yellow | `#E2A65B` | the crest dot, the plot-sign ground, the "you are here" plot | never as text on sabkha (about 2:1); never more than one yellow element per screen except the plot sign itself |
| Ghaf green | `#2F4A22` | "left as found", only: swept plots, the pass stamp | never decorative; never for buttons or links that do not mean "left as found" |
| Ember | about `#A8432A` (proposed; check AA on sabkha) | the litter symbol and litter counts only | never fills a whole plot on a public surface (feedback, not shaming; finding 11); never a background |

The one-colour rule: every asset must work in goat ink alone on white or kraft. Yellow and green are additions, never needed to read a piece.

### 4. Type roles

- **Kufam (Wael Morcos / Artur Schmal):** Arabic display, the wordmark and all Arabic headings; leads on every bilingual surface. Its Latin is not used (Archivo does that job).
- **Archivo Condensed (SemiBold/Bold, width 75–85):** English display, the wordmark, plot numbers on signs. Condensed so the large numerals fit a narrow stake.
- **IBM Plex Mono (Regular/Medium) and IBM Plex Sans Arabic for Arabic data:** survey data only: coordinates, heights, dates, sheet numbers, plot addresses, collar text. If a value was measured, it is in mono.
- Body copy: Archivo (normal width) for English. Arabic body copy uses IBM Plex Sans Arabic. Kufam is too display-heavy for paragraphs (INFERRED; check against a real paragraph).
- No fourth family. No italics. Numerals in Arabic text: use Arabic-Indic digits in Arabic-only lines and Western digits in data lines. Decide once and write it down (INFERRED; confirm with the client's convention).

### 5. App symbol set (one stroke family, 24 px grid, 1.75 px stroke, square ends)

| Symbol | Drawn as | Survey source | Means |
|---|---|---|---|
| Crest / summit | the Moreeb trig (solid triangle, knocked-out dot) | OS/GSI trig (findings 1, 3) | the fixed point; "you are near the crest"; the brand |
| Plot | square outline with a centre dot | GSI bench-mark square-with-dot (finding 3) | one camp plot; filled outline = yours |
| Left as found | the plot square filled ghaf green, with the bench-mark arrow (upward chevron under a bar) knocked out | OS bench mark (finding 2) | "checked and level", the plot passed the sweep |
| Litter | a small ember diamond (a spot-height dot turned 45°) with a number beside it in mono | spot height: a dot and a value (finding 2) | litter seen here; the number is the count |
| Crew route | a dashed line, dash 4 / gap 3, with a small open circle at each stop | map footpath and survey traverse conventions (INFERRED) | the clean-up crew's planned sweep path |
| Spot height | a dot plus a mono number | OS spot height | the elevation of any point, for example "Crest · 224 m" |

Rules: one meaning per shape. Colour only reinforces; the shape alone must carry the meaning (for colour-blind users and one-colour print).

### 6. The plot sign (one-colour print, stake-mounted)

- **Format:** A4 portrait, or 210 × 300 mm corflute on a stake. Printed in **one ink, goat black, on crest-yellow stock**, or on white stock with a solid yellow panel if the printer allows two colours. One ink keeps it cheap and readable at noon.
- **Layout, top to bottom:**
  1. **Collar band** (black, 28 mm). Arabic name and mark on the right; English name and the coordinates on the left. Plex Mono 9 pt: `TAL MOREEB · SHEET 1 · 2026–27`.
  2. **Plot address** in huge type: `K·07`. Archivo Condensed Bold, **150 mm cap height**, legible from about 15–18 m (finding 13). Arabic «قطعة ك٠٧» below it at matching optical size, about 45 mm.
  3. **Locator:** a 20 × 20 mini grid, 60 mm square, hairline. This plot is a solid black square and the crest is the trig symbol, so a camper can see where they are relative to the dune.
  4. **The promise**, one line in each language: "Leave it as you found it" / «اتركها كما وجدتها». Kufam/Archivo, 14 mm cap.
  5. **Foot:** a QR code to the plot page (30 mm, with a quiet zone of four modules), then in Plex Mono the plot's real coordinates and height ("22.9781 N 53.7840 E · 118 m").
- **Rules:** minimum line weight 0.5 pt and minimum type 8 pt (mono) for screen-printing tolerance. No halftones, so the Tanaka relief never goes on the sign. Mark size 12 mm. The mark sits in the collar only, once.

### 7. Share card and social image

- **Share card (the camp's result), 1080 × 1350 for stories and feeds, plus a 1200 × 630 crop for links:**
  - Collar band at the top (Unigrid).
  - Below it, the real Tanaka dune at small scale with the 400-plot sweep laid over it. All swept plots are ghaf green, the camp's own plot has a crest-yellow outline, and unswept plots are goat-dim outlines.
  - One big statement in both languages: "Plot K·07 left as found" / «القطعة ك٠٧ تُركت كما وُجدت».
  - A Plex Mono data line: `SWEPT 12 JAN 2027 · 07:42 · 1 of 318 plots left as found`.
  - The mark sits once, in a fixed corner (proposal: bottom right in the Arabic-first layout).
- **Social image (site OG), 1200 × 630:**
  - Left two-thirds: the Tanaka dune cropped tight on the crest, with the label "Crest · 224 m" and the trig symbol on the summit.
  - Right third: the stacked lockup.
  - A collar strip along the bottom with the coordinates.
  - Must still read when shrunk to 600 × 315 (an X/WhatsApp preview). Test the stacked lockup at 240 px wide.
- **Never on share images:** a photo of litter, ember fills, rankings that name a camp negatively. Share the positive state only (finding 11).

### 8. Do / don't

1. **Do** draw every mark from survey convention (trig triangle, plot square, bench arrow, spot height). **Don't** draw a dune swoosh, a sun, a camel, a palm, a falcon or a dhow (research-arabic-design finding 9).
2. **Do** keep the mark's flank angles at the measured 20° / 42° × 2. **Don't** make it symmetric, round its corners or add a gradient or shadow.
3. **Do** carry the collar band with real coordinates on every printed or shared surface. **Don't** invent data for decoration: every number shown must be measured or counted.
4. **Do** let Arabic lead (reading-start side, equal optical size). **Don't** set Arabic smaller than English or put it in a different colour.
5. **Do** use crest yellow as a ground with goat ink on it. **Don't** use yellow text on white or more than one yellow element per screen.
6. **Do** reserve ghaf green for "left as found". **Don't** use green for buttons, links or decoration; once green means anything else, the sweep stops meaning something.
7. **Do** use the drawn 16 px and 180 px versions at those sizes. **Don't** scale the contoured mark below 180 px or put letters in the app icon.
8. **Do** frame results as feedback and celebrate swept plots. **Don't** publish ember-filled plots, litter photos or "worst camp" lists.

### Open items for the lead
- Confirm the exact Arabic wordmark text and the digit convention with a native Arabic writer.
- Set and test the ember hex for AA contrast on sabkha; `#A8432A` is a proposal.
- Ask the printer whether the plot sign will be screen-printed (one ink) or digitally printed. The layout works for both, but stock colour decides yellow-stock versus yellow-panel.
