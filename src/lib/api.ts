"use client";
import { useCallback, useEffect, useState } from "react";
import type { Checkout, Pin } from "./store";

export type Stats = { plots: number; cleanPlots: number; checkouts: number; pinsOpen: number; pinsCleared: number; store: string };

export function usePoll<T>(url: string, ms = 10000) {
  const [data, setData] = useState<T | null>(null);
  const load = useCallback(async () => {
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (r.ok) setData(await r.json());
    } catch {}
  }, [url]);
  useEffect(() => {
    load();
    const id = setInterval(load, ms);
    return () => clearInterval(id);
  }, [load, ms]);
  return { data, reload: load };
}

export function getLocation(): Promise<{ lat: number; lng: number }> {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error("no-geo"));
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: p.coords.latitude, lng: p.coords.longitude }),
      rej,
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    );
  });
}

export type { Pin, Checkout };
