import { addCheckout, listCheckouts, newId, type Checkout } from "@/lib/store";

export async function GET() {
  return Response.json({ checkouts: await listCheckouts() }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const plot = String(b?.plot ?? "").trim().toUpperCase().slice(0, 16);
  if (!/^[A-Z0-9-]{2,16}$/.test(plot)) return Response.json({ error: "plot" }, { status: 400 });
  const lat = Number(b?.lat), lng = Number(b?.lng);
  const has = Number.isFinite(lat) && Number.isFinite(lng) && b?.lat != null;
  const c: Checkout = {
    id: newId(),
    t: Date.now(),
    plot,
    clean: !!b?.clean,
    ...(has ? { lat: +lat.toFixed(6), lng: +lng.toFixed(6) } : {}),
  };
  await addCheckout(c);
  return Response.json({ checkout: c }, { status: 201 });
}
