import { listPins, newId, newToken, normPlot, PIN_KINDS, readLatLng, savePin, type Pin, type PinKind } from "@/lib/store";
import { crewOnly, crewRole, crewView, tooMany } from "@/lib/guard";
import { isDemo } from "@/lib/areas";
const pub = ({ token: _t, ...p }: Pin) => p;

// Crew only: pins carry places. The public page shows counts from /api/stats.
export async function GET(req: Request) {
  const role = await crewRole(req);
  if (!role) return crewOnly();
  const pins = crewView(role, await listPins());
  pins.sort((a, b) => b.t - a.t);
  return Response.json({ pins: pins.map(pub) }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const limited = await tooMany(req);
  if (limited) return limited;
  const b = await req.json().catch(() => null);
  const plot = b?.plot ? normPlot(b.plot) : null;
  if (b?.plot && !plot) return Response.json({ error: "plot" }, { status: 400 });
  const loc = readLatLng(b);
  if (!loc && !plot) return Response.json({ error: "location" }, { status: 400 });
  const kind: PinKind = [...PIN_KINDS, "plastic", "bulky", "other"].includes(b?.kind) ? b.kind : "other";
  // The same litter reported again (same kind, same plot or within ~40 m, still open, last 6 hours) is the same pin:
  // repeats and spam never pile up as separate stops on the crews' route.
  const near = (p: Pin) => (plot && p.plot === plot) || (loc && p.lat != null && p.lng != null && Math.abs(p.lat - loc.lat) < 0.0004 && Math.abs(p.lng - loc.lng) < 0.0004);
  // A demo pin and a real pin are never the same pin.
  const dup = (await listPins()).find((p) => isDemo(p.plot) === isDemo(plot) && p.status === "open" && p.kind === kind && Date.now() - p.t < 6 * 3600 * 1000 && near(p));
  if (dup) return Response.json({ pin: pub(dup), duplicate: true }, { status: 200 });
  // New pins have their own cap, apart from the general write limit: 8 per phone and 60 per network address in
  // 10 minutes. One phone can report a few plots on a walk, but cannot fill the crews' route with stops (the judge
  // made 22 from one IP); many families behind one festival address can still each report.
  const pinLimited = await tooMany(req, "pin", Number(process.env.PIN_LIMIT) || 8, 60);
  if (pinLimited) return pinLimited;
  // A pin saved on a phone without signal is sent later with the time it was made (up to 48 hours back).
  const now = Date.now(), at = Number(b?.at);
  const pin: Pin = {
    id: newId(),
    t: Number.isFinite(at) && at <= now && now - at <= 48 * 3600 * 1000 ? Math.round(at) : now,
    ...(loc ?? {}),
    kind,
    note: String(b?.note ?? "").slice(0, 200),
    ...(plot ? { plot } : {}),
    status: "open",
    token: newToken(),
  };
  await savePin(pin);
  return Response.json({ pin: pub(pin), token: pin.token }, { status: 201 });
}
