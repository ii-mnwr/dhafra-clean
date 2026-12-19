import { campFromReq, deleteCamp, editCamp, nowOf, openCamp, ownView } from "@/lib/camp";
import { tooMany } from "@/lib/guard";

const nostore = { "cache-control": "no-store" };
const bad = (error: string, status = 400) => Response.json({ error }, { status, headers: nostore });

// A camp is opened from the arrival screen: a name (optional), a head count (optional), "show our name on
// tonight's wall" (off unless ticked), a UAE mobile number (optional, only when CAMP_SALT is set; never stored,
// only its keyed hash), and the invite code the camp arrived with. The reply carries the camp's id and token for
// this phone, never the number or its hash.
export async function POST(req: Request) {
  // Opening by number is limited harder than other writes, so numbers cannot be tried in bulk.
  const limited = await tooMany(req, "camp", 10, 300);
  if (limited) return limited;
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return bad("body");
  if (typeof b.name === "string" && b.name.length > 200) return bad("name");
  if (b.phone != null && (typeof b.phone !== "string" || b.phone.length > 40)) return bad("phone");
  const r = await openCamp(b, nowOf(req));
  if ("error" in r) return bad(r.error!);
  return Response.json({ camp: await ownView(r.camp), token: r.camp.token, returning: r.returning }, { status: r.returning ? 200 : 201, headers: nostore });
}

export async function GET(req: Request) {
  const c = await campFromReq(req);
  if (!c) return bad("camp", 404);
  return Response.json({ camp: await ownView(c) }, { headers: nostore });
}

export async function PATCH(req: Request) {
  const limited = await tooMany(req, "campedit", 30, 600);
  if (limited) return limited;
  const c = await campFromReq(req);
  if (!c) return bad("camp", 404);
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== "object") return bad("body");
  if (typeof b.name === "string" && b.name.length > 200) return bad("name");
  if (b.phone != null && (typeof b.phone !== "string" || b.phone.length > 40)) return bad("phone");
  const r = await editCamp(c, b);
  if ("error" in r) return bad(r.error!, r.error === "taken" ? 409 : 400);
  return Response.json({ camp: await ownView(r.camp) }, { headers: nostore });
}

// The family removes its camp: the name, the number's key and the invite code leave the server.
export async function DELETE(req: Request) {
  const c = await campFromReq(req);
  if (!c) return bad("camp", 404);
  await deleteCamp(c);
  return Response.json({ ok: true }, { headers: nostore });
}
