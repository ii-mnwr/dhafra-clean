import { crewMay, crewRole, notYours } from "@/lib/guard";
import { deleteCheckin, getCheckin, saveCheckin, UNDO_MS } from "@/lib/store";

type Ctx = { params: Promise<{ id: string }> };

// Crew only: mark an unstamped plot as cleared by a crew (with the bags carried away), or reopen it.
export async function PATCH(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const role = await crewRole(req);
  if (!role) return Response.json({ error: "crew" }, { status: 401 });
  const c = await getCheckin(id);
  if (!c) return Response.json({ error: "missing" }, { status: 404 });
  if (!crewMay(role, c.plot)) return notYours();
  const b = await req.json().catch(() => null);
  const open = b?.cleared === false;
  const next = { ...c, clearedAt: open ? undefined : Date.now(), clearedBags: open ? undefined : Math.max(0, Math.min(20, Math.round(Number(b?.bags) || 0))) };
  await saveCheckin(next);
  const { token: _t, ...out } = next;
  return Response.json({ checkin: out });
}

// The camper can take a check-in back within 30 minutes; crews can remove any (mistakes, spam).
export async function DELETE(req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const c = await getCheckin(id);
  if (!c) return Response.json({ error: "missing" }, { status: 404 });
  const crew = crewMay(await crewRole(req), c.plot);
  const own = !!c.token && req.headers.get("x-undo-token") === c.token && Date.now() - c.t < UNDO_MS;
  if (!crew && !own) return Response.json({ error: "forbidden" }, { status: 403 });
  await deleteCheckin(id);
  return Response.json({ ok: true });
}
