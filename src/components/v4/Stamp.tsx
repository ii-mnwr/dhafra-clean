"use client";
import { fmtNum } from "@/lib/fmt";
import { useSvgId } from "./ids";

// The rubber stamp: ink grain, pressure falling off across the face, a faint second strike, rough edges.
// Ink is currentColor (ghaf by day, ghaf-moon by night). Fonts can be passed in for image export.
export type StampFonts = { mono: string; sans: string; ar: string };
const CSS_FONTS: StampFonts = { mono: "var(--m)", sans: "var(--f)", ar: "var(--a)" };

export function Stamp({ lang, plot, season, size = 200, fonts = CSS_FONTS, seed = 3 }: { lang: "en" | "ar"; plot: string; season: number; size?: number; fonts?: StampFonts; seed?: number }) {
  const id = useSvgId("st");
  // Small stamps (on the pass, 120–148 px) keep more of their ink: thin strokes lose too much to grain at
  // that size, and the ink must read at 3:1 or more on card stock, day and night.
  const dense = size <= 160;
  const ar = lang === "ar";
  // Like a real rubber stamp: the top line follows the outer curve, the bottom line runs upright,
  // left to right, along the inside of the lower curve.
  const yr = ar ? fmtNum(season, "ar").replace(/٬/g, "") : String(season);
  const top = ar ? "غادر نظيفاً · تل مرعب" : "LEFT CLEAN · TAL MOREEB";
  const bottom = ar ? `ليوا ${yr}` : `LIWA ${season}`;
  const face = (
    <>
      <circle cx="100" cy="100" r="93" strokeWidth="5" />
      <circle cx="100" cy="100" r="83" strokeWidth="1.6" />
      <circle cx="100" cy="100" r="57" strokeWidth="1.6" />
      <text style={{ fontFamily: ar ? fonts.ar : fonts.mono }} fontSize={ar ? 14 : 12.5} fontWeight="600" fill="currentColor" stroke="none" letterSpacing={ar ? 0 : 1.5} direction="ltr" textAnchor="middle">
        <textPath href={`#${id}t`} startOffset="50%">{top}</textPath>
      </text>
      <text style={{ fontFamily: ar ? fonts.ar : fonts.mono }} fontSize={ar ? 14 : 12.5} fontWeight="600" fill="currentColor" stroke="none" letterSpacing={ar ? 0 : 1.5} direction="ltr" textAnchor="middle">
        <textPath href={`#${id}b`} startOffset="50%">{bottom}</textPath>
      </text>
      <path d="M52 116 C70 100 84 76 102 74 C118 74 128 96 150 116" strokeWidth="3" />
      <path d="M60 116 C76 106 88 92 100 92 C114 92 126 106 142 116" strokeWidth="1.5" />
      <path d="M46 116 H154" strokeWidth="3" />
      <text x="100" y={ar ? 148 : 145} textAnchor="middle" style={{ fontFamily: ar ? fonts.ar : fonts.sans, fontStretch: "66%" }} fontWeight={ar ? 700 : 850} fontSize={ar ? 26 : 32} fill="currentColor" stroke="none">
        {ar ? "نظيف" : "CLEAN"}
      </text>
      <text x="100" y="62" textAnchor="middle" style={{ fontFamily: fonts.mono }} fontSize="12" fontWeight="600" fill="currentColor" stroke="none" letterSpacing="1" direction="ltr">
        {plot}
      </text>
    </>
  );
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" role="img" aria-label={ar ? `ختم: ${plot} نظيف` : `Stamp: ${plot} clean`} style={{ display: "block", overflow: "visible" }}>
      <defs>
        {/* top: clockwise over the top, glyphs standing outward; bottom: left to right under the bottom, glyphs standing inward */}
        <path id={`${id}t`} d="M30,100 A70,70 0 0,1 170,100" />
        <path id={`${id}b`} d="M21,100 A79,79 0 0,0 179,100" />
        <filter id={`${id}f`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed={seed * 3} result="grain" />
          <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed={seed * 7} result="blot" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feColorMatrix in="grain" values={dense ? "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.75" : "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.55"} result="ga" />
          <feColorMatrix in="blot" values={dense ? "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 2.2" : "0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.1"} result="ba" />
          <feComposite in="ga" in2="ba" operator="arithmetic" k1="1" result="mask" />
          <feComposite in="rough" in2="mask" operator="in" />
        </filter>
        {/* pressure: a mask, not a colour gradient, so the ink stays one flat colour */}
        <linearGradient id={`${id}g`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".6" stopColor="#fff" stopOpacity=".9" />
          <stop offset="1" stopColor="#fff" stopOpacity={dense ? ".88" : ".62"} />
        </linearGradient>
        <mask id={`${id}m`}>
          <rect width="200" height="200" fill={`url(#${id}g)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <g filter={`url(#${id}f)`} fill="none" stroke="currentColor" opacity=".22" transform="translate(1.6 1.1)">{face}</g>
        <g filter={`url(#${id}f)`} fill="none" stroke="currentColor">{face}</g>
      </g>
    </svg>
  );
}
