"use client";
import { useCallback, useEffect, useState } from "react";
import type { Checkin, Checkout, Pin } from "./store";
import type { Ledger } from "./season";

export type Stats = { plots: number; cleanPlots: number; checkouts: number; checkins: number; pinsOpen: number; pinsCleared: number; ledger: Ledger; store: string };

export function usePoll<T>(url: string, ms = 10000) {
  const [data, setData] = useState<T | null>(null);
  const load = useCallback(async () => {
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (r.ok) setData(await r.json());
    } catch {}
  }, [url]);
  useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(load, ms);
    return () => { clearTimeout(first); clearInterval(id); };
  }, [load, ms]);
  return { data, reload: load };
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
  const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  return r?.ok ? ((await r.json()) as T) : null;
}

export type { Pin, Checkout, Checkin };
