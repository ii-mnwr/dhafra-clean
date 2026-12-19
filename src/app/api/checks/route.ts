import { listCheckouts, saveCheck, type Check } from "@/lib/store";
import { crewMay, crewOnly, crewRole, notYours } from "@/lib/guard";
import { crewCheckChanged } from "@/lib/camp";

// Crew only: a crew walks a plot after the camp left and records what they found, and the bags they carried
// away (0–20). This is what makes the clean rate more than the camper's word: the ledger counts a crew's
// verdict over the camper's stamp.
export async function POST(req: Request) {
  const role = await crewRole(req);
  if (!role) return crewOnly();
  const b = await req.json().catch(() => null);
  const id = typeof b?.checkoutId === "string" ? b.checkoutId : "";
  const co = id ? (await listCheckouts()).find((c) => c.id === id) : null;
  if (!co) return Response.json({ error: "missing" }, { status: 404 });
  if (!crewMay(role, co.plot)) return notYours();
  if (typeof b?.clean !== "boolean") return Response.json({ error: "clean" }, { status: 400 });
  const bags = Math.round(Number(b?.bags ?? 0));
  if (!Number.isFinite(bags) || bags < 0 || bags > 20) return Response.json({ error: "bags" }, { status: 400 });
  const check: Check = { checkoutId: co.id, t: Date.now(), plot: co.plot, clean: b.clean, bags };
  await saveCheck(check);
  // "Not clean" takes back the invite credit this stamp gave (and "clean" gives it back).
  await crewCheckChanged(co, !check.clean);
  return Response.json({ check }, { status: 201 });
}
