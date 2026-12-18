import { crewOk, judgeOk } from "@/lib/store";
import { tooMany } from "@/lib/guard";

export async function POST(req: Request) {
  // Ten tries per address in ten minutes: enough for typos, too few to guess the code.
  const limited = await tooMany(req, "crew", 10, 10);
  if (limited) return limited;
  const b = await req.json().catch(() => null);
  await new Promise((r) => setTimeout(r, 300));
  const code = String(b?.code ?? "");
  // The judges' code (if set) signs in to the demo plots only; the reply says so, so the page can show it.
  if (crewOk(code)) return Response.json({ ok: true });
  if (judgeOk(code)) return Response.json({ ok: true, judge: true });
  return Response.json({ ok: false }, { status: 401 });
}
