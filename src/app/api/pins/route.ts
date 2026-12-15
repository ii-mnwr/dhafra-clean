import { listPins, newId, newToken, normPlot, savePin, type Pin, type PinKind } from "@/lib/store";

const KINDS: PinKind[] = ["bags", "plastic", "fire", "glass", "bulky", "other"];
const pub = ({ token: _t, ...p }: Pin) => p;

export async function GET() {
  const pins = await listPins();
  pins.sort((a, b) => b.t - a.t);
  return Response.json({ pins: pins.map(pub) }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const plot = b?.plot ? normPlot(b.plot) : null;
  const lat = Number(b?.lat), lng = Number(b?.lng);
  const has = b?.lat != null && b?.lng != null && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  if (!has && !plot) return Response.json({ error: "location" }, { status: 400 });
  const kind: PinKind = KINDS.includes(b?.kind) ? b.kind : "other";
  const pin: Pin = {
    id: newId(),
    t: Date.now(),
    ...(has ? { lat: +lat.toFixed(6), lng: +lng.toFixed(6) } : {}),
    kind,
    note: String(b?.note ?? "").slice(0, 200),
    ...(plot ? { plot } : {}),
    status: "open",
    token: newToken(),
  };
  await savePin(pin);
  return Response.json({ pin: pub(pin), token: pin.token }, { status: 201 });
}
