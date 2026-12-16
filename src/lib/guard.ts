import { crewOk, underLimit } from "./store";

// Server-only helpers for the API routes: who is asking, and how often.

// The caller's IP. On Vercel both headers are set by the platform, not the client.
export function ipOf(req: Request) {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || req.headers.get("x-real-ip")?.trim() || "local";
}

export const isCrew = (req: Request) => crewOk(req.headers.get("x-crew-code"));

// Writes per IP: 30 in 10 minutes by default (a camp checks in, stamps, maybe pins: 3 or 4 writes).
// WRITE_LIMIT raises it if a festival network puts many phones behind one address.
const WINDOW = 10 * 60 * 1000;
export async function tooMany(req: Request, bucket = "w", limit = Number(process.env.WRITE_LIMIT) || 30) {
  if (await underLimit(`${bucket}:${ipOf(req)}`, limit, WINDOW)) return null;
  return Response.json({ error: "busy" }, { status: 429, headers: { "retry-after": "600" } });
}

export const crewOnly = () => Response.json({ error: "crew" }, { status: 401, headers: { "cache-control": "no-store" } });
