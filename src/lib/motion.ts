"use client";
// Motion constants shared by CSS and JS (see design/TOKENS.md, "Motion").
export const PRESS_MS = 510; // hover 90 + strike 120 + settle 300
export const CONTACT_MS = 210; // the strike lands: 90 ms hover + 120 ms strike

export const reduced = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// A 12 ms tick on contact, where the device supports it (Android Chrome). Same frame as the squash.
export function hapticOnContact() {
  if (reduced()) return;
  setTimeout(() => navigator.vibrate?.(12), CONTACT_MS);
}

// Critically damped follow: each frame closes a fixed share of the gap, so pointer tracking never overshoots
// (Apple: damping 1.0, response ≈ 0.3 s at 60 fps with k = 0.18).
export function follow(cur: number, target: number, k = 0.18) {
  const n = cur + (target - cur) * k;
  return Math.abs(target - n) < 0.001 ? target : n;
}
