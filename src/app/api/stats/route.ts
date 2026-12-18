import { listCheckins, listCheckouts, listChecks, listPins, storeKind } from "@/lib/store";
import { ledger, plotMarks, publicRoute } from "@/lib/season";
import { notDemo } from "@/lib/areas";

// Public: counts only, the plot codes on the morning route, and the plots left as found this season for the sweep
// on the front page ("ok" only). Which plots are occupied right now is never published: that would tell a stranger
// which camp is still out or has just left. No places of people, no head counts, no times.
export async function GET() {
  // Judges' demo plots never count in any public number.
  const [pins0, cos0, ins0, checks0] = await Promise.all([listPins(), listCheckouts(), listCheckins(), listChecks()]);
  const [pins, cos, ins, checks] = [notDemo(pins0), notDemo(cos0), notDemo(ins0), notDemo(checks0)];
  const latest = new Map<string, boolean>();
  for (const c of [...cos].reverse()) latest.set(c.plot, c.clean && !c.early);
  return Response.json(
    {
      plots: latest.size,
      cleanPlots: [...latest.values()].filter(Boolean).length,
      checkouts: cos.length,
      checkins: ins.length,
      pinsOpen: pins.filter((p) => p.status === "open").length,
      pinsCleared: pins.filter((p) => p.status === "cleared").length,
      ledger: ledger(ins, cos, pins, checks),
      route: publicRoute(ins, cos),
      marks: Object.fromEntries(Object.entries(plotMarks(ins, cos, checks)).filter(([, m]) => m === "ok")),
      store: storeKind,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
