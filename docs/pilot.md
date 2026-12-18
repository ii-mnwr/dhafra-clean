# Moreeb Clean: pilot plan

**One zone, one festival, measured from day one.**

## The pilot
- **Where:** one Tal Moreeb camping zone of about 50 pitches during the Liwa International Festival, which runs until 2 January 2027.
- **Who runs it:** the festival's waste operator (at the last edition this was Tadweer, the festival's strategic partner, whose team walked the camps to promote waste disposal), with the festival organiser putting the plot QR on each pitch sign or booking confirmation. Moreeb Clean asks for no new staff. It gives the crews already there a list of where to go.
- **Who it is for:** the families camping on those pitches, and the crew that cleans the zone each morning.

## What it needs
| Item | Detail | Who |
|---|---|---|
| Plot signs | 50 A6 signs printed in one ink from the app's sign sheet, laminated, on a stake or the existing pitch post | Any Liwa print shop |
| Crew access | One crew code for the zone supervisor's phone | Operator |
| Hosting | Vercel and Upstash free tiers, already live | Done |
| Data | Open GeoJSON feed at /api/geo for the operator's or authority's map | Done |

No app install, no accounts, no personal data. A crew phone and printed signs are the only physical needs.

## What we measure (all live in the public ledger at `/api/stats`; the front page shows the plots left as found)
| Measure | How | Pilot target |
|---|---|---|
| Camps that stamp out | Share of checked-in camps that stamp their pass | 60% or more |
| Honesty of stamps | Crew re-checks of stamped plots that were clean as stamped | 80% or more |
| Plots needing a crew | Checked-in plots never stamped, cleared by a crew | Falls week on week |
| Time from litter report to cleared | Median minutes | Under one morning shift |
| Bags carried away | Per day and per season | Recorded every clear |

There is no baseline today: nobody records which plots are left clean. These two steps are the plan for getting one and for keeping the stamps honest. Nothing below has been measured yet.

## Baseline: the harm before the signs go up
- **When:** one morning walk of the pilot zone, before any plot sign is placed, after a normal festival night.
- **How:** a crew walks every pilot plot with the crew phone. Each plot with litter is logged in the app as a report on that plot code (the same "Report litter" screen, with a pictogram for the kind), then cleared from the crew route with the number of bags carried away. A plot with nothing on it gets no report. At a walking pace this stays under the app's limit of 8 new reports per phone in 10 minutes.
- **What it gives:** the share of plots with litter, and bags per plot, for that zone before the pilot. It is kept apart from the pilot by its date (the morning before the signs). The pilot's own numbers, from the same app and the same crew, are compared with it week by week.
- If the operator already counts bags per zone, that count is written down next to ours, not replaced by it.

## Crew spot checks: keeping the stamps honest
- **Share:** the crew re-checks **1 in 5 stamped plots** (every fifth stamp in the crew's list of stamps), and at least 10 a week, using the app's crew check on that stamp: clean as stamped or not, and bags carried away.
- **Why it matters:** a crew's check counts over the camper's stamp in the ledger, and "Honesty of stamps" above is measured only from these checks. Stamps made within 10 minutes of check-in never count as clean.
- If fewer than 80% of checked stamps are clean as stamped, the share goes up to 1 in 2 for the next week.

## What success looks like after the festival
- A clean rate for the zone that a crew's own checks confirm.
- A map of where litter happens, by night and by kind, for planning skips and crews next season.
- A decision on rolling out to every Tal Moreeb zone, and to other camping areas (the same signs work on beaches and wadis).

## What it does not do
It never reports anyone. No names, faces or tracking: plots and litter only. Fines stay with the authorities.

## Ask
A short letter of interest or a WhatsApp reply from the operator or organiser saying they would run the zone pilot.
