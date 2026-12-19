import { listCheckins, newId, newToken, normPlot, readLatLng, saveCheckin, type Checkin } from "@/lib/store";
import { crewOnly, crewRole, crewView, tooMany } from "@/lib/guard";
import { authCamp, nowOf } from "@/lib/camp";

const pub = ({ token: _t, campId: _c, ...c }: Checkin) => c;

// Crew only: check-ins carry each camp's place, head count and times.
export async function GET(req: Request) {
  const role = await crewRole(req);
  if (!role) return crewOnly();
  const plot = normPlot(new URL(req.url).searchParams.get("plot"));
  let list = crewView(role, await listCheckins());
  if (plot) list = list.filter((c) => c.plot === plot);
  list.sort((a, b) => b.t - a.t);
  return Response.json({ checkins: list.map(pub) }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const limited = await tooMany(req);
  if (limited) return limited;
  const b = await req.json().catch(() => null);
  const plot = normPlot(b?.plot);
  if (!plot) return Response.json({ error: "plot" }, { status: 400 });
  // The head count is optional (the one-tap arrival asks after the pass is made); when given it must be real.
  const people = b?.people == null ? undefined : Math.round(Number(b.people));
  if (people !== undefined && (!Number.isFinite(people) || people < 1 || people > 200)) return Response.json({ error: "people" }, { status: 400 });
  const camp = await authCamp(b?.campId, b?.campToken);
  const loc = readLatLng(b);
  // A check-in saved on the phone (no signal, or the network was busy) is sent later with the time it was made,
  // up to 48 hours back, like a stamp; so the 10-minute rule compares the real arrival and leaving times.
  const now = nowOf(req), at = Number(b?.at);
  const t = Number.isFinite(at) && at <= now && now - at <= 48 * 3600 * 1000 ? Math.round(at) : now;
  const c: Checkin = { id: newId(), t, plot, ...(people ? { people } : {}), ...(camp ? { campId: camp.id } : {}), token: newToken(), ...(loc ?? {}) };
  await saveCheckin(c);
  return Response.json({ checkin: pub(c), token: c.token }, { status: 201 });
}
