"use client";
import { useCallback, useEffect, useState } from "react";
import type { Checkin, Checkout, Pin } from "./store";
import type { Ledger, PlotMark } from "./season";

export type Stats = {
  plots: number;
  cleanPlots: number;
  checkouts: number;
  checkins: number;
  pinsOpen: number;
  pinsCleared: number;
  ledger: Ledger;
  route: { plot: string; t: number }[]; // the morning route as plot codes only (public)
  marks: Record<string, PlotMark>; // this season's sweep: only plots left as found ("ok"); occupied plots are not public
  store: string;
};

// Poll a JSON endpoint. Pass `crew` for crew-only data: the saved crew code is sent as x-crew-code,
// and nothing is fetched (and nothing shown) while it is empty.
export function usePoll<T>(url: string, ms = 10000, crew?: string) {
  const [data, setData] = useState<T | null>(null);
  const off = crew !== undefined && !crew;
  const load = useCallback(async () => {
    if (off) return;
    try {
      const r = await fetch(url, { cache: "no-store", headers: crew ? { "x-crew-code": crew } : undefined });
      if (r.ok) setData(await r.json());
    } catch {}
  }, [url, crew, off]);
  useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(load, ms);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [load, ms]);
  return { data: off ? null : data, reload: load };
}

export function getLocation(timeout = 12000): Promise<{ lat: number; lng: number }> {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error("no-geo"));
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }),
      rej,
      { enableHighAccuracy: true, timeout, maximumAge: 30000 },
    );
  });
}

// Resolve with a location if one comes within ms, else null. Never blocks a camper for long.
export function maybeLocation(ms = 4000): Promise<{ lat: number; lng: number } | null> {
  return Promise.race([getLocation(ms).catch(() => null), new Promise<null>((r) => setTimeout(() => r(null), ms + 200))]);
}

export async function post<T>(url: string, body: object): Promise<T | null> {
  const r = await send<T>(url, body);
  return r.ok ? r.data : null;
}

// POST that says why it failed: no signal (worth keeping on the phone and sending later), too many sends, or refused.
// A random id this phone makes once and keeps (localStorage). It carries nothing about the person; the server
// uses it only to count writes per phone, so many families on one festival network are not limited together.
export function deviceId() {
  try {
    let id = localStorage.getItem("mc-device");
    if (!id || !/^[a-z0-9]{12,40}$/.test(id)) {
      const b = crypto.getRandomValues(new Uint8Array(12));
      id = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
      localStorage.setItem("mc-device", id);
    }
    return id;
  } catch {
    return "";
  }
}

export type SendResult<T> = { ok: true; data: T } | { ok: false; why: "offline" | "busy" | "refused" };
export async function send<T>(url: string, body: object): Promise<SendResult<T>> {
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json", "x-device": deviceId() }, body: JSON.stringify(body) }).catch(() => null);
  if (r?.ok) {
    const data = (await r.json().catch(() => null)) as T | null;
    if (data) return { ok: true, data };
  }
  if (!r || r.ok || r.status >= 500) return { ok: false, why: "offline" };
  return { ok: false, why: r.status === 429 ? "busy" : "refused" };
}

export type { Pin, Checkout, Checkin };
