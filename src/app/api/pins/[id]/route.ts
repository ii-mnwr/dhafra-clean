import { crewOk, deletePin, getPin, savePin } from "@/lib/store";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const b = await req.json().catch(() => null);
  if (!crewOk(req.headers.get("x-crew-code"))) return Response.json({ error: "crew" }, { status: 401 });
  const pin = await getPin(id);
  if (!pin) return Response.json({ error: "missing" }, { status: 404 });
  const status = b?.status === "open" ? "open" : "cleared";
  const next = { ...pin, status, clearedAt: status === "cleared" ? Date.now() : undefined } as typeof pin;
  await savePin(next);
  return Response.json({ pin: next });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!crewOk(req.headers.get("x-crew-code"))) return Response.json({ error: "crew" }, { status: 401 });
  await deletePin(id);
  return Response.json({ ok: true });
}
