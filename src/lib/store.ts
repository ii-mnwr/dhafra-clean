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
};
// A camp's arrival at a plot. People is a head count only: no names, no phone numbers.
export type Checkin = {
  id: string;
  t: number;
  plot: string;
  people: number;
  lat?: number;
  lng?: number;
  token?: string;
  // Set when a crew walked the plot and found it clean although nobody stamped it.
  clearedAt?: number;
};

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

// Dev fallback when no database is connected: data lives in this server process only.
const g = globalThis as unknown as { __mc?: { pins: Map<string, Pin>; checkouts: Checkout[]; checkins?: Map<string, Checkin>; rl?: Map<string, number> } };
const mem = (g.__mc ??= { pins: new Map<string, Pin>(), checkouts: [] as Checkout[] });
mem.checkins ??= new Map<string, Checkin>();
mem.rl ??= new Map<string, number>();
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

export function newToken() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

// Only real printed plot codes (the register in lib/areas.ts), in their one spelling.
export const normPlot = canonPlot;

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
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


export function readLatLng(b: { lat?: unknown; lng?: unknown } | null) {
  const lat = Number(b?.lat), lng = Number(b?.lng);
  const ok = b?.lat != null && b?.lng != null && Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  return ok ? { lat: +lat.toFixed(5), lng: +lng.toFixed(5) } : null;
}

export function crewOk(code: string | null) {
  const want = process.env.CREW_CODE || "dhafra";
  return !!code && code.trim().toLowerCase() === want.toLowerCase();
}

// Fixed-window counter: true while this key has made no more than `limit` calls in the current window.
// One rule for both stores: Redis INCR with a TTL, or a map in this process.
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
