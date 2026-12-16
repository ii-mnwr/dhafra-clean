# Moreeb Clean · مريب نظيف

**Tatweer Hackathon Edition 2 · Track 1: Environment · Al Dhafra**

Leave the dune the way you found it.

**Live:** https://moreeb-clean.vercel.app · try a plot: https://moreeb-clean.vercel.app/p/TM-001 · printable plot signs: https://moreeb-clean.vercel.app/plots

## The problem
Every winter, hundreds of thousands of people camp around Tal Moreeb for the Liwa International Festival (700,000+ visitors in the 2025–26 edition). Litter left at desert campsites is a problem that repeats every season: bags, bottles, charcoal and broken gear left behind when camps are struck, then found later by volunteers and crews searching the dunes. The official festival app covers the schedule, bookings and vendors, but has no waste feature. Evidence with sources: [docs/evidence-camp-litter.md](docs/evidence-camp-litter.md).

## What it does
- **Camp check-out (campers, 30 seconds).** Each camp plot gets a printed sign with a QR code. When campers leave, they scan it and confirm three things: rubbish bagged and taken, fire out and ash covered, nothing buried or left. A woven band fills as they go, in the pattern of Al Sadu weaving. The plot then shows as clean on the crew map.
- **Pin litter (anyone, 2 taps).** If something had to be left, or someone finds litter, they pick what it is and send their GPS location.
- **Crew map (Tadweer or festival crews).** Live satellite map of the dunes with open litter pins, clean plots, directions to each pin, and "mark cleared". Needs a crew code.
- **Plot signs.** Prints bilingual A6 QR signs for any range of plot codes.
- Arabic and English, a night mode for use around the fire, no sign-up, works on any phone.

## How it shows the harm goes down
Every number on the home page is live from the database: plots checked out, plots left clean, litter pins open, pins cleared by crews. Over a festival, the share of plots left clean and the time from pin to cleared are the measures.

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
