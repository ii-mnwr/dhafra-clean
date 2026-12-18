import { crewMay, crewRole, notYours } from "@/lib/guard";
import { deletePin, getPin, savePin } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

// Public, for the phone that sent the pin: is it still open, and when did a crew collect it.
// Nothing else (no place, no note, no kind). Pin ids are 80 random bits, held only by the sender's phone.
export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const pin = await getPin(id);
  if (!pin) return Response.json({ error: "missing" }, { status: 404, headers: { "cache-control": "no-store" } });
  return Response.json({ status: pin.status, clearedAt: pin.clearedAt ?? null }, { headers: { "cache-control": "no-store" } });
}

export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const b = await req.json().catch(() => null);
  const role = await crewRole(req);
  if (!role) return Response.json({ error: "crew" }, { status: 401 });
  const pin = await getPin(id);
  if (!pin) return Response.json({ error: "missing" }, { status: 404 });
  if (!crewMay(role, pin.plot)) return notYours();
  const status = b?.status === "open" ? "open" : "cleared";
  const next = { ...pin, status, clearedAt: status === "cleared" ? Date.now() : undefined, bags: status === "cleared" ? Math.max(0, Math.min(20, Math.round(Number(b?.bags) || 0))) : undefined } as typeof pin;
  await savePin(next);
  const { token: _t, ...out } = next;
  return Response.json({ pin: out });
}

// Crews can remove any pin. The person who sent a pin can take it back within 30 minutes.
export async function DELETE(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const pin = await getPin(id);
  if (!pin) return Response.json({ error: "missing" }, { status: 404 });
  const crew = crewMay(await crewRole(req), pin.plot);
  const own = !!pin.token && req.headers.get("x-undo-token") === pin.token && Date.now() - pin.t < 30 * 60 * 1000;
  if (!crew && !own) return Response.json({ error: "crew" }, { status: 401 });
  await deletePin(id);
  return Response.json({ ok: true });
}
