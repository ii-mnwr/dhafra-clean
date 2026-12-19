"use client";
import { forwardRef, useLayoutEffect, useRef } from "react";
import { fmtDate, fmtDateShort, fmtNum, type Lang } from "@/lib/fmt";
import { DICTS, fill } from "@/lib/i18n";
import { DUNE } from "@/lib/dune";
import { SaduBand, WeaveRow, WOOL } from "./Weave";
import { SHARE_URL } from "./ShareCard";

// The camp's own card (r8): its name, its plot marked on Tal Moreeb's real contour lines, nights, people, the
// day, a serial no other camp has, and the sadu rows its clean seasons wove. Two cuts: a 9:16 story and a square
// status. One SVG, so the preview and the saved image are the same thing. The card sets its own direction.

export type CardData = {
  name: string;
  plot: string;
  area: string;
  t: number;
  nights: number;
  people?: number;
  serial?: number;
  test: boolean;
  seasons: { season: number; nights: number }[];
  brought: number;
  at?: { lat: number; lng: number };
  seed: string; // the camp's invite code (or the pass id): picks the weave's phase, so cards differ
};
export type CardFormat = "story" | "square";

const C = { crest: "#E2A65B", card: "#FBF7EE", goat: "#1B1714", dim: "#4D4337", ghaf: "#2F4A22", rule: "rgba(27,23,20,.22)" };

// The contour crop in lib/dune.ts: SRTM z15 tiles x 21279–21281, y 14233–14235, crop 54,71 252×350 px drawn at 390×542.
const Z = 256 * 2 ** 15;
const PX = (lng: number) => ((lng + 180) / 360) * Z;
const PY = (lat: number) => ((1 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / Math.PI) / 2) * Z;
const X0 = 21279 * 256 + 54, Y0 = 14233 * 256 + 71, K = 390 / 252;
// The plot's place on the drawing: where the phone was when the camp checked in or stamped, if that is on the
// drawing; otherwise a place in the plot's area band (north plots up the face, Festival Road down by the stands),
// spread by the plot number. `exact` says which, and the card marks an estimate with "≈".
export function plotPoint(plot: string, at?: { lat: number; lng: number }) {
  if (at) {
    const x = (PX(at.lng) - X0) * K, y = (PY(at.lat) - Y0) * K;
    if (x > 20 && x < 370 && y > 20 && y < 522) return { x, y, exact: true };
  }
  const n = Number(plot.split("-")[1]) || 0;
  const band = n >= 900 ? [200, 330] : n < 100 ? [120, 250] : n < 200 ? [220, 340] : [330, 470];
  const h = ((n * 2654435761) >>> 0) / 2 ** 32;
  const h2 = ((n * 40503 + 17) % 997) / 997;
  return { x: 50 + h * 290, y: band[0] + h2 * (band[1] - band[0]), exact: false };
}

export function seedNum(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0) % 10;
}

// SVG text has no wrapping: break the line by words at about `max` characters, at most `lines` lines.
function wrap(s: string, max: number, lines: number) {
  // Even lines rather than a full first line and an orphan: aim at the length each line would have if balanced.
  const need = Math.max(1, Math.ceil(s.length / max));
  max = Math.min(max, Math.ceil(s.length / need) + 4);
  const out: string[] = [];
  let cur = "";
  for (const w of s.split(" ")) {
    if (cur && (cur + " " + w).length > max) { out.push(cur); cur = w; } else cur = cur ? `${cur} ${w}` : w;
  }
  if (cur) out.push(cur);
  if (out.length > lines) { const keep = out.slice(0, lines); keep[lines - 1] += "…"; return keep; }
  return out;
}

function Contours({ x, y, w, h, plot, at, label }: { x: number; y: number; w: number; h: number; plot: string; at?: { lat: number; lng: number }; label: string }) {
  const p = plotPoint(plot, at);
  // Window onto the drawing, centred on the plot.
  const vh = (390 * h) / w;
  const vy = Math.max(0, Math.min(542 - vh, p.y - vh / 2));
  const lx = p.x > 260 ? p.x - 16 : p.x + 16;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={C.card} />
      <svg x={x} y={y} width={w} height={h} viewBox={`0 ${vy} 390 ${vh}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path d={DUNE.lines} fill="none" stroke={C.goat} strokeOpacity=".45" strokeWidth="1" />
        <path d={DUNE.index} fill="none" stroke={C.goat} strokeWidth="1.8" />
        {/* the survey symbol for a plot: a square with a dot, on crest */}
        <rect x={p.x - 9} y={p.y - 9} width="18" height="18" fill={C.crest} stroke={C.goat} strokeWidth="2.4" />
        <circle cx={p.x} cy={p.y} r="3" fill={C.goat} />
        <text x={lx} y={p.y + 5} textAnchor={p.x > 260 ? "end" : "start"} direction="ltr" style={{ fontFamily: "var(--m)" }} fontSize="15" fontWeight="600" fill={C.goat} paintOrder="stroke" stroke={C.card} strokeWidth="4">
          {p.exact ? plot : `≈ ${plot}`}
        </text>
      </svg>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={C.goat} strokeWidth="1" />
      <rect x={x + 1} y={y + h - 13} width={w - 2} height="12" fill={C.card} fillOpacity=".9" />
      <text x={x + 6} y={y + h - 4} direction="ltr" style={{ fontFamily: "var(--m)" }} fontSize="7" fill={C.dim}>{label}</text>
    </g>
  );
}

// A headline that is still wider than its column after wrapping (a long name in a wide script) steps down in size
// until it fits, measured on the drawn text itself, so the saved image never runs off the card.
function useFit(maxW: number, deps: unknown[]) {
  const el = useRef<SVGTextElement>(null);
  useLayoutEffect(() => {
    const run = () => {
      const t = el.current;
      if (!t) return;
      let fs = Number(t.dataset.fs);
      const min = Math.min(12, fs * 0.6);
      t.setAttribute("font-size", String(fs));
      while (fs - 0.5 >= min && t.getBBox().width > maxW) t.setAttribute("font-size", String((fs -= 0.5)));
    };
    run();
    // Measure again once the web fonts are in (the fallback font has other widths).
    void document.fonts?.ready.then(run);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return el;
}

export const CampCard = forwardRef<SVGSVGElement, { d: CardData; lang: Lang; format: CardFormat }>(function CampCard({ d, lang, format }, ref) {
  const fit = useFit(format === "story" ? 260 : 268, [d.name, d.plot, lang, format]);
  const fit2 = useFit(format === "story" ? 260 : 268, [d.serial, d.test, lang, format]);
  const ar = lang === "ar";
  const t = DICTS[lang];
  const W = 300, H = format === "story" ? 533.333 : 300;
  const X = (x: number) => (ar ? W - x : x);
  const F = ar ? "var(--a)" : "var(--f)";
  const M = ar ? "var(--a)" : "var(--m)";
  const n = (v: number) => (ar ? fmtNum(v, "ar").replace(/٬/g, "") : String(v));
  const serialTxt = d.serial ? fill(t.cardSerial, { n: ar ? n(d.serial) : String(d.serial).padStart(4, "0") }) : "";
  const year = d.seasons.length ? d.seasons[d.seasons.length - 1].season : new Date(d.t).getUTCFullYear();
  const fest = fill(t.cardFest, { y: n(year) });
  const line2 = d.test ? (serialTxt ? `${serialTxt}${ar ? "، " : " · "}${t.cardTest}` : t.cardTest) : serialTxt ? `${serialTxt}${ar ? "، " : " · "}${fest}` : fest;
  const head = fill(t.cardLeft, { name: d.name, plot: d.plot });
  const seed = seedNum(d.seed);
  const facts: [string, string][] = [
    [t.cardNights, n(d.nights)],
    ...(d.people ? [[t.cardPeople, n(d.people)] as [string, string]] : []),
    [t.cardDate, d.people && d.brought ? fmtDateShort(d.t, lang) : fmtDate(d.t, lang)],
    ...(d.brought ? [[t.cardBrought, n(d.brought)] as [string, string]] : []),
  ];
  // The sadu: one row per clean season, as long as its clean nights; a camel-hair thread per camp brought.
  const rows = d.seasons.length ? d.seasons : [{ season: year, nights: d.nights }];
  const weave = (x0: number, y0: number, wMax: number) => (
    <g>
      {rows.slice(-4).map((r, i) => {
        const w = Math.min(wMax, 56 + r.nights * 24);
        return (
          <g key={r.season}>
            <text x={X(x0)} y={y0 + i * 16 + 9} textAnchor="start" style={{ fontFamily: M }} fontSize={ar ? 10 : 9} fill={C.goat}>{n(r.season)}</text>
            <WeaveRow w={w} h={10} seed={seed + i * 3} x={ar ? W - x0 - 40 - w : x0 + 40} y={y0 + i * 16} width={w} />
          </g>
        );
      })}
      {Array.from({ length: Math.min(d.brought, 24) }, (_, i) => (
        <rect key={i} x={ar ? W - x0 - 40 - (i * 6 + 3) : x0 + 40 + i * 6} y={y0 + Math.min(rows.length, 4) * 16} width="3" height="8" fill={WOOL.camel} />
      ))}
    </g>
  );

  if (format === "square") {
    const hl = wrap(head, ar ? 24 : 28, 3);
    return (
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} direction={ar ? "rtl" : "ltr"} className="sq" role="img" aria-label={head}>
        <rect width={W} height={H} fill={C.crest} />
        <SaduBand w={W} h={18} />
        <text x={X(16)} y={36} textAnchor="start" style={{ fontFamily: F }} fontSize={ar ? 10 : 9} fill={C.goat}>{t.festival}</text>
        <text ref={fit} data-fs="17" textAnchor="start" style={{ fontFamily: F }} fontWeight={ar ? 700 : 800} fontSize={17} fill={C.goat}>
          {hl.map((l, i) => <tspan key={i} x={X(16)} y={58 + i * (ar ? 23 : 20)}>{l}</tspan>)}
        </text>
        <Contours x={ar ? 16 : 164} y={124} w={120} h={110} plot={d.plot} at={d.at} label="SRTM · 5 M" />
        {facts.slice(0, 4).map(([k, v], i) => (
          <g key={k}>
            <text x={X(16)} y={136 + i * 26} textAnchor="start" style={{ fontFamily: F }} fontSize={ar ? 9 : 8} fill={C.dim}>{k}</text>
            <text x={X(16)} y={148 + i * 26} textAnchor="start" style={{ fontFamily: M }} fontSize={ar ? 12 : 11} fontWeight="600" fill={C.goat}>{v}</text>
          </g>
        ))}
        <text ref={fit2} data-fs={ar ? 10.5 : 9.5} x={X(16)} y={250} textAnchor="start" style={{ fontFamily: M }} fontSize={ar ? 10.5 : 9.5} fontWeight="600" fill={C.goat}>{line2}</text>
        {weave(16, 258, 140)}
        <g transform={`translate(0 ${H - 14})`}><SaduBand w={W} h={14} /></g>
      </svg>
    );
  }

  const hl = wrap(head, ar ? 19 : 22, 4);
  const hs = ar ? 23 : 26, lh = ar ? 32 : 27;
  const y1 = 92 + (hl.length - 1) * lh;
  const shown = Math.min(Math.max(d.seasons.length, 1), 4);
  const bottomH = 76 + shown * 16 + (d.brought ? 12 : 0);
  const mapY = y1 + 18, mapH = 470 - mapY - bottomH;
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={533} direction={ar ? "rtl" : "ltr"} role="img" aria-label={head}>
      <rect width={W} height={H} fill={C.crest} />
      <SaduBand w={W} h={32} />
      <text x={X(20)} y={56} textAnchor="start" style={{ fontFamily: F }} fontSize={ar ? 12.5 : 11} fill={C.goat}>{t.festival}</text>
      <text ref={fit} data-fs={hs} textAnchor="start" style={{ fontFamily: F, ...(ar ? {} : { fontStretch: "72%" }) }} fontWeight={ar ? 700 : 850} fontSize={hs} fill={C.goat}>
        {hl.map((l, i) => <tspan key={i} x={X(20)} y={92 + i * lh}>{l}</tspan>)}
      </text>
      <Contours x={20} y={mapY} w={260} h={mapH} plot={d.plot} at={d.at} label={`TAL MOREEB · SRTM · 5 M CONTOURS · ${d.plot}`} />
      <g transform={`translate(0 ${mapY + mapH + 10})`}>
        {facts.map(([k, v], i) => {
          const cw = 260 / facts.length;
          const x = ar ? W - 20 - i * cw : 20 + i * cw;
          return (
            <g key={k}>
              <text x={x} y={10} textAnchor="start" style={{ fontFamily: F }} fontSize={ar ? 10 : 9} fill={C.dim}>{k}</text>
              <text x={x} y={27} textAnchor="start" style={{ fontFamily: M }} fontSize={ar ? 14 : 13} fontWeight="600" fill={C.goat}>{v}</text>
            </g>
          );
        })}
        <line x1="20" x2="280" y1="38" y2="38" stroke={C.rule} />
        <text ref={fit2} data-fs={ar ? 12 : 11} x={X(20)} y={56} textAnchor="start" style={{ fontFamily: M }} fontSize={ar ? 12 : 11} fontWeight="600" fill={C.goat}>{line2}</text>
        {weave(20, 66, 200)}
      </g>
      <line x1="20" x2="280" y1="481" y2="481" stroke={C.rule} />
      <text x={X(20)} y="496" textAnchor="start" style={{ fontFamily: F }} fontSize={ar ? 12 : 11} fill={C.goat}>{ar ? "تل مرعب نظيف" : "Moreeb Clean"}</text>
      <text x={ar ? 20 : 280} y="496" textAnchor={ar ? "start" : "end"} direction="ltr" style={{ fontFamily: "var(--m)" }} fontSize="10" fill={C.goat}>{SHARE_URL}</text>
      <g transform="translate(0 509.333)"><SaduBand w={W} h={24} /></g>
    </svg>
  );
});
