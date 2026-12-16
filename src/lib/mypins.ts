"use client";
import type { PinKind } from "./constants";

// Pins this phone sent, so the camper hears back when a crew collects one (FixMyStreet's "closing the loop").
// Only the id travels: GET /api/pins/[id] answers with the status and nothing else.
export type MyPin = {
  id: string;
  t: number;
  kind: PinKind;
  plot?: string;
  // The last status this phone showed, so a change can be revealed once, gently.
  seen?: "open" | "cleared" | "gone";
};

const KEY = "mc-mypins";

export function readMyPins(): MyPin[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((p) => p && typeof p.id === "string") : [];
  } catch {
    return [];
  }
}

function write(list: MyPin[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 40)));
}

export function addMyPin(p: MyPin) {
  write([{ ...p, seen: "open" }, ...readMyPins().filter((x) => x.id !== p.id)]);
}

export function removeMyPin(id: string) {
  write(readMyPins().filter((x) => x.id !== id));
}

export function markSeen(id: string, seen: MyPin["seen"]) {
  write(readMyPins().map((x) => (x.id === id ? { ...x, seen } : x)));
}
