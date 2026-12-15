import { listPins, newId, savePin, type Pin, type PinKind } from "@/lib/store";

const KINDS: PinKind[] = ["bags", "plastic", "fire", "glass", "bulky", "other"];

export async function GET() {
  const pins = await listPins();
  pins.sort((a, b) => b.t - a.t);
  return Response.json({ pins }, { headers: { "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  const lat = Number(b?.lat), lng = Number(b?.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
    return Response.json({ error: "location" }, { status: 400 });
  const kind: PinKind = KINDS.includes(b?.kind) ? b.kind : "other";
  const pin: Pin = {
    id: newId(),
    t: Date.now(),
    lat: +lat.toFixed(6),
    lng: +lng.toFixed(6),
    kind,
    note: String(b?.note ?? "").slice(0, 200),
    plot: b?.plot ? String(b.plot).slice(0, 16) : undefined,
    status: "open",
  };
  await savePin(pin);
  return Response.json({ pin }, { status: 201 });
}
