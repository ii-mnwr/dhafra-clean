# Made of here · من هنا

The design philosophy for Baqi and Moreeb Clean. Both apps come from one place, Al Dhafra, and from one belief: **a screen should be made of the same things as the life it serves.** The dates, the honey, the wool, the sand, the night. Nothing on the screen should be there because it is fashionable on the internet.

Sources are in `docs/research-design-philosophy.md`, `docs/research-brand-standards.md`, and the mula.ae study (Abdalla Almulla, MULA, Dubai: "extracting the essence, not copying forms"; "Geometry is our cultural mathematics, it's not ornamentation").

Every principle has a **check**. If a screen fails a check, it is not finished.

---

## 1. Colour is a material, not a palette
*Barragán, Albers, MULA*

The shell stays quiet and the same everywhere. **Each thing brings its own colour from what it is made of.**
- Umm Saeed's card is the amber of her honey.
- Hessa's card is her sadu wool.
- A clean plot is the green of the stamp ink.

Colour has **one job: identity**. Status (waiting, sent, cleared, litter) uses a small set of fixed signal tokens that never change from item to item.

**Check:**
- Every token in the table has a *material* column with no blanks.
- No item colour is picked from a brand palette when it could be taken from its material.
- Status never relies on an item colour.

## 2. The family's name, not ours
*Yanagi, The Unknown Craftsman; MULA, where the work itself is the interface*

Baqi is the tray, not the dates. The maker's name, craft and town lead every card and every message. Our name is small and comes last.

**Check:**
- On a card, the family's name is at least twice the height of the Baqi mark.
- The Baqi name never appears on the front of a printed card.
- In Moreeb, the plot code leads and the app name follows.

## 3. Speak only when the season speaks
*Calm technology, Kenya Hara's emptiness*

We send a message only when something real happens in the world: the rutab is ready, a plot was left clean, a pin was cleared. There are no streak reminders and no "we miss you".

Public screens are quiet. **Numbers live in ledgers:**
- the maker's board;
- the crew map;
- one numbers page.

A public page carries at most one number.

**Check:**
- Each outgoing message names its real-world trigger.
- Each app has at most two message types.
- Each public screen has at most one number.

## 4. One nuqta, repeated
*Ibn Muqla's proportion by the rhombic dot, the Vignelli Canon, Islamic geometry, the sadu unit*

The base unit is **4 px, the nuqta**. Spacing, radius and type steps are multiples of it.

An ornament is a repeated unit that **counts something real**:
- a sadu row is a clean season;
- a ring segment is a month;
- a plait strand is a card in the wallet.

Heritage pattern is structure, not costume. The one exception is the craft's own material on its own card: sadu wool on the sadu weaver's card.

**Check:**
- No spacing value outside the 4 px scale.
- Every pattern either carries data or is the family's own material.

## 5. Two scripts, neither translated
*Huda Smitshuijzen AbiFarès and the Khatt Foundation; NYU Abu Dhabi's brand book*

Arabic and English are two voices of equal rank:
- They share a baseline and visual weight.
- Arabic is set one optical step larger, with a line height of about 1.7.
- Arabic is never letter-spaced and never set in all caps.

Copy is written in each language, not translated. One key screen in each app is designed Arabic-first. Pattern edges, check marks and the WhatsApp mark never mirror.

**Check:**
- A fluent reader has signed off every Arabic string.
- The mixed line "Umm Saeed's sidr honey · عسل سدر أم سعيد" looks even at 16 px and at 9 pt in print.

## 6. Leave it as you found it
*Hassan Fathy, Francis Kéré, and the camp ethic itself*

**Moreeb's** success screen adds nothing to the dune: a clean plot, a stamp, done.

**Baqi's** kept card must outlive us. It is saved on the visitor's phone, and the WhatsApp order works even if our server is off. We collect only what the moment needs, so crews see plot codes, never names.

**Check:**
- Kept cards and the WhatsApp link work offline.
- No screen shows a person's name to anyone who doesn't need it.
- No account is needed to keep a card or stamp a plot.

## 7. Built for the humblest moment
*Fathy's Architecture for the Poor, Dieter Rams*

We design for the hardest real moment:
- the midday sun on a dune;
- one hand holding a child or a bag of rubbish;
- a phone at 12% battery;
- a print shop photocopier;
- a grandmother reading Arabic at arm's length.

**Check:**
- Touch targets are at least 44 px on visitor and camper screens.
- Text contrast meets AA, and the key screens are tested in sunlight.
- The printed card still reads in greyscale.
- Every crew pictogram reads without text.

---

## Decisions on the open tensions (16 Dec 2026)

1. **Quiet screens or judge numbers?** Quiet public screens, with numbers in ledgers. The judge page may lead with one number, as Moreeb v3 does.
2. **Sadu on the printed card?** Only on the sadu weaver's card, where it is her material. Moreeb's sadu rows carry data, one row per clean season. Baqi's own ornament is the khoos plait edge, because palm leaf is the shared material of the whole region.
3. **Do crews see who left litter?** No. Crews see plot codes and pins only. No names, no faces, no phone tracking.

## Not ours to copy

From MULA we take the principle (a quiet shell, with colour taken from each item's material), not the footprint. We do not use:
- their sand ground #e5e0d9 or bronze #998261;
- their text panel with hero image and mosaic;
- their bronze hover veil;
- their fonts.
