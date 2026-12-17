# Why it looks like this · Moreeb Clean

Internal design notes ("just for us"): this was the colophon at the foot of the public page and moved here on 16 Dec 2026 at the user's request.
Each detail of the app comes from a place, a material or a maker. Sources are in our research notes; quotes are used only where the primary text was read.
The source lines in italics are copied exactly from the approved v4 concept. Do not add quotes.

| Detail | Why | Source |
|---|---|---|
| The stamp's grain and uneven pressure | Leaving is marked by hand, like a rubber stamp at a desert checkpoint, not submitted like a form. | *Hassan Fathy, Architecture for the Poor; the camp ethic: leave it as you found it.* |
| The success screen is the clean dune | No confetti, no trophy: the plot, the stamp, done. | *Luis Barragán, Pritzker speech, 1980: "to humanize, without destroying, its magic."* |
| Colours sampled from Tal Moreeb | Crest, ghaf, ember, night, wool: one material each, checked in sun and firelight rather than on a monitor. | *Barragán: "an indiscriminate palette"; Josef Albers: "color deceives continually."* |
| Contour lines are the real dune | Drawn from open elevation data (Terrarium/SRTM) around Tal Moreeb itself, crest at 22.9806 N, 53.7866 E, one line every 10 m, heavier every 50 m. The map shows the land the crews will walk. | *Peter Zumthor, Atmospheres: material compatibility.* |
| Woven rows count seasons | One sadu row on the pass per clean festival, from the stamps kept on that phone. No pattern is there for decoration. | *Al Sadu, UNESCO; Massimo Vignelli: "Discipline is a set of self imposed rules."* |
| Arabic one step larger, same baseline | The stamp screen was designed in Arabic first, at 20 px with a 1.7 line height, never letter-spaced. | *Huda Smitshuijzen AbiFarès, Fedra Arabic: "the baseline, ascender and descender… were kept identical."* |
| Crew pictograms without words | Six signs for what is found on the sand, drawn on one 24 px grid. | *Otl Aicher, Munich 1972 pictograms.* |

## Why the tokens are what they are

Full table with values and measured contrast: `design/TOKENS.md`. The reasoning, in short:

- **Colour is a material (Principle 1).** Each token is sampled from something at Tal Moreeb rather than chosen from a brand palette: the crest of the dune for the sign and camper screens, the ghaf leaf for stamp ink, ember for litter, the night sky for the crew, card stock for the pass, goat hair for ink. A screen should be made of the same things as the life it serves.
- **Status never borrows an item colour.** Open, clean and litter are signal tokens with fixed meaning (crest, ghaf, ember). They alias materials but are named apart, so a future item colour can never be confused with a status.
- **Two inks for one leaf.** Ghaf in shade (#2F4A22) is the stamp by day; ghaf by moonlight (#A9C98A) is the same ink at night. The night map uses the moonlit one because the shade one disappears on sky.
- **Sadu wools only where they count.** Madder, undyed wool and camel hair appear only inside woven rows, and each row is a real clean season held on the phone. Pattern is structure, not costume (Principle 4).
- **Card stock in both themes.** The pass is a printed object; it does not change colour at night, just as a paper ticket would not.
- **The stamp never sits on imagery.** The v4 concept put the green stamp on a satellite tile whose green farm grid nearly matched it. The success screen now draws the dune from real contour lines on moonlit sand (ghaf 7.3:1) or the night sky (ghaf-moon 10.5:1).
- **Tints, not new hues.** Depth (dune layers, the paper catching light, the stamp's shadow before it lands) uses tints and shades of the same materials, listed in TOKENS.md.
- **Buttons in goat hair by day.** The v4 sun test washed out crest-yellow labels, so day buttons are card-white on goat-hair black; at night they turn crest with goat labels.
