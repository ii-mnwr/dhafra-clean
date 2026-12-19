import { Redis } from "@upstash/redis";

import type { PinKind } from "./constants";
import { canonPlot } from "./areas";
import { UNDO_MS } from "./constants";
export { PIN_KINDS, UNDO_MS, type PinKind } from "./constants";
export type Pin = {
  id: string;
  t: number;
  lat?: number;
  lng?: number;
  kind: PinKind;
  note: string;
  plot?: string;
  status: "open" | "cleared";
  clearedAt?: number;
  bags?: number; // bags the crew carried away when they cleared it
  token?: string;
};
export type Checkout = {
  id: string;
  t: number;
  plot: string;
  clean: boolean;
  lat?: number;
  lng?: number;
  token?: string;
  checkinId?: string;
  // Stamped clean less than MIN_STAY after this phone's own check-in. Kept, but not counted as clean.
  early?: boolean;
  // The camp that stamped (a random camp id, never a name or a number). Absent for stamps made without a camp.
  campId?: string;
  // "Clean camp No. N": the order of counted clean stamps this season, issued once by the server when the stamp
  // counted at the moment it was made. Test plots get their own series. Gaps are left by undone stamps.
  serial?: number;
  // A draw code for the pilot reward, given with a counted stamp. Codes only: no name, no number.
  reward?: string;
};
// A camp's arrival at a plot. People is a head count only: no names, no phone numbers.
export type Checkin = {
  id: string;
  t: number;
  plot: string;
  // A head count only, if the camp gave one (the one-tap arrival does not ask first). No names, no numbers.
  people?: number;
  campId?: string;
  lat?: number;
  lng?: number;
  token?: string;
  // Set when a crew went to an unstamped plot and cleared it (counted as not clean), with the bags carried away.
  clearedAt?: number;
  clearedBags?: number;
};

// A crew's own look at a plot after a camp left: clean or not, and how many bags they carried away.
// One check per visit (keyed by the check-out id); a second check replaces the first.
export type Check = {
  checkoutId: string;
  t: number;
  plot: string;
  clean: boolean;
  bags: number;
};

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

// Dev fallback when no database is connected: data lives in this server process only.
const g = globalThis as unknown as { __mc?: { pins: Map<string, Pin>; checkouts: Checkout[]; checkins?: Map<string, Checkin>; checks?: Map<string, Check>; rl?: Map<string, number> } };
const mem = (g.__mc ??= { pins: new Map<string, Pin>(), checkouts: [] as Checkout[] });
mem.checkins ??= new Map<string, Checkin>();
mem.rl ??= new Map<string, number>();
mem.checks ??= new Map<string, Check>();
const memChecks = mem.checks;
const memIn = mem.checkins;
const memRl = mem.rl;

// Redis reads are cached in this server instance for a few seconds, so a festival's worth of records
// (tens of thousands) is read once per poll window, not once per visitor. Any write here clears it.
const CACHE_MS = 4000;
const cache = new Map<string, { at: number; v: unknown }>();
async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.v as T;
  const v = await load();
  cache.set(key, { at: Date.now(), v });
  return v;
}
const dirty = () => cache.clear();

export const storeKind = redis ? "redis" : "memory";
// For lib/camp.ts: the same database (or none) and the dev cache reset.
export const kv = redis;
export const kvDirty = dirty;

// Ids and tokens come from the platform's cryptographic random source, so nobody can guess a pin's or a
// stamp's id from another one (ids are read by public status endpoints such as GET /api/pins/[id]).
function randHex(bytes: number) {
  const a = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function newToken() {
  return randHex(16);
}

// Only real printed plot codes (the register in lib/areas.ts), in their one spelling.
export const normPlot = canonPlot;

// 80 random bits, lowercase hex, 20 characters (the check-out route accepts ids of [a-z0-9]{4,24}).
export function newId() {
  return randHex(10);
}

export async function listPins(): Promise<Pin[]> {
  if (!redis) return [...mem.pins.values()];
  const all = await cached("pins", () => redis.hgetall<Record<string, Pin>>("mc:pins"));
  return all ? Object.values(all) : [];
}

export async function savePin(p: Pin) {
  if (!redis) return void mem.pins.set(p.id, p);
  dirty();
  await redis.hset("mc:pins", { [p.id]: p });
}

export async function getPin(id: string): Promise<Pin | null> {
  if (!redis) return mem.pins.get(id) ?? null;
  return (await redis.hget<Pin>("mc:pins", id)) ?? null;
}

export async function deletePin(id: string) {
  if (!redis) return void mem.pins.delete(id);
  dirty();
  await redis.hdel("mc:pins", id);
}

export async function addCheckout(c: Checkout) {
  if (!redis) return void mem.checkouts.unshift(c);
  dirty();
  await redis.lpush("mc:checkouts", c);
}

export async function deleteCheckout(id: string, token: string | null, crew: boolean) {
  const all = await listCheckouts();
  const c = all.find((x) => x.id === id);
  if (!c) return "missing";
  if (!crew && (!token || c.token !== token || Date.now() - c.t > UNDO_MS)) return "forbidden";
  // A crew check belongs to its visit: it goes with it.
  await deleteCheck(id);
  if (!redis) {
    mem.checkouts = mem.checkouts.filter((x) => x.id !== id);
    return "ok";
  }
  dirty();
  await redis.lrem("mc:checkouts", 1, c);
  return "ok";
}

export async function listCheckouts(): Promise<Checkout[]> {
  if (!redis) return mem.checkouts;
  // Every check-out, newest first. No cap: the season ledger needs them all.
  return (await cached("checkouts", () => redis.lrange<Checkout>("mc:checkouts", 0, -1))) ?? [];
}

export async function listCheckins(): Promise<Checkin[]> {
  if (!redis) return [...memIn.values()];
  const all = await cached("checkins", () => redis.hgetall<Record<string, Checkin>>("mc:checkins"));
  return all ? Object.values(all) : [];
}

export async function getCheckin(id: string): Promise<Checkin | null> {
  if (!redis) return memIn.get(id) ?? null;
  return (await redis.hget<Checkin>("mc:checkins", id)) ?? null;
}

export async function saveCheckin(c: Checkin) {
  if (!redis) return void memIn.set(c.id, c);
  dirty();
  await redis.hset("mc:checkins", { [c.id]: c });
}

export async function deleteCheckin(id: string) {
  if (!redis) return void memIn.delete(id);
  dirty();
  await redis.hdel("mc:checkins", id);
}

export async function listChecks(): Promise<Check[]> {
  if (!redis) return [...memChecks.values()];
  const all = await cached("checks", () => redis.hgetall<Record<string, Check>>("mc:checks"));
  return all ? Object.values(all) : [];
}

export async function getCheck(checkoutId: string): Promise<Check | null> {
  if (!redis) return memChecks.get(checkoutId) ?? null;
  return (await redis.hget<Check>("mc:checks", checkoutId)) ?? null;
}

export async function saveCheck(c: Check) {
  if (!redis) return void memChecks.set(c.checkoutId, c);
  dirty();
  await redis.hset("mc:checks", { [c.checkoutId]: c });
}

export async function deleteCheck(checkoutId: string) {
  if (!redis) return void memChecks.delete(checkoutId);
  dirty();
  await redis.hdel("mc:checks", checkoutId);
}

export function readLatLng(b: { lat?: unknown; lng?: unknown } | null) {
  const lat = Number(b?.lat), lng = Number(b?.lng);
  // Only places inside the Al Dhafra region are kept (a generous box around Liwa and the coast); a point
  // elsewhere is dropped and the plot code alone is used.
  const ok = b?.lat != null && b?.lng != null && Number.isFinite(lat) && Number.isFinite(lng) && lat >= 22.6 && lat <= 24.4 && lng >= 51.4 && lng <= 55.1;
  return ok ? { lat: +lat.toFixed(5), lng: +lng.toFixed(5) } : null;
}

export function crewOk(code: string | null) {
  const want = process.env.CREW_CODE || "dhafra";
  return !!code && code.trim().toLowerCase() === want.toLowerCase();
}

// The judges' crew code (JUDGE_CREW_CODE). Unset means judges' crew sign-in is off. It opens the crew screens
// for the demo plots only (see guard.ts); the real crew code always wins if both are the same.
export function judgeOk(code: string | null) {
  const want = process.env.JUDGE_CREW_CODE?.trim();
  return !!want && !!code && code.trim().toLowerCase() === want.toLowerCase();
}

// Fixed-window counter: true while this key has made no more than `limit` calls in the current window.
// One rule for both stores: Redis INCR with a TTL, or a map in this process.
// How many times a limiter key was hit in the current window, without counting this look.
export async function hits(key: string, windowMs: number) {
  const k = `mc:rl:${key}:${Math.floor(Date.now() / windowMs)}`;
  if (!redis) return memRl.get(k) ?? 0;
  return Number(await redis.get(k)) || 0;
}
export async function underLimit(key: string, limit: number, windowMs: number) {
  const w = Math.floor(Date.now() / windowMs);
  const k = `mc:rl:${key}:${w}`;
  if (!redis) {
    for (const old of memRl.keys()) if (!old.endsWith(`:${w}`)) memRl.delete(old);
    const n = (memRl.get(k) ?? 0) + 1;
    memRl.set(k, n);
    return n <= limit;
  }
  const n = await redis.incr(k);
  if (n === 1) await redis.expire(k, Math.ceil(windowMs / 1000));
  return n <= limit;
}
