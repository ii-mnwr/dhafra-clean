import { listCheckins, listCheckouts, listPins, storeKind } from "@/lib/store";
import { ledger } from "@/lib/season";

export async function GET() {
  const [pins, cos, ins] = await Promise.all([listPins(), listCheckouts(), listCheckins()]);
  const latest = new Map<string, boolean>();
  for (const c of [...cos].reverse()) latest.set(c.plot, c.clean);
  return Response.json(
    {
      plots: latest.size,
      cleanPlots: [...latest.values()].filter(Boolean).length,
      checkouts: cos.length,
      checkins: ins.length,
      pinsOpen: pins.filter((p) => p.status === "open").length,
      pinsCleared: pins.filter((p) => p.status === "cleared").length,
      ledger: ledger(ins, cos, pins),
      store: storeKind,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
