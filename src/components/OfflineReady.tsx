"use client";
import { useEffect } from "react";

// Registers the service worker (public/sw.js) in production, so a plot page opened once opens again with no signal.
export function OfflineReady() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
