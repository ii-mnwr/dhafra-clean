"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
// True after hydration on the client. Lets screens read the phone's own storage without a mismatch.
export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}

// The current time, refreshed every 30 s. 0 on the server.
let nowVal = typeof window === "undefined" ? 0 : Date.now();
const subs = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
function subscribe(cb: () => void) {
  subs.add(cb);
  if (!timer) timer = setInterval(() => { nowVal = Date.now(); subs.forEach((f) => f()); }, 30000);
  return () => {
    subs.delete(cb);
    if (!subs.size && timer) { clearInterval(timer); timer = undefined; }
  };
}
export function useNow() {
  return useSyncExternalStore(subscribe, () => nowVal, () => 0);
}
// Call after an action so "now" is fresh (e.g. undo windows).
export function touchNow() {
  nowVal = Date.now();
  subs.forEach((f) => f());
}
