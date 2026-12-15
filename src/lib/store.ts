import { Redis } from "@upstash/redis";

export type PinKind = "bags" | "plastic" | "fire" | "glass" | "bulky" | "other";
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
};

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;

// Dev fallback when no database is connected: data lives in this server process only.
const g = globalThis as unknown as { __mc?: { pins: Map<string, Pin>; checkouts: Checkout[] } };
const mem = (g.__mc ??= { pins: new Map<string, Pin>(), checkouts: [] as Checkout[] });

export const storeKind = redis ? "redis" : "memory";

export function newToken() {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

export function normPlot(v: unknown) {
  const p = String(v ?? "").trim().toUpperCase();
  return /^[A-Z0-9]{1,6}-?[A-Z0-9]{1,8}$/.test(p) && p.length <= 16 ? p : null;
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export async function listPins(): Promise<Pin[]> {
  if (!redis) return [...mem.pins.values()];
  const all = await redis.hgetall<Record<string, Pin>>("mc:pins");
  return all ? Object.values(all) : [];
}

export async function savePin(p: Pin) {
  if (!redis) return void mem.pins.set(p.id, p);
  await redis.hset("mc:pins", { [p.id]: p });
}

export async function getPin(id: string): Promise<Pin | null> {
  if (!redis) return mem.pins.get(id) ?? null;
  return (await redis.hget<Pin>("mc:pins", id)) ?? null;
}

export async function deletePin(id: string) {
  if (!redis) return void mem.pins.delete(id);
  await redis.hdel("mc:pins", id);
}

export async function addCheckout(c: Checkout) {
  if (!redis) return void mem.checkouts.unshift(c);
  await redis.lpush("mc:checkouts", c);
  await redis.ltrim("mc:checkouts", 0, 4999);
}

export async function deleteCheckout(id: string, token: string | null, crew: boolean) {
  const all = await listCheckouts();
  const c = all.find((x) => x.id === id);
  if (!c) return "missing";
  if (!crew && (!token || c.token !== token || Date.now() - c.t > 30 * 60 * 1000)) return "forbidden";
  if (!redis) {
    mem.checkouts = mem.checkouts.filter((x) => x.id !== id);
    return "ok";
  }
  await redis.lrem("mc:checkouts", 1, c);
  return "ok";
}

export async function listCheckouts(): Promise<Checkout[]> {
  if (!redis) return mem.checkouts;
  return (await redis.lrange<Checkout>("mc:checkouts", 0, 4999)) ?? [];
}

export function crewOk(code: string | null) {
  const want = process.env.CREW_CODE || "dhafra";
  return !!code && code.trim().toLowerCase() === want.toLowerCase();
}
