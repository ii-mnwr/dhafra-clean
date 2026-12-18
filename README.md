# Moreeb Clean · تل مرعب نظيف

**Tatweer Hackathon Edition 2 · Track 1: Environment · Al Dhafra**

Leave the dune the way you found it.

**Live:** https://moreeb-clean.vercel.app · try a plot: https://moreeb-clean.vercel.app/p/TM-001 · printable plot signs: https://moreeb-clean.vercel.app/plots

## Try it in two minutes
Use the judges' demo plots, **TM-900 to TM-949**. They work exactly like real plots, but nothing done on them counts in any public figure (the front page, the sweep, `/api/stats`, `/api/geo`), and the pass says "Judges' demo plot · not counted". Please use them rather than a real plot code.
1. Open https://moreeb-clean.vercel.app/p/TM-901 on a phone (this is what scanning a plot sign opens). Tap **Get my plot pass**.
2. Open the same link again, as if leaving: tick the three checks and press **Stamp it clean**. The pass is stamped and the trig mark sets. (Demo plots skip the 10-minute minimum stay so you can do this at once; on a real plot a stamp that soon after check-in shows "Stamped too soon" and is not counted.) Then check in on a second demo plot, for example TM-902, and leave it unstamped for the crew.
3. Crew side: open https://moreeb-clean.vercel.app/crew and sign in with the **judges' crew code given in the submission form**. It shows and changes the demo plots only. On the route, clear TM-902 with a bag count; under Plots, check the stamped visit (clean or not, bags). Real plots stay closed to this code.
4. Printable signs, front and back: https://moreeb-clean.vercel.app/plots

## The problem
Every winter, hundreds of thousands of people camp around Tal Moreeb for the Liwa International Festival (700,000+ visitors in the 2025–26 edition). Litter left at desert campsites is a problem that repeats every season: bags, bottles, charcoal and broken gear left behind when camps are struck, then found later by volunteers and crews searching the dunes. The official festival app covers the schedule, bookings and vendors, but has no waste feature. Evidence with sources: [docs/evidence-camp-litter.md](docs/evidence-camp-litter.md).

## What it does
- **Plot pass (campers, no sign-up).** Each camp plot has a printed crest-yellow sign with a QR code. On arrival, campers scan it and tap "Get my plot pass" (with a head count) under a one-line pledge: "I'll leave it as I found it." The pass is saved on the phone.
- **Leaving: three checks and a stamp.** Scan the sign again, confirm three things (rubbish bagged and taken, fire out and ash covered, nothing buried or left), and press "Stamp it clean". The stamp lands on the pass and this season is woven in as a sadu row. Seasons come only from stamps the phone holds. Campers who never checked in can still check out. Undo works for 30 minutes.
- **"I had to leave something."** Pick what it is from six pictograms and send the GPS spot, or the plot code only if there is no GPS. The plot goes on the crews' morning route.
- **Share card.** From the pass wallet, a 9:16 image in English or Arabic, shared with the Web Share API or saved.
- **Crews.** A night map of the real dune (Esri imagery and contour lines) with plots and pictogram pins, and a morning route: plots checked in but not stamped for more than X hours, plus open pins, nearest first. Crews check a plot (clean or not, bags collected) and clear pins; cleared litter stays on the list, struck through, and the camper's pin turns into "Collected by the crew · shukran". A crew's check counts over a camper's own stamp. Crews see plot codes only, never names.
- **Open map feed.** `/api/geo` is standard GeoJSON that ArcGIS, QGIS or a municipal dashboard can load by URL. It publishes only plots used by 3+ camps and litter pooled into ~110 m cells, so no single camp can be traced.
- **Plot signs.** Prints bilingual A6 signs for any range of plot codes, in one ink.
- Arabic and English (right to left), day and night.

## How it shows the harm goes down
Every figure is read live from the database, and nothing is seeded:
- **The front page** shows the count of plots left as found this season and "The sweep", the register of every plot, whose square turns green when a camp leaves it as found.
- **`/api/stats`** (public JSON) holds the full ledger: camps checked in and stamped, stamps confirmed by crew checks, plots that needed a crew, the median time from a litter pin to cleared, and bags carried away.
- **The Done screen** tells a camper when their area's week was mostly clean, in words, never as a ranking.

With no data yet the pages show empty states, never sample numbers. Targets and the baseline: [docs/pilot.md](docs/pilot.md). Design: `design/PHILOSOPHY.md`, `design/TOKENS.md`, `design/REFERENCE_LOCK.md`.

## Design and identity
The identity is "the survey sheet": the Moreeb trig mark (drawn from the dune's measured slopes), the lockup «تل مرعب نظيف | MOREEB CLEAN», the collar, six material colours and a set of survey map symbols. Rules: [design/IDENTITY.md](design/IDENTITY.md). Board (open in a browser from the repo): [design/identity.html](design/identity.html). Brand files: [public/brand/](public/brand/). Research: [docs/research-identity.md](docs/research-identity.md), additions and microcopy: [docs/ideas.md](docs/ideas.md), terrain data: [docs/terrain.md](docs/terrain.md). Arabic copy awaiting a fluent reader: [docs/arabic-review.md](docs/arabic-review.md).

## Pilot plan
One Tal Moreeb zone of about 50 pitches during this festival, run by the crews already there, with targets for the clean rate and crew-confirmed stamps: [docs/pilot.md](docs/pilot.md).

## How real people tested it
See [docs/testing.md](docs/testing.md).

## Stack
Next.js 16 on Vercel, Upstash Redis (free tier), MapLibre with Esri World Imagery, QR codes generated in the browser. No paid AI, no tracking.

## Run it
```
npm install
npm run dev
```
Without database variables it keeps data in memory. Set `KV_REST_API_URL`, `KV_REST_API_TOKEN` and `CREW_CODE` for a real deployment.

The first one-page version from Milestone 3 is kept in [legacy/](legacy/).
