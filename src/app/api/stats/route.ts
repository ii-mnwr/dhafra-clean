import { listCheckouts, listPins, storeKind } from "@/lib/store";

export async function GET() {
  const [pins, cos] = await Promise.all([listPins(), listCheckouts()]);
  const latest = new Map<string, boolean>();
  for (const c of [...cos].reverse()) latest.set(c.plot, c.clean);
  const plots = latest.size;
  const cleanPlots = [...latest.values()].filter(Boolean).length;
  return Response.json(
    {
      plots,
      cleanPlots,
      checkouts: cos.length,
      pinsOpen: pins.filter((p) => p.status === "open").length,
      pinsCleared: pins.filter((p) => p.status === "cleared").length,
      store: storeKind,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
