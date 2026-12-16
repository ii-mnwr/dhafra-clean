"use client";
import { seasonOf } from "./season";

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
  checkoutId?: string;
  checkoutToken?: string;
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
