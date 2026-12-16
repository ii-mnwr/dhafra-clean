import { addCheckout, listCheckouts, newId, newToken, normPlot, readLatLng, type Checkout } from "@/lib/store";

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
  const loc = readLatLng(b);
  const checkinId = typeof b?.checkinId === "string" && /^[a-z0-9]{4,24}$/.test(b.checkinId) ? b.checkinId : undefined;
  const c: Checkout = {
    id: newId(),
    t: Date.now(),
    plot,
    clean: !!b?.clean,
    token: newToken(),
    ...(loc ?? {}),
    ...(checkinId ? { checkinId } : {}),
  };
  await addCheckout(c);
  return Response.json({ checkout: pub(c), token: c.token }, { status: 201 });
}
