// Al Sadu. One woven row is one clean season: madder, goat hair, undyed wool, camel hair.
// These four wools appear only here and in the share-card band, never as text.
export const WOOL = { madder: "#A8221B", goat: "#1B1714", wool: "#EFE6D6", camel: "#8A5A35" };

// One column per 4 px warp. When `weave` is set, the columns come in thread by thread in reading order
// (left to right, or right to left in Arabic); see .weaving in globals.css.
export function WeaveRow({ w, h = 12, seed = 0, x, y, width, weave = false, rtl = false }: { w: number; h?: number; seed?: number; x?: number; y?: number; width?: number; weave?: boolean; rtl?: boolean }) {
  const cell = 4, cols = Math.ceil(w / cell), u = h / 3;
  const columns: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    const p = (c + seed) % 10;
    const v = [1, 2, 3, 2, 1, 0, 0, 0, 0, 0][p];
    const r: React.ReactNode[] = [<rect key="g" x={c * cell} y={0} width={cell} height={h} fill={WOOL.goat} />];
    for (let k = 0; k < v; k++) r.push(<rect key={`m${k}`} x={c * cell} y={h - (k + 1) * u} width={cell} height={u} fill={WOOL.madder} />);
    if (p === 6 || p === 8) r.push(<rect key="w" x={c * cell} y={h / 3} width={cell} height={h / 3} fill={WOOL.wool} />);
    if (p === 7) r.push(<rect key="c" x={c * cell} y={h / 3} width={cell} height={h / 3} fill={WOOL.camel} />);
    columns.push(weave ? <g key={c} className="wc" style={{ "--i": rtl ? cols - 1 - c : c } as React.CSSProperties}>{r}</g> : <g key={c}>{r}</g>);
  }
  return (
    <svg x={x} y={y} width={width ?? "100%"} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMinYMid slice" shapeRendering="crispEdges" aria-hidden="true" style={{ display: "block" }} className={weave ? "weaving" : undefined}>
      {columns}
    </svg>
  );
}

// The wider band that frames the share card, top and bottom.
export function SaduBand({ w, h }: { w: number; h: number }) {
  const cell = 8, cols = Math.ceil(w / cell), u = (h - 8) / 8;
  const r: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    const p = c % 10;
    const v = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][p];
    for (let k = 0; k < v; k++) {
      r.push(<rect key={`${c}a${k}`} x={c * cell} y={h / 2 - (k + 1) * u} width={cell} height={u} fill={WOOL.madder} />);
      r.push(<rect key={`${c}b${k}`} x={c * cell} y={h / 2 + k * u} width={cell} height={u} fill={WOOL.madder} />);
    }
    if (p === 8) r.push(<rect key={`${c}w`} x={c * cell} y={h / 2 - 2} width={cell} height={4} fill={WOOL.wool} />);
    if (p === 9) r.push(<rect key={`${c}c`} x={c * cell} y={h / 2 - 2} width={cell} height={4} fill={WOOL.camel} />);
  }
  return (
    <g shapeRendering="crispEdges">
      <rect width={w} height={h} fill={WOOL.goat} />
      {r}
      <rect width={w} height={4} fill={WOOL.wool} />
      <rect y={h - 4} width={w} height={4} fill={WOOL.wool} />
    </g>
  );
}
