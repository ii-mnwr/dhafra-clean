import { addCheckout, getCheckin, listCheckins, listCheckouts, listChecks, newId, newToken, normPlot, readLatLng, type Checkout } from "@/lib/store";
import { crewMay, crewOnly, crewRole, crewView, tooMany } from "@/lib/guard";
import { MIN_STAY_MS } from "@/lib/constants";
import { countsClean } from "@/lib/season";
import { isDemo } from "@/lib/areas";
import { authCamp, newReward, nextSerial, nowOf, recordStamp, rewardShown } from "@/lib/camp";
import { seasonOf } from "@/lib/season";

// Crews see the visit, not the camp or its draw code (the draw list is apart, codes only).
const pub = ({ token: _t, campId: _c, reward: _r, ...c }: Checkout) => c;
// The camper's own reply: the serial, and the reward code only where a reward is shown (test plots, or REWARDS_LIVE).
const mine = ({ token: _t, campId: _c, reward, ...c }: Checkout) => ({ ...c, ...(reward && rewardShown(c.plot) ? { reward } : {}) });
// What anyone may see about one plot: when it was last checked out, and whether it was stamped clean
// (for the "someone stamped this plot" notice). No id, no place, no link to a camp. The ledger decides what counts.
const bare = (c: Checkout) => ({ t: c.t, plot: c.plot, clean: countsClean(c) });

export async function GET(req: Request) {
  const plot = normPlot(new URL(req.url).searchParams.get("plot"));
  const role = await crewRole(req);
  // Judges see the crew view of demo plots only; on a real plot they get what anyone gets.
  const crew = role && (!plot || crewMay(role, plot)) ? role : null;
  if (!crew && !plot) return crewOnly();
  let list = await listCheckouts();
  if (plot) list = list.filter((c) => c.plot === plot).slice(0, 5);
  else list = crewView(crew, list);
  if (!crew) return Response.json({ checkouts: list.map(bare) }, { headers: { "cache-control": "no-store" } });
  // Crews see their own checks next to each visit.
  const checks = new Map((await listChecks()).map((k) => [k.checkoutId, k]));
  return Response.json({ checkouts: list.map((c) => ({ ...pub(c), check: checks.get(c.id) ?? null })) }, { headers: { "cache-control": "no-store" } });
}

const QUEUE_MS = 48 * 3600 * 1000;

export async function POST(req: Request) {
  const limited = await tooMany(req);
  if (limited) return limited;
  const b = await req.json().catch(() => null);
  const plot = normPlot(b?.plot);
  if (!plot) return Response.json({ error: "plot" }, { status: 400 });
  const loc = readLatLng(b);
  const checkinId = typeof b?.checkinId === "string" && /^[a-z0-9]{4,24}$/.test(b.checkinId) ? b.checkinId : undefined;
  // A stamp saved on a phone without signal is sent later with the time it was made (up to 48 hours back).
  const now = nowOf(req);
  const at = Number(b?.at);
  const t = Number.isFinite(at) && at <= now && now - at <= QUEUE_MS ? Math.round(at) : now;
  const clean = !!b?.clean;
  // Stamped clean within minutes of this phone's own check-in: kept, flagged, not counted as clean.
  // A stamp with no check-in id gets the same rule: any check-in on this plot in the last MIN_STAY makes it early
  // (leaving the id out used to skip the rule).
  // A check-in id only links when it exists and is for THIS plot; otherwise the stamp is treated as having
  // no check-in (unverified), so another plot's or a made-up id can neither link nor dodge the early rule.
  const found = checkinId ? await getCheckin(checkinId) : null;
  const ci = found && found.plot === plot ? found : null;
  const linkId = ci ? checkinId : undefined;
  // A visit has one stamp: the first one linked to its check-in is the one the ledger reads. A second stamp for the
  // same check-in (a retry from the outbox, or a second tap) is not saved; the first stamp comes back with
  // repeat: true, so the phone shows what actually counts (clean, or early and not counted).
  if (linkId) {
    const first = (await listCheckouts()).filter((x) => x.checkinId === linkId).sort((x, y) => x.t - y.t)[0];
    if (first) return Response.json({ checkout: mine(first), token: first.token, repeat: true }, { status: 200 });
  }
  const recent = !ci && clean && (await listCheckins()).some((x) => x.plot === plot && x.t <= t && t - x.t < MIN_STAY_MS);
  // Judges' demo plots skip the minimum stay, so a judge sees a stamp at once (demo plots never count anyway).
  const early = clean && !isDemo(plot) && ((!!ci && t - ci.t < MIN_STAY_MS) || recent);
  // A stamp counts clean when it is clean, not early, and closes this camp's own check-in. Only such a stamp gets a
  // serial ("Clean camp No. N", in the order counted this season) and a draw code.
  const camp = await authCamp(b?.campId, b?.campToken);
  const counts = clean && !early && !!ci;
  const serial = counts ? await nextSerial(seasonOf(t), isDemo(plot)) : undefined;
  const c: Checkout = {
    id: newId(),
    t,
    plot,
    clean,
    token: newToken(),
    ...(loc ?? {}),
    ...(linkId ? { checkinId: linkId } : {}),
    ...(early ? { early: true } : {}),
    ...(camp ? { campId: camp.id } : {}),
    ...(serial ? { serial, reward: newReward() } : {}),
  };
  await addCheckout(c);
  if (camp) await recordStamp(camp, c, ci?.t, ci?.people);
  return Response.json({ checkout: mine(c), token: c.token }, { status: 201 });
}
