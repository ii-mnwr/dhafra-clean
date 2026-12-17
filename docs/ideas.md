# Moreeb Clean: carrying "the survey sheet" through product, booth and pitch

> Copied into the repo on 17 Dec 2026. Built so far: 1 (the "Set." line), 2 (the set motion on the Done screen), 4 (struck cleared pins in the crew view), 5 (the sign back), 9 (empty states). The rest are open.

17 Dec 2026. Final due 19 Dec 23:59, Environment demo day Liwa 27 Dec.
Question: which small additions make judges remember the identity?
Confidence tags: CONFIRMED (seen in a source), INFERRED (my reasoning). Hours are INFERRED estimates for one person who already knows the codebase.

## The finding that changes the plan

**Surveyors already use our word.** On survey plats and in field notes, every monument is booked as **found** (it was there before the surveyor) or **set** (the surveyor placed it). The standard abbreviations are FIR / SIR (found / set iron rod) and FIP / SIP, and found and set marks get different symbols. CONFIRMED: https://findlandsurveyor.com/guides/how-to-read-a-land-survey/ · https://rpls.com/forums/strictly-surveying/lets-get-those-survey-monuments-described/ · BLM plat and field-note guidelines https://www.az.blm.gov/surveys/Library/2012_Alaska_Field_Survey_Plat_and_Field_Notes__guidelines_2013_v2.pdf

So "Left as found" is surveying language as well as a manner. The camper does what a surveyor does: they confirm the ground is as it was found, and the trig is **set** on their plot. This gives the stamp moment a verb ("Set."), the mark a motion (being set), and the pitch a last line. It is the single idea to carry through all three places (playbook rule 2).

## Other sourced facts used below

| Fact | Source | Tag |
|---|---|---|
| OS trig pillars: first used 18 Apr 1936 at Cold Ashby; "6,500 +" built; designed by Brig. Martin Hotine; theodolite "secured to the top mounting plate and made level" over a brass bolt | https://www.ordnancesurvey.co.uk/blog/a-history-of-the-trig-pillar | CONFIRMED |
| Trig bagging: people find and log pillars; trigpointing.uk keeps visit logs and photos; OS calls it the greatest source on pillars | https://en.wikipedia.org/wiki/Trig_point · https://www.ordnancesurvey.co.uk/blog/britains-top-trig-bagger · https://www.trigpointing.uk/info/types.php | CONFIRMED |
| OS bench marks: over 500,000 cut; horizontal bar is the "bench" a levelling staff rests on, so it can be "accurately repositioned in the future"; last traditional cut mark 1993 at Loughton | https://www.ordnancesurvey.co.uk/blog/25-years-since-last-benchmark | CONFIRMED |
| Field books: never erase. A wrong entry gets one line through it and stays legible; the correction goes above; pages are never torn out | US Army FM 6-2 ch.4 https://www.globalsecurity.org/military/library/policy/army/fm/6-2/Ch4.htm · Arizona DOT manual https://azdot.gov/sites/default/files/construction-manual/CMChapter_11_Section_1103.pdf | CONFIRMED |
| NPS Passport: started 1986 by Eastern National; ink "cancellations" record park name and date; always free | https://easternnational.org/passport-to-your-national-parks/ · https://www.nps.gov/whho/learn/kidsyouth/passport-to-your-national-parks.htm | CONFIRMED |
| Burning Man MOOP map: a line sweep walks the whole city after the event and maps it green / yellow / red. Yellow and red "represent the beginning of a conversation" with the camp | https://journal.burningman.org/2013/09/building-brc/moop-map-2013-striving-for-green/ · https://journal.burningman.org/2024/01/black-rock-city/leaving-no-trace/2023-moop-map/ | CONFIRMED |
| Leave No Trace principle 4, "Leave what you find" | https://lnt.org/why/7-principles/leave-what-you-find/ | CONFIRMED |
| Liwa International Festival 2025–26: 700,000+ visitors over 23 days | https://www.wam.ae/en/article/bywhjcw-liwa-international-festival-2026-welcomes-over | CONFIRMED |
| This edition runs 11 Dec 2026 to 2 Jan 2027 (23 nights) | https://visitabudhabi.ae/en/campaign/liwa-international-festival-2026 | CONFIRMED |
| Sunset at Moreeb about 17:40–17:50 across the festival | NOAA formula at 22.98 N 53.79 E (research-liwa.md) | CONFIRMED by calculation, ±3 min |
| Crest 224 m, slopes 20° and 42° | our Copernicus DEM profile (IDENTITY.md) | CONFIRMED (ours) |

**Height warning.** Visit Abu Dhabi and Wikipedia say the dune is "300 m" high. Our 224 m is the crest above sea level from the DEM. Those are two different measures. In the pitch say "crest 224 metres above sea level" and never put "300 m" next to it.

---

## Ten additions, ranked by impact per hour

### 1. "Found / Set" as the stamp verb · 1 h
- **What:** after the stamp lands, the headline reads **"Set."** in place of a generic "Stamped clean", with the booked line under it (see microcopy). The button stays "Stamp: left as found". The share card and the plot's map label use the same pair: *found* is the state, *set* is the act.
- **Where:** app stamp screen, share card footer, register tooltip.
- **Why it fits:** this is real surveying vocabulary (CONFIRMED above). It joins the mark (a trig), the action (setting a mark) and the promise (as found). Judges hear one word and see why the brand is a survey sheet.
- **Risk:** "Set" alone may puzzle a first-time camper. Keep "Left as found" as the big line and make "Set" the small surveyor's line above it. INFERRED.

### 2. The trig is "set" on stamp (the one motion) · 2 h
- See (c) below. It fires only at the stamp, so it stays rare and means something. The front page keeps its own one motion.
- **Where:** the stamp moment. The film shows it full-screen as the pitch's turn.

### 3. Collar line with the night and the light · 1 h
- **What:** every collar ends with the live field line `NIGHT 7 OF 23 · SUNSET 17:43`. It is computed from the festival dates and the NOAA solar formula, with no feed. After the festival it reads `SEASON CLOSED 2 JAN 2027`.
- **Where:** front page collar, plot page, share card, printed sign (printed version: `11 DEC 2026 – 2 JAN 2027 · 23 NIGHTS`).
- **Why:** survey sheets carry their date and edition in the margin. Real, current data makes the page feel alive without an ornament. Every number has a source.

### 4. Field-book strike for cleared pins (never erase) · 1.5 h
- **What:** when a crew clears a litter pin, the entry is not deleted from the crew view or the ledger. It gets one goat-ink line through it, stays readable, and the correction is booked above it in Plex Mono: `cleared 22:05 · crew 2`. The ember diamond turns into a hollow outline.
- **Where:** crew route list, crew map popup, front-page ledger (counts only).
- **Why:** this is the surveyor's own honesty rule (CONFIRMED: never erase, one line, still legible). It shows judges that the record cannot be quietly tidied, which makes the "median time to clear" number believable.

### 5. The sign's back as a map key · 1.5 h
- **What:** the reverse of the A6 plot sign is a survey-sheet legend in both scripts: the trig (crest, 224 m), plot, left as found, camp here now, litter, crew route. Below it, one line on why it is drawn this way: "Drawn from measurements of Tal Moreeb. Copernicus DEM 30 m." Same one ink on crest stock.
- **Where:** printed sign (back), booth table, a PDF to attach to the submission.
- **Why:** a legend makes the symbol set feel official and complete. It is the item judges pick up and turn over. A map key is also the "one dense area worth reading" (playbook rule 4).

### 6. Station log per plot (trig-bagging logbook) · 3 h
- **What:** each plot page (`/p/TM-014`) gets a short logbook in the trigpointing.uk manner. One line per visit, no names: `NIGHT 3 · checked in 16:20 · set 09:05 · left as found`. Crew clears show as struck lines (item 4).
- **Where:** plot page, reached by scanning the sign.
- **Why:** trig baggers log a fixed point visit by visit (CONFIRMED). The plot becomes a station with a history, and the next camp at TM-014 sees it was found clean. That is a social cue, not a score. Privacy: times and nights only. INFERRED that the current data model holds these events; check before building.

### 7. A stamp sound in two parts · 1 h
- **What:** (1) a dry wooden or rubber stamp thud on contact, (2) about 120 ms later a small hard metal click, like a theodolite clamp locking or a level being set. Both short (under 250 ms total), quiet, off when the phone is silent. Source real recordings through earshot / real-sfx (Freesound CC0). Do not synthesise.
- **Where:** stamp moment in the app; the film's turn, at higher level.
- **Why:** the thud is the passport cancellation (NPS, CONFIRMED as an ink ritual). The click is the instrument being set. The pair is heard once per visit, so it can carry a lot. Pairing the sound to the instrument is INFERRED; no source names a "theodolite click" as a brand sound.

### 8. Share card as a station record · 1 h
- **What:** the existing 1080×1350 card adds a booking strip under the dune: `STATION TM-014 · FOUND 16:20 · SET 09:05 · NIGHT 7 OF 23`, plus the reversed trig in the collar. It stays good news only.
- **Where:** share card, WhatsApp / Instagram stories.
- **Why:** it reads like a passport cancellation (place plus date), which people keep and post. INFERRED from the NPS programme's popularity (1.3 million books by 2006, per the search summary of Wikipedia; not opened directly, so treat as INFERRED).

### 9. Surveyor's-voice empty states and errors · 0.5 h
- See (b). It is copy only, in i18n, so it is cheap and shows on every screen judges click into.

### 10. Pitch opener: Liwa crescent to one fixed point · 3 h
- **What:** the film opens on the NASA public-domain Liwa image (or our village-dot arc), with no music for two seconds. A crosshair settles south of the crescent, the coordinates type out in Plex Mono, then the large trig with contour cuts draws, and the narration starts.
- **Where:** pitch film, first 6 s, and the first slide if there is a deck.
- **Why:** launch films that stay with one real place are remembered. The playbook's swap test passes because no other project owns these coordinates. INFERRED.

**Not recommended:** a MOOP-style red and yellow public map. Burning Man uses yellow and red as "the beginning of a conversation" with a camp (CONFIRMED), which fits our crew view. Publicly, rule 8 (feedback, never shaming) holds: the public map shows only ghaf "left as found".

---

## (a) Pitch narration · about 40 s spoken, about 105 words

> Every map starts from a fixed point. Surveyors draw it as a triangle and a dot.
> Ours is Tal Moreeb: twenty-two point nine eight north, fifty-three point seven nine east, crest two hundred and twenty-four metres.
> Last season, more than seven hundred thousand people came to the Liwa festival here, over twenty-three days.
> Moreeb Clean puts a sign on every plot. You scan it when you arrive. When you leave, you stamp it, and the plot clears on the map. Crews walk only to the plots that didn't.
> On a survey, a mark that was already there is booked as *found*. We are asking every camp for the same word.
> **تُرك كما وُجد.** Left as found.

Arabic option for a fuller Arabic line (have a native speaker read it aloud first): «الأرض تحفظ ما نتركه، فلنتركها كما وجدناها.» ("The land keeps what we leave, so let us leave it as we found it.")
Every number is sourced above. "Crews walk only to the plots that didn't" describes the app's route logic, not a result. Do not claim reduced litter.

## (b) Microcopy in the surveyor's voice

Rules: short declaratives, measured things in Plex Mono, no exclamation marks, no blame. Arabic is written as Arabic, not word-for-word. Have it checked by the same Arabic reviewer as round 3.

| Moment | English | Arabic |
|---|---|---|
| Stamp button | Stamp: left as found | اختم: تُرك كما وُجد |
| Before the stamp (one look) | Look once around the plot. Bags tied, fire out, nothing left on the sand. | ألقِ نظرة أخيرة على الموقع: الأكياس مربوطة، والنار مطفأة، ولا شيء على الرمل. |
| Stamp landed (small line) | Set. | ثُبِّت. |
| Stamp landed (big line) | Left as found. | تُرك كما وُجد. |
| Booked line | TM-014 · set 09:05 · night 7 of 23 | TM-014 · خُتم ٠٩:٠٥ · الليلة ٧ من ٢٣ |
| Under it | The next camp finds it as you did. | ومن يأتي بعدك يجده كما وجدته. |
| Stamped offline (outbox exists) | No signal on the sand. The stamp is booked on this phone and goes out when the signal returns. | لا إشارة هنا. الختم محفوظ على هذا الهاتف ويُرسل حين تعود الإشارة. |
| Too soon (10-minute rule) | Booked, not counted. A plot is set as clean after 10 minutes on it. | سُجّل الختم ولم يُحتسب. يُعدّ الموقع نظيفًا بعد عشر دقائق من الوصول. |
| Wallet empty | No stations booked on this phone. Scan the sign at your plot to open its page. | لا مواقع مسجّلة على هذا الهاتف. امسح اللوحة عند موقعك لتفتح صفحته. |
| Ledger empty (front page) | No readings yet. The first stamp of the season opens this book. | لا قراءات بعد. أول ختم في الموسم يفتح هذا السجل. |
| Crew route empty | Nothing to walk to. Every plot in use is booked clean and no pins are open. | لا محطات في الجولة. كل موقع مستخدم مسجّل نظيفًا، ولا بلاغات مفتوحة. |
| Pin cleared (struck line) | ~~litter · TM-022 · 21:40~~ cleared 22:05 · crew 2 | ~~مخلفات · TM-022 · ٢١:٤٠~~ أُزيلت ٢٢:٠٥ · الفريق ٢ |
| Unknown sign | This code is not on the sheet. Check the letters under the QR, for example TM-014. | هذا الرمز غير موجود في السجل. تحقق من الرمز تحت الرمز المربّع، مثل TM-014. |
| Season over | Season closed 2 Jan 2027. The sheet is kept as it was left. | انتهى الموسم في ٢ يناير ٢٠٢٧. يبقى السجل كما تُرك. |

Digits: the Arabic column uses Eastern Arabic digits for illustration. Follow whatever the app already does (check `fmt.ts`) and keep plot codes in Latin as printed on the sign.

## (c) Motion: the trig being set · 560 ms

On the stamp only, at about 96 px in the stamp area. All of it follows the measured construction.
1. **0–220 ms · flanks.** Both flanks draw as goat strokes from the base corners toward the apex, starting together. The 42° slip face is shorter and arrives first, at 140 ms. The 20° windward side arrives at 220 ms. The measured slopes become the timing. Ease: `cubic-bezier(0.2, 0, 0, 1)`.
2. **220–300 ms · fill.** The triangle fills goat in 80 ms (opacity only, no scale).
3. **300–440 ms · the dot is set.** The sabkha dot comes in 3 px above the incentre and settles down with ease-out and no overshoot. It is a level being found, not a bounce. The sound's second click (item 7) lands at about 420 ms.
4. **440–560 ms · datum bar.** A hairline grows out from the centre under the base to the 2d clear-space width: the bench-mark bar, the "bench" the staff rests on. Then everything is still.
- Transform and opacity only, plus stroke-dashoffset on two short paths. No blur, scale(0) or glow.
- **Reduced motion:** show the finished mark at once. Fade only the dot in, opacity 0 to 1 over 150 ms, and play the sound if sound is on. Nothing moves.
- **Also used:** the film's turn at 4× size, and optionally the first load of a plot page after scanning, once per session.

## (d) Demo booth: "Set your own station"

- **On the table:** one real A6 sign on crest stock, standing in a small sand tray as it would stand on a plot. The legend (item 5) is printed on its back. Next to it, a laptop or screen with the front page's sweep register of 400 plots, live from production with a demo season cleared before and after.
- **The judge's minute:** (1) the judge scans the sign with their own phone and the plot page opens: "found 10:14". (2) We say "you're leaving now" and they press Stamp. The trig is set and they hear the thud and click. (3) On the big screen, their plot in the register turns ghaf as the dune clears. (4) The share card arrives on their phone, booked with their time and "Night 17 of 23" (27 Dec is night 17, counted from 11 Dec).
- **Leave-behind:** a stack of signs with booth codes (for example TM-001 to TM-010) that judges can take. Each one is a real station that stays in the register.
- **Why:** the judge does the whole loop in under a minute with a physical object, which beats watching a slide. It is the passport-stamp ritual at a table. INFERRED.
- **Must-do:** a demo season and keys separate from production data, or a clear reset script, so nothing fake stays in production (standing rule). Bring a printed fallback (photo strip of the four steps) in case the signal fails at the booth. That is a real Liwa risk, INFERRED.

## Build order before 19 Dec

1, 9, 3 (copy and collar: 2.5 h) → 2, 7 (motion and sound: 3 h) → 4, 8 (1.5 h + 1 h) → 5 for print → 6 only if time is left → 10 and the narration go into the film after submission, before 27 Dec.

Could not reach: an official trigpointing.uk logging rule page, and any recording or specification of a "theodolite click". Both are used only as inspiration and marked INFERRED where they shape a choice.
