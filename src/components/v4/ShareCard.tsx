"use client";
import { forwardRef } from "react";
import { fmtDate, fmtDay, fmtNum, fmtParty, sep, type Lang } from "@/lib/fmt";
import { DICTS, fill } from "@/lib/i18n";
import { SaduBand, WeaveRow } from "./Weave";
import { Stamp } from "./Stamp";
import type { PassView } from "./Pass";

// The 9:16 share card, drawn as one SVG so the preview and the saved image are the same thing.
// Designed on a 300 x 533.33 grid; saved at 1080 x 1920.
export const SHARE_URL = "moreeb-clean.vercel.app";
const C = { crest: "#E2A65B", card: "#FBF7EE", goat: "#1B1714", dim: "#4D4337", ghaf: "#2F4A22", rule: "rgba(27,23,20,.22)" };

export const ShareCard = forwardRef<SVGSVGElement, { v: PassView; lang: Lang; example?: boolean }>(function ShareCard({ v, lang, example }, ref) {
  const ar = lang === "ar";
  const t = DICTS[lang];
  const X = (x: number) => (ar ? 300 - x : x);
  // The card sets its own direction (below), so "start" is the reading edge in both scripts: the right edge for
  // Arabic. It must not inherit the page's dir="rtl", or the preview and the saved image disagree.
  const start = "start";
  const end = "end";
  // Latin-only lines (the plot code, the web address) are drawn left to right, so their anchors are physical.
  const ltrStart = ar ? "end" : "start";
  const ltrEnd = ar ? "start" : "end";
  const F = ar ? "var(--a)" : "var(--f)";
  const M = ar ? "var(--a)" : "var(--m)";
  const yr = (y: number) => (ar ? fmtNum(y, "ar").replace(/٬/g, "") : String(y));
  const rows = [...v.past, v.season];
  const cardY = 172;
  const cardH = 150 + rows.length * 16 + 8;
  const sub = [v.area, v.people ? fmtParty(v.people, lang) : null].filter(Boolean).join(sep(lang));
  const out = v.outAt ?? Date.now();
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 533.333" width="300" height="533" direction={ar ? "rtl" : "ltr"} role="img" aria-label={ar ? `تركنا تل مرعب نظيفاً، ${v.plot}` : `We left Moreeb clean, ${v.plot}`}>
      <rect width="300" height="533.333" fill={C.crest} />
      <SaduBand w={300} h={32} />
      <text x={X(20)} y={60} textAnchor={start} style={{ fontFamily: F }} fontSize={ar ? 14 : 12} fill={C.goat}>
        {ar ? `ليوا ${yr(v.season)}، تل مرعب` : `Liwa ${v.season} · Tal Moreeb`}
      </text>
      {ar ? (
        <text textAnchor={start} style={{ fontFamily: F }} fontWeight="700" fontSize="38" fill={C.goat}>
          <tspan x={X(20)} y={106}>تركنا تل مرعب</tspan>
          <tspan x={X(20)} y={150}>نظيفاً.</tspan>
        </text>
      ) : (
        <text style={{ fontFamily: F, fontStretch: "68%" }} fontWeight="850" fontSize="46" fill={C.goat} letterSpacing="-0.7">
          <tspan x={20} y={110}>We left Moreeb</tspan>
          <tspan x={20} y={152}>clean.</tspan>
        </text>
      )}
      <g transform={`translate(24 ${cardY})`}>
        <rect width="252" height={cardH} rx="3" fill={C.card} />
        <text x={ar ? 240 : 12} y="20" textAnchor={start} style={{ fontFamily: M }} fontSize={ar ? 12 : 11} fill={C.goat}>{t.plotPass}</text>
        <text x={ar ? 12 : 240} y="20" textAnchor={end} style={{ fontFamily: M }} fontSize={ar ? 12 : 11} fill={C.goat}>{fill(t.liwa, { y: yr(v.season) })}</text>
        {Array.from({ length: 42 }, (_, i) => <circle key={i} cx={3 + i * 6} cy="32" r="1.6" fill={C.crest} />)}
        <text x={ar ? 240 : 12} y="88" textAnchor={ltrStart} direction="ltr" style={{ fontFamily: "var(--f)", fontStretch: "66%" }} fontWeight="850" fontSize="60" letterSpacing="-1.2" fill={C.goat}>
          {v.plot}
        </text>
        <text x={ar ? 240 : 12} y="110" textAnchor={start} style={{ fontFamily: ar ? "var(--a)" : "var(--f)" }} fontSize={ar ? 14 : 13} fill={C.goat}>{sub}</text>
        <line x1="0" x2="252" y1="122" y2="122" stroke={C.rule} />
        <text x={ar ? 240 : 12} y="140" textAnchor={start} style={{ fontFamily: ar ? "var(--a)" : "var(--f)" }} fontSize={ar ? 12 : 11} fill={C.dim}>{t.cleanSeasons}</text>
        {rows.map((y, i) => (
          <g key={y}>
            <text x={ar ? 240 : 12} y={157 + i * 16} textAnchor={start} style={{ fontFamily: M }} fontSize={ar ? 12 : 11} fill={C.goat}>{fill(t.liwa, { y: yr(y) })}</text>
            <WeaveRow w={160} h={10} seed={i * 3} x={ar ? 12 : 80} y={148 + i * 16} width={160} />
          </g>
        ))}
        <g transform={`translate(${ar ? 4 : 120} 20) rotate(${ar ? 8 : -8} 64 64)`} color={C.ghaf} style={{ color: C.ghaf }}>
          <Stamp lang={lang} plot={v.plot} season={v.season} size={128} seed={5} />
        </g>
      </g>
      <text x={X(20)} y={cardY + cardH + 30} textAnchor={start} style={{ fontFamily: F }} fontSize={ar ? 17 : 15} fontWeight="600" fill={C.goat}>
        {ar ? `مغادرة نظيفة، ${fmtDate(out, "ar")}` : `Checked out clean · ${fmtDay(out, "en")}`}
      </text>
      {example && (
        <text x={X(20)} y={cardY + cardH + 52} textAnchor={start} style={{ fontFamily: F }} fontSize="12" fill={C.dim}>{ar ? "مثال" : "Example"}</text>
      )}
      <text x={X(20)} y="452" textAnchor={start} style={{ fontFamily: F }} fontSize={ar ? 13 : 12} fill={C.goat}>
        <tspan x={X(20)} dy="0">{t.cardWhat1}</tspan>
        <tspan x={X(20)} dy={ar ? 19 : 16}>{t.cardWhat2}</tspan>
      </text>
      <line x1="20" x2="280" y1="481" y2="481" stroke={C.rule} />
      <text x={X(20)} y="496" textAnchor={start} style={{ fontFamily: F }} fontSize={ar ? 13 : 12} fill={C.goat}>{ar ? "تل مرعب، ليوا" : "Tal Moreeb, Liwa"}</text>
      <text x={X(280)} y="496" textAnchor={ltrEnd} direction="ltr" style={{ fontFamily: "var(--m)" }} fontSize="11" fill={C.goat}>{SHARE_URL}</text>
      <g transform="translate(0 509.333)"><SaduBand w={300} h={24} /></g>
    </svg>
  );
});

// Turn the live SVG into a PNG: copy the resolved fonts onto each text, embed the font files, draw to canvas.
export async function shareCardPng(svg: SVGSVGElement, w = 1080, h = 1920): Promise<Blob> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const src = svg.querySelectorAll("text, tspan");
  const dst = clone.querySelectorAll("text, tspan");
  const families = new Set<string>();
  src.forEach((el, i) => {
    const cs = getComputedStyle(el);
    const d = dst[i] as SVGElement;
    d.style.fontFamily = cs.fontFamily;
    d.style.fontStretch = cs.fontStretch;
    cs.fontFamily.split(",").forEach((f) => families.add(f.trim().replace(/^["']|["']$/g, "")));
  });
  const faces: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const r of Array.from(rules)) {
      if (!(r instanceof CSSFontFaceRule)) continue;
      const fam = r.style.getPropertyValue("font-family").trim().replace(/^["']|["']$/g, "");
      if (!families.has(fam)) continue;
      const m = /url\(["']?([^"')]+)["']?\)/.exec(r.style.getPropertyValue("src"));
      if (!m) continue;
      try {
        // font URLs in the stylesheet are relative to the stylesheet, not the page
        const res = await fetch(new URL(m[1], sheet.href ?? location.href));
        if (!res.ok) continue;
        const b = await res.blob();
        const data = await new Promise<string>((res) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.readAsDataURL(b); });
        let css = r.cssText.replace(m[0], `url(${data})`);
        // next/font leaves out the width range; without it the condensed cut cannot be chosen inside the image
        if (/archivo/i.test(fam) && !/font-stretch/.test(css)) css = css.replace("{", "{ font-stretch: 62% 125%;");
        faces.push(css);
      } catch {}
    }
  }
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent = faces.join("\n");
  clone.insertBefore(style, clone.firstChild);
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  const str = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(str);
  await img.decode();
  await new Promise((r) => setTimeout(r, 300)); // let the embedded fonts settle before drawing
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, w, h);
  return await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("png"))), "image/png"));
}
