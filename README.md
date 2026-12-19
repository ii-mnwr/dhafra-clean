# Moreeb Clean · تل مرعب نظيف

**Tatweer Hackathon Edition 2 · Track 1: Environment · Al Dhafra**

Leave the dune the way you found it.

**Live:** https://moreeb-clean.vercel.app · try a plot: https://moreeb-clean.vercel.app/p/TM-001 · printable plot signs: https://moreeb-clean.vercel.app/plots

## Try it in two minutes
Use the test plots, **TM-900 to TM-949** (the pass says "Test plot · never counted"). They work exactly like real plots, but nothing done on them counts in any public figure (the front page, the sweep, `/api/stats`, `/api/geo`). They also skip the 10-minute minimum stay, and they are the only plots where the pilot reward shows.
1. Open https://moreeb-clean.vercel.app/p/TM-901 on a phone (this is what scanning a plot sign opens). It says "Marhaba. You're at TM-901." Tap **Get my plot pass**: that one tap is the check-in.
2. Answer, or skip, three questions, one per screen: what people call your camp (and whether to show the name on tonight's wall), how many of you, and an optional mobile number so next season remembers you.
3. On "Your pass is ready": **Send my pass to my WhatsApp** (opens on any phone), or **When are you leaving?** to save a calendar reminder.
4. Tap **I'm leaving now**: three questions, each a big yes. The third yes stamps the pass. The Done screen shows a pilot reward code (test plots only). Then open **Share card**: your camp's own card, story or square.
5. **Send my card with an invite**, open that link on another phone, and stamp a second test plot there: the first camp's card now says it brought one camp.
6. Crew side: open https://moreeb-clean.vercel.app/crew and sign in with the **judges' crew code given in the submission form**. It shows and changes the test plots only, including the **Draw** list.

## The problem
Every winter, hundreds of thousands of people camp around Tal Moreeb for the Liwa International Festival (700,000+ visitors in the 2025–26 edition). Litter left at desert campsites is a problem that repeats every season: bags, bottles, charcoal and broken gear left behind when camps are struck, then found later by volunteers and crews searching the dunes. The official festival app covers the schedule, bookings and vendors, but has no waste feature. Evidence with sources: [docs/evidence-camp-litter.md](docs/evidence-camp-litter.md).

## What it does
- **Arrival is a short conversation, not a form.** Each camp plot has a printed crest-yellow sign with a QR code. The page says "Marhaba. You're at TM-014." One tap is the check-in. Then, one question per screen and each skippable: what people call the camp, how many of them, and an optional mobile number. A camp that comes back is greeted by name and checks in with one tap.
- **Your camp, without an account.** A camp is a name and a head count. Without a number it lives on the phone. With a UAE mobile number the server keeps only HMAC-SHA256 of the number with a secret salt (`CAMP_SALT`), never the number itself: the same number on any phone, this season or next, opens the same camp, so its seasons, clean nights and invites carry over. No SMS, no OTP, no password. On My passes a family can rename the camp, hide its name, add or remove the number, or remove the camp from the phone and the server.
- **The pass goes with them.** "Send my pass to my WhatsApp" opens WhatsApp with a link that restores the camp and the open pass on any phone (the keys sit after `#`, so they never reach a server log). "When are you leaving?" (tonight, tomorrow, a day) saves an `.ics` calendar reminder; no app, no permission prompt.
- **Leaving: three yeses, said like a person.** "Heading home? Three quick ones": rubbish bagged? fire out? nothing buried? Each is one big yes; the third stamps the pass and this season is woven in as a sadu row. The honesty rules stay: a stamp within 10 minutes of check-in is kept but not counted, crew checks beat the camper's word, a second stamp for the same visit is a repeat, offline and busy stamps wait in the outbox, and Undo works for 30 minutes. Campers who never checked in can still check out.
- **"I had to leave something."** Pick what it is from six pictograms and send the GPS spot, or the plot code only if there is no GPS. The plot goes on the crews' morning route.
- **A card that is only theirs.** The camp's name, its plot marked on Tal Moreeb's real contour lines (from the phone's position, or "≈" from the plot code), nights, people, the day, and a serial no other camp has: "Clean camp No. 0127 · Liwa Festival 2026", the order of counted clean stamps this season, issued by the server. One sadu row per clean season, as long as its clean nights, and a thread per camp brought. A 9:16 story and a square status, Arabic first, each sets its own direction.
- **Invites.** The card's link carries the camp's random invite code (`?from=`). A friend sees the camp's card, "Camping at Moreeb? Find the number on your plot sign", and a test plot to try. When a camp that came by invite stamps a counted clean stamp, the inviting camp's card gains one (a count, never a name).
- **Clean camps tonight.** The front page lists camps whose stamp counted tonight, newest first, by name only if the family ticked "show our camp name on tonight's wall"; the rest are counted. One area line when an area's camps mostly left clean. Test plots are listed apart and say so.
- **Pilot reward, said honestly.** Every counted clean stamp gets a draw code, and every camp brought adds an entry. Until the festival confirms a prize in writing, the code shows only on test plots, as "Pilot reward · Prize confirmed with the festival before launch"; `REWARDS_LIVE=1` turns it on for real plots. Crews get a Draw list (codes and entries only). No prize is promised on a real plot.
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
Without database variables it keeps data in memory. For a real deployment set:

| Variable | What it does |
|---|---|
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | The Upstash Redis database |
| `CREW_CODE` | The crews' sign-in code |
| `JUDGE_CREW_CODE` | A crew code that opens the test plots only |
| `CAMP_SALT` | A long random secret for hashing mobile numbers. Unset: the number question is hidden and camps live on the phone only. Never change it once set (every remembered number would be forgotten). |
| `REWARDS_LIVE` | `1` shows the reward on real plots. Leave unset until a prize is confirmed in writing. |

`DEV_CLOCK=1` lets a local in-memory build move its clock with an `x-dev-now` header (to try "next season"); it does nothing with a database.

The first one-page version from Milestone 3 is kept in [legacy/](legacy/).
