import { addCheckout, getCheckin, listCheckouts, listChecks, newId, newToken, normPlot, readLatLng, type Checkout } from "@/lib/store";
import { crewOnly, isCrew, tooMany } from "@/lib/guard";
import { MIN_STAY_MS } from "@/lib/constants";

const pub = ({ token: _t, ...c }: Checkout) => c;
// What anyone may see about one plot: when it was last checked out, and whether it was stamped clean
// (for the "someone stamped this plot" notice). No place, no link to a camp. The ledger decides what counts.
const bare = (c: Checkout) => ({ id: c.id, t: c.t, plot: c.plot, clean: c.clean });

export async function GET(req: Request) {
  const plot = normPlot(new URL(req.url).searchParams.get("plot"));
  const crew = isCrew(req);
  if (!crew && !plot) return crewOnly();
  let list = await listCheckouts();
  if (plot) list = list.filter((c) => c.plot === plot).slice(0, 5);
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
  const now = Date.now();
  const at = Number(b?.at);
  const t = Number.isFinite(at) && at <= now && now - at <= QUEUE_MS ? Math.round(at) : now;
  const clean = !!b?.clean;
  // Stamped clean within minutes of this phone's own check-in: kept, flagged, not counted as clean.
  const ci = checkinId ? await getCheckin(checkinId) : null;
  const early = clean && !!ci && ci.plot === plot && t - ci.t < MIN_STAY_MS;
  const c: Checkout = {
    id: newId(),
    t,
    plot,
    clean,
    token: newToken(),
    ...(loc ?? {}),
    ...(checkinId ? { checkinId } : {}),
    ...(early ? { early: true } : {}),
  };
  await addCheckout(c);
  return Response.json({ checkout: pub(c), token: c.token }, { status: 201 });
}
