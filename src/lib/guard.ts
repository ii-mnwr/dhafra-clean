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
const GUESS_WINDOW = 10 * 60 * 1000;
// "crew" for the real crew code, "judge" for the judges' code (JUDGE_CREW_CODE), null otherwise.
export type CrewRole = "crew" | "judge" | null;
export async function crewRole(req: Request): Promise<CrewRole> {
  const code = req.headers.get("x-crew-code");
  if (!code) return null;
  const key = `cg:${ipOf(req)}`;
  const role: CrewRole = crewOk(code) ? "crew" : judgeOk(code) ? "judge" : null;
  if (!role) {
    await underLimit(key, GUESSES, GUESS_WINDOW);
    return null;
  }
  return (await hits(key, GUESS_WINDOW)) <= GUESSES ? role : null;
}
export async function isCrew(req: Request) {
  return (await crewRole(req)) === "crew";
}
// Judges act on demo plots only; the real crew on any plot.
export const crewMay = (role: CrewRole, plot: string | undefined) => role === "crew" || (role === "judge" && isDemo(plot));
// What a crew list shows: judges see demo plots only, the real crew never sees them.
export const crewView = <T extends { plot?: string }>(role: CrewRole, list: T[]) => (role === "judge" ? onlyDemo(list) : notDemo(list));
export const notYours = () => Response.json({ error: "demo" }, { status: 403, headers: { "cache-control": "no-store" } });

// Writes are limited per phone, with a much looser ceiling per network address.
// Each phone sends a random id it made itself (x-device, kept in localStorage; no name, nothing else about it).
// Why both: at the festival many families share one address (festival Wi-Fi, carrier NAT), so a per-IP limit
// alone would refuse honest stamps; a per-phone limit alone could be dodged by sending a new id every time.
// The numbers, per 10 minutes (one camp checks in, stamps and maybe pins: 3 or 4 writes):
//   WRITE_LIMIT_DEVICE = 20 writes per phone id (a request with no id shares one bucket per address);
//   WRITE_LIMIT_IP     = 400 writes per address, about 100 camps behind one NAT at 4 writes each.
// One abuser is stopped at 20 by the phone limit, or at 400 per address if they make up ids.
// A refused write is not lost: the phone keeps it in its outbox and sends it again later (src/lib/outbox.ts).
// WRITE_WINDOW_MS only exists to test the retry quickly on a local build; production uses 10 minutes.
const WINDOW = Number(process.env.WRITE_WINDOW_MS) || 10 * 60 * 1000;
const DEVICE_LIMIT = Number(process.env.WRITE_LIMIT_DEVICE) || 20;
const IP_LIMIT = Number(process.env.WRITE_LIMIT_IP) || 400;

export function deviceOf(req: Request) {
  const id = req.headers.get("x-device")?.trim().toLowerCase() ?? "";
  return /^[a-z0-9]{12,40}$/.test(id) ? id : "none";
}

// Null when the write may go ahead, else a 429 reply. The phone bucket is checked first, so a phone that is
// already over its own limit does not use up the shared address ceiling with its retries.
export async function tooMany(req: Request, bucket = "w", perDevice = DEVICE_LIMIT, perIp = IP_LIMIT) {
  const ip = ipOf(req);
  const ok = (await underLimit(`${bucket}:${ip}:${deviceOf(req)}`, perDevice, WINDOW)) && (await underLimit(`${bucket}:${ip}`, perIp, WINDOW));
  if (ok) return null;
  const left = Math.ceil((WINDOW - (Date.now() % WINDOW)) / 1000);
  return Response.json({ error: "busy" }, { status: 429, headers: { "retry-after": String(left) } });
}

export const crewOnly = () => Response.json({ error: "crew" }, { status: 401, headers: { "cache-control": "no-store" } });
