import { deleteCheck, getCheck, listCheckouts } from "@/lib/store";
import { crewCheckChanged } from "@/lib/camp";
import { crewMay, crewOnly, crewRole, notYours } from "@/lib/guard";

// Crew only: take a check back (a wrong tap). The visit goes back to the camper's own word.
export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const role = await crewRole(req);
  if (!role) return crewOnly();
  const { id } = await ctx.params;
  const k = await getCheck(id);
  if (!k) return Response.json({ error: "missing" }, { status: 404 });
  if (!crewMay(role, k.plot)) return notYours();
  await deleteCheck(id);
  const co = (await listCheckouts()).find((c) => c.id === id);
  if (co && !k.clean) await crewCheckChanged(co, false);
  return Response.json({ ok: true });
}
