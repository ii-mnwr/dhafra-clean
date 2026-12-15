import { addCheckout, listCheckouts, newId, newToken, normPlot, type Checkout } from "@/lib/store";

const pub = ({ token: _t, ...c }: Checkout) => c;

export async function GET(req: Request) {
  const plot = normPlot(new URL(req.url).searchParams.get("plot"));
  let list = await listCheckouts();
  if (plot) list = list.filter((c) => c.plot === plot).slice(0, 5);
  return Response.json({ checkouts: list.map(pub) }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const plot = normPlot(b?.plot);
  if (!plot) return Response.json({ error: "plot" }, { status: 400 });
  const lat = Number(b?.lat), lng = Number(b?.lng);
  const has = b?.lat != null && b?.lng != null && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  const c: Checkout = {
    id: newId(),
    t: Date.now(),
    plot,
    clean: !!b?.clean,
    token: newToken(),
    ...(has ? { lat: +lat.toFixed(6), lng: +lng.toFixed(6) } : {}),
  };
  await addCheckout(c);
  return Response.json({ checkout: pub(c), token: c.token }, { status: 201 });
}
