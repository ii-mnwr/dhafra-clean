import { crewOk, deleteCheckout } from "@/lib/store";

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const r = await deleteCheckout(id, req.headers.get("x-undo-token"), crewOk(req.headers.get("x-crew-code")));
  if (r === "missing") return Response.json({ error: "missing" }, { status: 404 });
  if (r === "forbidden") return Response.json({ error: "forbidden" }, { status: 403 });
  return Response.json({ ok: true });
}
