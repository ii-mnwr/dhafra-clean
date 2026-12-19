import { getCamp, nightOf, nowOf } from "@/lib/camp";
import { crewOnly, crewRole } from "@/lib/guard";
import { listCheckouts, listChecks } from "@/lib/store";
import { isDemo } from "@/lib/areas";

// Crew only: the draw list for the pilot reward. Codes and entries only: no plot, no name, no number.
// One row per counted clean stamp (tonight by default, ?all=1 for the season so far), with one entry for the stamp
// plus one for each camp its camp brought. Judges see test plots only; the real crew never sees them.
export async function GET(req: Request) {
  const role = await crewRole(req);
  if (!role) return crewOnly();
  const now = nowOf(req);
  const all = new URL(req.url).searchParams.get("all") === "1";
  const [cos, checks] = await Promise.all([listCheckouts(), listChecks()]);
  const flagged = new Set(checks.filter((k) => !k.clean).map((k) => k.checkoutId));
  const rows = cos
    .filter((c) => c.reward && c.serial && !flagged.has(c.id) && (role === "judge" ? isDemo(c.plot) : !isDemo(c.plot)))
    .filter((c) => all || nightOf(c.t) === nightOf(now))
    .sort((a, b) => a.t - b.t);
  const out: { code: string; entries: number; t: number }[] = [];
  for (const c of rows) {
    const camp = c.campId ? await getCamp(c.campId) : null;
    const extra = camp ? (isDemo(c.plot) ? camp.broughtTest : camp.brought) : 0;
    out.push({ code: c.reward!, entries: 1 + extra, t: c.t });
  }
  return Response.json({ draw: out, entries: out.reduce((n, r) => n + r.entries, 0) }, { headers: { "cache-control": "no-store" } });
}
