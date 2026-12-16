import { listCheckins, listCheckouts, listChecks, listPins, storeKind } from "@/lib/store";
import { ledger, publicRoute } from "@/lib/season";

// Public: counts only, plus the plot codes on the morning route. No places of people, no head counts.
export async function GET() {
  const [pins, cos, ins, checks] = await Promise.all([listPins(), listCheckouts(), listCheckins(), listChecks()]);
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
      store: storeKind,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
