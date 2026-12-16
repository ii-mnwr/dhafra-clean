"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { follow, reduced } from "@/lib/motion";

type Orient = { requestPermission?: () => Promise<string> };

// The pass is a card you can turn in your hand (Apple Wallet research §6.5).
// - Pointer, or a touch drag on the card: up to ±6° in 3D, smoothed critically damped (bounce 0), back to flat on leave.
// - The light moves more than the card: a soft paper sheen follows at 2.5× the tilt (no glow).
// - Phone tilt only after a tap on the card (iOS asks permission then); ±20° of tilt maps to ±6°, low-pass α 0.15,
//   calibrated to how the phone was held at the tap.
// - Listeners stop when the card is off screen or the page is hidden. Reduced motion: the card stays flat.
export function Tilt({ children, max = 6 }: { children: ReactNode; max?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current, c = card.current, sh = sheen.current;
    if (!el || !c || !sh || reduced()) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, oriented = false, visible = true;
    let base: { b: number; g: number } | null = null;
    const clamp = (v: number) => Math.max(-max, Math.min(max, v));
    const paint = () => {
      x = follow(x, tx);
      y = follow(y, ty);
      c.style.transform = `perspective(1000px) rotateX(${y.toFixed(2)}deg) rotateY(${x.toFixed(2)}deg)`;
      sh.style.setProperty("--lx", `${50 + (x / max) * 50 * 2.5 * 0.5}%`);
      sh.style.setProperty("--ly", `${30 - (y / max) * 50 * 2.5 * 0.5}%`);
      sh.style.opacity = String(Math.min(0.6, ((Math.abs(x) + Math.abs(y)) / max) * 0.6));
      raf = x === tx && y === ty ? 0 : requestAnimationFrame(paint);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const onMove = (e: PointerEvent) => {
      if (oriented || (e.pointerType !== "mouse" && !e.buttons)) return;
      const r = el.getBoundingClientRect();
      tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2 * max);
      ty = clamp(-((e.clientY - r.top) / r.height - 0.5) * 2 * max);
      kick();
    };
    const rest = () => { if (!oriented) { tx = 0; ty = 0; kick(); } };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      base ??= { b: e.beta, g: e.gamma };
      const gx = clamp(((e.gamma - base.g) / 20) * max), gy = clamp((-(e.beta - base.b) / 20) * max);
      tx += (gx - tx) * 0.15;
      ty += (gy - ty) * 0.15;
      kick();
    };
    const listen = (on: boolean) => {
      if (!oriented) return;
      if (on) addEventListener("deviceorientation", onOrient);
      else { removeEventListener("deviceorientation", onOrient); tx = 0; ty = 0; kick(); }
    };
    const onDown = async (e: PointerEvent) => {
      if (e.pointerType === "mouse" || oriented) return;
      const D = (window as unknown as { DeviceOrientationEvent?: Orient }).DeviceOrientationEvent;
      try {
        if (typeof D?.requestPermission === "function") { if ((await D.requestPermission()) !== "granted") return; }
        else if (!("ondeviceorientation" in window)) return;
        oriented = true;
        base = null;
        if (visible && !document.hidden) listen(true);
      } catch {}
    };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; listen(visible && !document.hidden); });
    io.observe(el);
    const onVis = () => listen(visible && !document.hidden);
    document.addEventListener("visibilitychange", onVis);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", rest);
    el.addEventListener("pointerup", rest);
    el.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      removeEventListener("deviceorientation", onOrient);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", rest);
      el.removeEventListener("pointerup", rest);
      el.removeEventListener("pointerdown", onDown);
    };
  }, [max]);
  return (
    <div ref={box} className="tilt">
      <div ref={card} className="tilt-card">
        {children}
        <div ref={sheen} className="tilt-sheen" aria-hidden="true" />
      </div>
    </div>
  );
}
