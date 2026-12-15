"use client";

// Al Sadu-style weave band. Each "block" is a few woven lines; filled blocks are in colour,
// unfilled blocks show as a faint warp so the band reads as progress.
const C = { r: "var(--madder)", k: "var(--ink)", w: "var(--wool)", g: "var(--palm)" } as const;
type Cell = keyof typeof C | ".";

const STRIPE: string[] = ["kkkkkkkk"];
const TEETH: string[] = ["rrrrrrrr", "wrrrwrrr", "wwrwwwrw", "wwwwwwww"];
const DIAMOND: string[] = ["wwkwwwkw", "wkrkwkrk", "wwkwwwkw"];
const TICKS: string[] = ["rwrwrwrw"];
const BLOCK = [...STRIPE, ...TEETH, ...STRIPE, ...DIAMOND, ...STRIPE, ...TICKS];

export function SaduBand({
  blocks,
  filled,
  cell = 6,
  tone = "madder",
  className = "",
}: {
  blocks: number;
  filled: number;
  cell?: number;
  tone?: "madder" | "palm" | "date";
  className?: string;
}) {
  const rows: { line: string; on: boolean; i: number }[] = [];
  for (let b = 0; b < blocks; b++) for (const line of BLOCK) rows.push({ line, on: b < filled, i: b });
  const w = 8 * cell;
  const h = rows.length * cell;
  const red = tone === "palm" ? "var(--palm)" : tone === "date" ? "var(--date)" : C.r;
  return (
    <svg
      className={`sadu ${className}`}
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {rows.map((row, y) =>
        [...row.line].map((ch, x) => {
          const c = ch as Cell;
          if (c === ".") return null;
          const fill = row.on ? (c === "r" ? red : C[c]) : c === "w" ? "transparent" : "var(--line)";
          return (
            <rect
              key={`${y}-${x}`}
              x={x * cell}
              y={y * cell}
              width={cell}
              height={cell}
              fill={fill}
              className={row.on ? "weave" : ""}
              style={row.on ? { animationDelay: `${(y % BLOCK.length) * 18}ms` } : undefined}
            />
          );
        }),
      )}
    </svg>
  );
}

// Horizontal strip used as a quiet rule under headers.
export function SaduRule({ tone = "madder" }: { tone?: "madder" | "palm" | "date" }) {
  const red = tone === "palm" ? "var(--palm)" : tone === "date" ? "var(--date)" : "var(--madder)";
  return (
    <svg className="sadu-rule" viewBox="0 0 96 6" preserveAspectRatio="none" aria-hidden="true" shapeRendering="crispEdges">
      <rect width="96" height="1" fill="var(--ink)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={i} transform={`translate(${i * 8} 1)`}>
          <rect width="8" height="1" fill={red} />
          <rect x="1" y="1" width="3" height="1" fill={red} />
          <rect x="5" y="1" width="3" height="1" fill={red} />
          <rect x="2" y="2" width="1" height="1" fill={red} />
          <rect x="6" y="2" width="1" height="1" fill={red} />
        </g>
      ))}
      <rect y="5" width="96" height="1" fill="var(--ink)" />
    </svg>
  );
}
