import { listCheckins, newId, newToken, normPlot, readLatLng, saveCheckin, type Checkin } from "@/lib/store";
import { crewOnly, crewRole, crewView, tooMany } from "@/lib/guard";

const pub = ({ token: _t, ...c }: Checkin) => c;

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
  const people = Math.round(Number(b?.people));
  if (!Number.isFinite(people) || people < 1 || people > 200) return Response.json({ error: "people" }, { status: 400 });
  const loc = readLatLng(b);
  const c: Checkin = { id: newId(), t: Date.now(), plot, people, token: newToken(), ...(loc ?? {}) };
  await saveCheckin(c);
  return Response.json({ checkin: pub(c), token: c.token }, { status: 201 });
}
