import { crewMay, crewRole } from "@/lib/guard";
import { deleteCheckout, getCheck, listCheckouts } from "@/lib/store";

// Public, for the camper's own pass: whether a crew later checked this visit, and what they found.
// Only the phone that made the stamp holds its id (80 random bits); nothing else about the visit is returned.
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const co = (await listCheckouts()).find((c) => c.id === id);
  if (!co) return Response.json({ error: "missing" }, { status: 404, headers: { "cache-control": "no-store" } });
  const k = await getCheck(id);
  return Response.json({ checked: k ? { clean: k.clean, t: k.t } : null }, { headers: { "cache-control": "no-store" } });
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const role = await crewRole(req);
  const co = role === "judge" ? (await listCheckouts()).find((c) => c.id === id) : null;
  const r = await deleteCheckout(id, req.headers.get("x-undo-token"), role === "crew" || (!!co && crewMay(role, co.plot)));
  if (r === "missing") return Response.json({ error: "missing" }, { status: 404 });
  if (r === "forbidden") return Response.json({ error: "forbidden" }, { status: 403 });
  return Response.json({ ok: true });
}
