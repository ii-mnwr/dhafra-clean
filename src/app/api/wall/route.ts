import { getCamp, nightOf, nowOf, saveCamp } from "@/lib/camp";
import { crewMay, crewOnly, crewRole, notYours } from "@/lib/guard";
import { listCheckouts, listChecks } from "@/lib/store";
import { areaOf, isDemo, FALLBACK_AREA } from "@/lib/areas";

// Public: "Clean camps tonight". Only counted clean stamps (issued a serial: not early, linked to the camp's own
// check-in) that no crew has found otherwise, newest first, at most 30. A camp's name appears only when the family
// ticked "show our camp name on tonight's wall"; every other camp is only counted. Area and time, never the plot
// code next to a name. Test plots are listed apart, marked, and never mixed in.
const MAX = 30;
export async function GET(req: Request) {
  const now = nowOf(req);
  // Crews (and judges, for test plots) get each named entry's stamp id, so they can take a name off the wall.
  const role = req.headers.get("x-crew-code") ? await crewRole(req) : null;
  const night = nightOf(now);
  const [cos, checks] = await Promise.all([listCheckouts(), listChecks()]);
  const flagged = new Set(checks.filter((k) => !k.clean).map((k) => k.checkoutId));
  const tonight = cos.filter((c) => nightOf(c.t) === night);
  const counted = tonight.filter((c) => c.serial && !flagged.has(c.id)).sort((a, b) => b.t - a.t);
  const names = new Map<string, string | null>();
  async function nameOf(id?: string) {
    if (!id) return null;
    if (!names.has(id)) {
      const c = await getCamp(id);
      names.set(id, c?.show && c.name && !c.wallBlocked ? c.name : null);
    }
    return names.get(id) ?? null;
  }
  async function list(rows: typeof counted) {
    const out: { name: string; en: string; ar: string; t: number; id?: string }[] = [];
    let unnamed = 0;
    for (const c of rows) {
      const name = await nameOf(c.campId);
      const a = areaOf(c.plot) ?? FALLBACK_AREA;
      if (name && out.length < MAX) out.push({ name, en: a.en, ar: a.ar, t: c.t, ...(crewMay(role, c.plot) ? { id: c.id } : {}) });
      else unnamed++;
    }
    return { named: out, unnamed, total: rows.length };
  }
  // The area line: among the camps that left tonight (any stamp linked to a check-in), the area where most left
  // their plots clean. Said only with 3 or more such camps in an area and more than half clean.
  const byArea = new Map<string, { en: string; ar: string; left: number; clean: number }>();
  for (const c of tonight) {
    if (!c.checkinId || isDemo(c.plot)) continue;
    const a = areaOf(c.plot);
    if (!a) continue;
    const r = byArea.get(a.en) ?? { en: a.en, ar: a.ar, left: 0, clean: 0 };
    r.left++;
    if (c.serial && !flagged.has(c.id)) r.clean++;
    byArea.set(a.en, r);
  }
  const best = [...byArea.values()].filter((r) => r.left >= 3 && r.clean / r.left > 0.5).sort((x, y) => y.clean / y.left - x.clean / x.left || y.left - x.left)[0];
  return Response.json(
    {
      night,
      real: await list(counted.filter((c) => !isDemo(c.plot))),
      test: await list(counted.filter((c) => isDemo(c.plot))),
      area: best ? { en: best.en, ar: best.ar } : null,
    },
    { headers: { "cache-control": "no-store" } },
  );
}

// Crew only: take a camp's name off the wall (rude, or someone else's name), or put it back. It hides the camp's
// name from every wall from now on; the family cannot turn it back on. Judges may do this for test plots only.
export async function POST(req: Request) {
  const role = await crewRole(req);
  if (!role) return crewOnly();
  const b = await req.json().catch(() => null);
  const id = typeof b?.id === "string" ? b.id : "";
  const co = id ? (await listCheckouts()).find((c) => c.id === id) : null;
  if (!co) return Response.json({ error: "missing" }, { status: 404 });
  if (!crewMay(role, co.plot)) return notYours();
  const camp = co.campId ? await getCamp(co.campId) : null;
  if (!camp) return Response.json({ error: "missing" }, { status: 404 });
  await saveCamp({ ...camp, wallBlocked: b?.hide !== false });
  return Response.json({ ok: true, hidden: b?.hide !== false }, { headers: { "cache-control": "no-store" } });
}
