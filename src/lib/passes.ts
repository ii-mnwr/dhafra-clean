"use client";
import { seasonOf } from "./season";
import { dropQueued } from "./outbox";

// The plot pass lives on the phone only. Our server keeps the check-in and the stamp, never a name.
export type Pass = {
  id: string; // local id
  plot: string;
  season: number;
  people?: number;
  inAt?: number;
  checkinId?: string;
  checkinToken?: string;
  outAt?: number;
  clean?: boolean; // true: stamped clean. false: checked out with something left for the crew.
  early?: boolean; // stamped within minutes of arriving: kept, not counted as clean
  checkoutId?: string;
  checkoutToken?: string;
  // Stamped with no signal (or a busy network): saved on this phone, waiting in the outbox to be sent.
  pending?: boolean;
  // The same for the check-in: no checkinId yet; the outbox fills it in when the check-in goes out.
  inPending?: boolean;
  // Where the phone was at check-in or at the stamp, if the camper allowed it. Stays on this phone; it only
  // places the plot on the Done screen's map.
  at?: { lat: number; lng: number };
  // "Clean camp No. N" and the pilot draw code, as the server issued them with a counted stamp.
  serial?: number;
  reward?: string;
  // Opened from a link the camp sent itself (WhatsApp): made on another phone.
  restored?: boolean;
};

const KEY = "mc-passes";
const OPEN_FOR = 7 * 86400 * 1000;

export function readPasses(): Pass[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((p) => p && typeof p.plot === "string") : [];
  } catch {
    return [];
  }
}

function write(list: Pass[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 60)));
}

export function savePass(p: Pass) {
  const list = readPasses().filter((x) => x.id !== p.id);
  write([p, ...list]);
}

export function removePass(id: string) {
  write(readPasses().filter((x) => x.id !== id));
}

export function getPass(id: string) {
  return readPasses().find((p) => p.id === id) ?? null;
}

// A pass that was checked in on this phone and not yet stamped, within a week.
export function openPassFor(plot: string, now = Date.now()) {
  return readPasses().find((p) => p.plot === plot && p.inAt && !p.outAt && now - p.inAt < OPEN_FOR) ?? null;
}

// Seasons this phone stamped this plot clean, oldest first. Never invented: only real stamps count.
export function cleanSeasons(plot: string, except?: string) {
  const s = new Set<number>();
  for (const p of readPasses()) if (p.plot === plot && p.clean && p.outAt && p.id !== except) s.add(p.season);
  return [...s].sort((a, b) => a - b);
}

export function newPass(plot: string, now = Date.now()): Pass {
  return { id: now.toString(36) + Math.random().toString(36).slice(2, 6), plot, season: seasonOf(now) };
}

// Take a stamp back (within 30 minutes): the server forgets the check-out, and the pass on this phone
// goes back to open (or away, if the camp never checked in). Returns the pass as it now is, or false.
export async function undoStamp(p: Pass): Promise<Pass | null | false> {
  if (p.pending) {
    // Never sent: take it out of the outbox; if it went out meanwhile, undo it on the server as usual.
    if (!dropQueued(p.id, "/api/checkouts")) {
      const now = getPass(p.id);
      if (now && !now.pending) return undoStamp(now);
    }
  } else {
    if (!p.checkoutId) return false;
    const r = await fetch(`/api/checkouts/${p.checkoutId}`, { method: "DELETE", headers: { "x-undo-token": p.checkoutToken ?? "" } }).catch(() => null);
    if (!r || (!r.ok && r.status !== 404)) return false;
  }
  if (!p.inAt) {
    removePass(p.id);
    return null;
  }
  const open: Pass = { ...p, outAt: undefined, clean: undefined, early: undefined, checkoutId: undefined, checkoutToken: undefined, pending: undefined, serial: undefined, reward: undefined };
  savePass(open);
  return open;
}

// Take a check-in back. One still waiting in the outbox is just dropped (with anything queued after it for this
// pass); one already sent is deleted on the server with its undo token. True when the pass is gone.
export async function undoCheckin(p: Pass) {
  if (p.inPending && dropQueued(p.id)) {
    removePass(p.id);
    return true;
  }
  const now = getPass(p.id) ?? p;
  if (!now.checkinId) return false;
  const r = await fetch(`/api/checkins/${now.checkinId}`, { method: "DELETE", headers: { "x-undo-token": now.checkinToken ?? "" } }).catch(() => null);
  if (!r || (!r.ok && r.status !== 404)) return false;
  removePass(p.id);
  return true;
}
