import { crewOk } from "@/lib/store";

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  await new Promise((r) => setTimeout(r, 300));
  return crewOk(String(b?.code ?? "")) ? Response.json({ ok: true }) : Response.json({ ok: false }, { status: 401 });
}
