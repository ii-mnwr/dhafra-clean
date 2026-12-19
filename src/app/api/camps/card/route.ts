import { campByInvite, cardView } from "@/lib/camp";

// Public, for a share link (?from=code): the inviting camp's card. The code is random, not the camp's id or number.
export async function GET(req: Request) {
  const code = (new URL(req.url).searchParams.get("from") ?? "").toLowerCase();
  const c = await campByInvite(code);
  if (!c) return Response.json({ error: "missing" }, { status: 404, headers: { "cache-control": "no-store" } });
  return Response.json({ card: await cardView(c) }, { headers: { "cache-control": "no-store" } });
}
