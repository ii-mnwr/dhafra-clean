# Moreeb Clean · تل مرعب نظيف

**Tatweer Hackathon Edition 2 · Track 1: Environment · Al Dhafra**

Leave the dune the way you found it.

**Live:** https://moreeb-clean.vercel.app · try a plot: https://moreeb-clean.vercel.app/p/TM-001 · printable plot signs: https://moreeb-clean.vercel.app/plots

## The problem
Every winter, hundreds of thousands of people camp around Tal Moreeb for the Liwa International Festival (700,000+ visitors in the 2025–26 edition). Litter left at desert campsites is a problem that repeats every season: bags, bottles, charcoal and broken gear left behind when camps are struck, then found later by volunteers and crews searching the dunes. The official festival app covers the schedule, bookings and vendors, but has no waste feature. Evidence with sources: [docs/evidence-camp-litter.md](docs/evidence-camp-litter.md).

## What it does
- **Plot pass (campers, no sign-up).** Each camp plot has a printed crest-yellow sign with a QR code. On arrival, campers scan it and tap "Get my plot pass" (with a head count). The pass is saved on the phone.
- **Leaving: three checks and a stamp.** Scan the sign again, confirm three things (rubbish bagged and taken, fire out and ash covered, nothing buried or left), and press "Stamp it clean". The stamp lands on the pass and this season is woven in as a sadu row. Seasons come only from stamps the phone holds. Campers who never checked in can still check out. Undo works for 30 minutes.
- **"I had to leave something."** Pick what it is from six pictograms and send the GPS spot, or the plot code only if there is no GPS. The plot goes on the crews' morning route.
- **Share card.** From the pass wallet, a 9:16 image in English or Arabic, shared with the Web Share API or saved.
- **Crews.** A night map of the dune (Esri imagery and real contour lines) with plots and pictogram pins, and a morning route: plots checked in but not stamped for more than X hours, plus open pins, nearest first. Mark cleared, reopen and remove. Crews see plot codes only, never names.
- **Plot signs.** Prints bilingual A6 signs for any range of plot codes, in one ink.
- Arabic and English (right to left), day and night.

## How it shows the harm goes down
The "What we measure" section of the public page is live from the database: the share of used plots stamped clean this season (check-in gives the real total), plots checked in and never stamped, and the median time from a litter pin to "cleared". With no data yet it shows an empty state, never sample numbers. Design: `design/PHILOSOPHY.md`, `design/TOKENS.md`, `design/REFERENCE_LOCK.md`.

## Design and identity
The identity is "the survey sheet": the Moreeb trig mark (drawn from the dune's measured slopes), the lockup «تل مرعب نظيف | MOREEB CLEAN», the collar, six material colours and a set of survey map symbols. Rules: [design/IDENTITY.md](design/IDENTITY.md). Board (open in a browser from the repo): [design/identity.html](design/identity.html). Brand files: [public/brand/](public/brand/). Research: [docs/research-identity.md](docs/research-identity.md), additions and microcopy: [docs/ideas.md](docs/ideas.md).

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
