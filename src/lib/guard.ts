import { crewOk, hits, judgeOk, underLimit } from "./store";
import { isDemo, notDemo, onlyDemo } from "./areas";

// Server-only helpers for the API routes: who is asking, and how often.

// The caller's IP. On Vercel both headers are set by the platform, not the client.
export function ipOf(req: Request) {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip")?.trim() || "local";
}

// Is this a crew? A wrong code counts against the caller's IP: after 20 wrong codes in 10 minutes even the
// right one is refused until the window passes, so the code cannot be guessed through any endpoint.
const GUESSES = 20;
// "crew" for the real crew code, "judge" for the judges' code (JUDGE_CREW_CODE), null otherwise.
export type CrewRole = "crew" | "judge" | null;
export async function crewRole(req: Request): Promise<CrewRole> {
  const code = req.headers.get("x-crew-code");
  if (!code) return null;
  const key = `cg:${ipOf(req)}`;
  const role: CrewRole = crewOk(code) ? "crew" : judgeOk(code) ? "judge" : null;
  if (!role) {
    await underLimit(key, GUESSES, WINDOW);
    return null;
  }
  return (await hits(key, WINDOW)) <= GUESSES ? role : null;
}
export async function isCrew(req: Request) {
  return (await crewRole(req)) === "crew";
}
// Judges act on demo plots only; the real crew on any plot.
export const crewMay = (role: CrewRole, plot: string | undefined) => role === "crew" || (role === "judge" && isDemo(plot));
// What a crew list shows: judges see demo plots only, the real crew never sees them.
export const crewView = <T extends { plot?: string }>(role: CrewRole, list: T[]) => (role === "judge" ? onlyDemo(list) : notDemo(list));
export const notYours = () => Response.json({ error: "demo" }, { status: 403, headers: { "cache-control": "no-store" } });

// Writes per IP: 30 in 10 minutes by default (a camp checks in, stamps, maybe pins: 3 or 4 writes).
// WRITE_LIMIT raises it if a festival network puts many phones behind one address.
const WINDOW = 10 * 60 * 1000;
export async function tooMany(req: Request, bucket = "w", limit = Number(process.env.WRITE_LIMIT) || 30) {
  if (await underLimit(`${bucket}:${ipOf(req)}`, limit, WINDOW)) return null;
  return Response.json({ error: "busy" }, { status: 429, headers: { "retry-after": "600" } });
}

export const crewOnly = () => Response.json({ error: "crew" }, { status: 401, headers: { "cache-control": "no-store" } });
