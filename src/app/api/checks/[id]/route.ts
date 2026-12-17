import { deleteCheck, getCheck } from "@/lib/store";
import { crewOnly, isCrew } from "@/lib/guard";

// Crew only: take a check back (a wrong tap). The visit goes back to the camper's own word.
export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isCrew(req))) return crewOnly();
  const { id } = await ctx.params;
  if (!(await getCheck(id))) return Response.json({ error: "missing" }, { status: 404 });
  await deleteCheck(id);
  return Response.json({ ok: true });
}
