// The Moreeb trig and the lockup (design/IDENTITY.md). Geometry is the measured construction from
// public/brand/mark.svg: base 9d, flanks 36° and 61° (20° and 42° measured, heights doubled), dot on the incentre.
export const TRIG = { w: 90, h: 46.62, apex: 64.16, dotX: 58, dotY: 27.77, r: 5 } as const;
const TRI = `M0 ${TRIG.h} L${TRIG.w} ${TRIG.h} L${TRIG.apex} 0 Z`;

// Solid mark in currentColor with the dot in the ground colour; `reverse` swaps them (the collar version).
export function Mark({ width = 28, reverse = false, title }: { width?: number; reverse?: boolean; title?: string }) {
  const ink = reverse ? "var(--sabkha)" : "currentColor";
  const dot = reverse ? "var(--goat)" : "var(--mark-dot, var(--sabkha))";
  return (
    <svg className="mark" width={width} height={(width * TRIG.h) / TRIG.w} viewBox={`0 0 ${TRIG.w} ${TRIG.h}`} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} style={{ display: "block", flex: "none" }}>
      <path d={TRI} fill={ink} />
      <circle cx={TRIG.dotX} cy={TRIG.dotY} r={TRIG.r} fill={dot} />
    </svg>
  );
}

// «تل مرعب نظيف | MOREEB CLEAN»: Arabic leads at the height of the English capitals, a hairline between.
export function Lockup({ size = 28 }: { size?: number }) {
  return (
    <span className="lockup" dir="ltr" style={{ ["--lk" as string]: `${size}px` }}>
      <Mark width={size} />
      <span className="lk-ar" lang="ar" dir="rtl">تل مرعب نظيف</span>
      <i className="lk-rule" aria-hidden="true" />
      <span className="lk-en" lang="en">MOREEB CLEAN</span>
    </span>
  );
}

// The trig being set (docs/ideas.md, section c), played once: the two flanks draw from the base corners (the
// 42° slip face is shorter and arrives first), the triangle fills, the dot settles 3 px onto the incentre and
// the datum bar grows under the base. stroke-dashoffset, opacity and transform only; reduced motion shows the
// finished mark and fades the dot in over 150 ms (globals.css, "the trig being set").
export function SetMark({ width = 72, label }: { width?: number; label?: string }) {
  // Flank lengths in viewBox units, for the dash arrays.
  const slip = Math.hypot(TRIG.w - TRIG.apex, TRIG.h).toFixed(2);
  const wind = Math.hypot(TRIG.apex, TRIG.h).toFixed(2);
  const pad = 8;
  return (
    <svg className="setmark" width={width} height={(width * (TRIG.h + pad)) / TRIG.w} viewBox={`0 0 ${TRIG.w} ${TRIG.h + pad}`} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path className="sm-fill" d={TRI} />
      <path className="sm-wind" d={`M0 ${TRIG.h} L${TRIG.apex} 0`} style={{ strokeDasharray: wind, strokeDashoffset: wind }} />
      <path className="sm-slip" d={`M${TRIG.w} ${TRIG.h} L${TRIG.apex} 0`} style={{ strokeDasharray: slip, strokeDashoffset: slip }} />
      <circle className="sm-dot" cx={TRIG.dotX} cy={TRIG.dotY} r={TRIG.r} />
      {/* the bench-mark bar, half a dot under the base, grown from the centre */}
      <line className="sm-datum" x1={0} x2={TRIG.w} y1={TRIG.h + 5} y2={TRIG.h + 5} />
    </svg>
  );
}
