import { crewOk, deleteCheckin, getCheckin, saveCheckin, UNDO_MS } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

// Crew only: mark an unstamped plot as walked and clean, or reopen it.
export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  if (!crewOk(req.headers.get("x-crew-code"))) return Response.json({ error: "crew" }, { status: 401 });
  const c = await getCheckin(id);
  if (!c) return Response.json({ error: "missing" }, { status: 404 });
  const b = await req.json().catch(() => null);
  const next = { ...c, clearedAt: b?.cleared === false ? undefined : Date.now() };
  await saveCheckin(next);
  const { token: _t, ...out } = next;
  return Response.json({ checkin: out });
}

// The camper can take a check-in back within 30 minutes; crews can remove any (mistakes, spam).
export async function DELETE(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const c = await getCheckin(id);
  if (!c) return Response.json({ error: "missing" }, { status: 404 });
  const crew = crewOk(req.headers.get("x-crew-code"));
  const own = !!c.token && req.headers.get("x-undo-token") === c.token && Date.now() - c.t < UNDO_MS;
  if (!crew && !own) return Response.json({ error: "forbidden" }, { status: 403 });
  await deleteCheckin(id);
  return Response.json({ ok: true });
}
