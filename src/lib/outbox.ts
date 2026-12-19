"use client";
import { send, type Checkin, type Checkout, type Pin } from "./api";
import { getPass, savePass } from "./passes";
import { addMyPin } from "./mypins";
import type { PinKind } from "./constants";

// Check-ins, stamps and pins that could not be sent wait here, on the phone: with no signal, or when the network
// was busy (the server's write limit said "try later"). They go out on the "online" event, the next visit, or a
// retry every minute, in the order they were made. Each keeps the time it was made.
type Item = { id: string; url: "/api/checkins" | "/api/checkouts" | "/api/pins"; body: Record<string, unknown>; passId?: string };
const KEY = "mc-outbox";
export const OUTBOX_EVENT = "mc-outbox";

function read(): Item[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function write(list: Item[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(-40)));
  window.dispatchEvent(new Event(OUTBOX_EVENT));
}

// The phone's time for a stamp or pin made offline (called from event handlers).
export const clock = () => Date.now();

export function queue(url: Item["url"], body: Record<string, unknown>, passId?: string) {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  write([...read(), { id, url, body: { ...body, at: Date.now() }, passId }]);
  return id;
}

export function pendingCount() {
  return typeof localStorage === "undefined" ? 0 : read().length;
}

// Take what was never sent for a pass back out of the outbox (only its stamp, when url is given).
// False if nothing was there any more.
export function dropQueued(passId: string, url?: Item["url"]) {
  const list = read();
  const next = list.filter((i) => i.passId !== passId || (url !== undefined && i.url !== url));
  if (next.length === list.length) return false;
  write(next);
  return true;
}

let running = false;
export async function flush() {
  if (running || typeof localStorage === "undefined") return;
  running = true;
  try {
    for (const item of read()) {
      // A stamp queued behind its own check-in links to it once the check-in has gone out (it comes first).
      const before = item.passId ? getPass(item.passId) : null;
      const body = item.url === "/api/checkouts" && !item.body.checkinId && before?.checkinId ? { ...item.body, checkinId: before.checkinId } : item.body;
      const r = await send<{ checkin?: Checkin; checkout?: Checkout; pin?: Pin; token: string }>(item.url, body);
      if (!r.ok && r.why !== "refused") break; // still no signal, or the network is busy: try later, in order
      const p = item.passId ? getPass(item.passId) : null;
      if (item.url === "/api/checkins") {
        // The check-in is on the ledger now: the pass gets its id and undo token (or just stops waiting if refused).
        const ci = r.ok ? r.data.checkin : undefined;
        if (p) savePass(ci && r.ok ? { ...p, inPending: undefined, inAt: ci.t, checkinId: ci.id, checkinToken: r.data.token } : { ...p, inPending: undefined });
        write(read().filter((i) => i.id !== item.id));
        continue;
      }
      // A pin sent late is remembered like any other, so its status comes back to this phone.
      if (r.ok && r.data.pin) addMyPin({ id: r.data.pin.id, t: r.data.pin.t, kind: r.data.pin.kind as PinKind, plot: r.data.pin.plot });
      // The pass takes what the server holds: a stamp sent late can still be early (kept, not counted), and a
      // retry of a stamp that already arrived comes back as that first stamp.
      const co = r.ok ? r.data.checkout : undefined;
      if (p) savePass(co ? { ...p, pending: undefined, outAt: co.t, clean: co.clean && !co.early, early: (co.clean && co.early) || undefined, checkoutId: co.id, checkoutToken: r.ok ? r.data.token : undefined, serial: co.serial, reward: co.reward } : { ...p, pending: undefined });
      write(read().filter((i) => i.id !== item.id));
    }
  } finally {
    running = false;
  }
}

// Mounted once for the whole app (in Providers).
export function startOutbox() {
  const go = () => void flush();
  go();
  window.addEventListener("online", go);
  const id = setInterval(() => { if (read().length) go(); }, 60000);
  return () => { window.removeEventListener("online", go); clearInterval(id); };
}
