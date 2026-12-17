import { crewOk, hits, underLimit } from "./store";

// Server-only helpers for the API routes: who is asking, and how often.

// The caller's IP. On Vercel both headers are set by the platform, not the client.
export function ipOf(req: Request) {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip")?.trim() || "local";
}

// Is this a crew? A wrong code counts against the caller's IP: after 20 wrong codes in 10 minutes even the
// right one is refused until the window passes, so the code cannot be guessed through any endpoint.
const GUESSES = 20;
export async function isCrew(req: Request) {
  const code = req.headers.get("x-crew-code");
  if (!code) return false;
  const key = `cg:${ipOf(req)}`;
  if (!crewOk(code)) {
    await underLimit(key, GUESSES, WINDOW);
    return false;
  }
  return (await hits(key, WINDOW)) <= GUESSES;
}

// Writes per IP: 30 in 10 minutes by default (a camp checks in, stamps, maybe pins: 3 or 4 writes).
// WRITE_LIMIT raises it if a festival network puts many phones behind one address.
const WINDOW = 10 * 60 * 1000;
export async function tooMany(req: Request, bucket = "w", limit = Number(process.env.WRITE_LIMIT) || 30) {
  if (await underLimit(`${bucket}:${ipOf(req)}`, limit, WINDOW)) return null;
  return Response.json({ error: "busy" }, { status: 429, headers: { "retry-after": "600" } });
}

export const crewOnly = () => Response.json({ error: "crew" }, { status: 401, headers: { "cache-control": "no-store" } });
