"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { follow, reduced } from "@/lib/motion";

const ESRI = (z: number, y: number, x: number) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
// z14 tiles x10638-10641 y7114-7117: Tal Moreeb's crest sits at about (444, 679) in the hero, the festival site below it
export const HERO_ORIGIN = { z: 14, x0: 10638, y0: 7114, left: -40, top: -64 };

// The hero dune in layers: imagery at the back, then the real contour lines split by height (low, middle, high),
// then the plot. Nearer layers move more, so the dune has depth. Pointer on desktop; scroll on phones.
// Reduced motion: the layers stay put. The loop only runs until the layers settle.
export function HeroDune({ children }: { children?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    const layers = [...el.querySelectorAll<HTMLElement>("[data-depth]")].map((n) => ({ n, d: Number(n.dataset.depth) }));
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const paint = () => {
      x = follow(x, tx, 0.12);
      y = follow(y, ty, 0.12);
      for (const { n, d } of layers) n.style.transform = `translate3d(${(x * d).toFixed(2)}px, ${(y * d).toFixed(2)}px, 0)`;
      raf = x === tx && y === ty ? 0 : requestAnimationFrame(paint);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = -((e.clientX - r.left) / r.width - 0.5) * 32;
      ty = -((e.clientY - r.top) / r.height - 0.5) * 20;
      kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };
    const onScroll = () => { ty = -Math.min(scrollY, 640) * 0.05; kick(); };
    if (fine) {
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
    } else addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      removeEventListener("scroll", onScroll);
    };
  }, []);
  const { z, x0, y0, left, top } = HERO_ORIGIN;
  return (
    <div ref={root} className="dune3d" aria-hidden="true">
      <div className="mosaic night-img" data-depth="0.25" style={{ left, top, gridTemplateColumns: "repeat(4,256px)" }}>
        {Array.from({ length: 16 }, (_, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} alt="" src={ESRI(z, y0 + Math.floor(i / 4), x0 + (i % 4))} />
        ))}
      </div>
      {[0, 1, 2].map((b) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={b} className="band" data-depth={[0.5, 0.75, 1][b]} src={`/terrain/hero-band-${b}.svg`} alt="" width={1024} height={1024} style={{ left, top }} />
      ))}
      <div className="plotlayer" data-depth="1.15">{children}</div>
    </div>
  );
}
