import { crewOk } from "@/lib/store";
import { tooMany } from "@/lib/guard";

export async function POST(req: Request) {
  // Ten tries per address in ten minutes: enough for typos, too few to guess the code.
  const limited = await tooMany(req, "crew", 10, 10);
  if (limited) return limited;
  const b = await req.json().catch(() => null);
  await new Promise((r) => setTimeout(r, 300));
  return crewOk(String(b?.code ?? "")) ? Response.json({ ok: true }) : Response.json({ ok: false }, { status: 401 });
}
