import { listPins, newId, newToken, normPlot, PIN_KINDS, readLatLng, savePin, type Pin, type PinKind } from "@/lib/store";
const pub = ({ token: _t, ...p }: Pin) => p;

export async function GET() {
  const pins = await listPins();
  pins.sort((a, b) => b.t - a.t);
  return Response.json({ pins: pins.map(pub) }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const plot = b?.plot ? normPlot(b.plot) : null;
  const loc = readLatLng(b);
  if (!loc && !plot) return Response.json({ error: "location" }, { status: 400 });
  const kind: PinKind = [...PIN_KINDS, "plastic", "bulky", "other"].includes(b?.kind) ? b.kind : "other";
  const pin: Pin = {
    id: newId(),
    t: Date.now(),
    ...(loc ?? {}),
    kind,
    note: String(b?.note ?? "").slice(0, 200),
    ...(plot ? { plot } : {}),
    status: "open",
    token: newToken(),
  };
  await savePin(pin);
  return Response.json({ pin: pub(pin), token: pin.token }, { status: 201 });
}
