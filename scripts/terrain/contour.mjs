import { contours } from "d3-contour";
// split closed d3 rings at the frame (drop border-hugging points), simplify, return polylines
function dp(pts, eps) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let md = -1, mi = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-9;
    const closed = Math.hypot(dx, dy) < 1e-9;
    for (let i = a + 1; i < b; i++) { const d = closed ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L; if (d > md) { md = d; mi = i; } }
    if (md > eps) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
export function lines(G, levels, { eps = 1, minLen = 12, margin = 1 } = {}) {
  const gen = contours().size([G.w, G.h]).thresholds(levels);
  const out = [];
  for (const mp of gen(Array.from(G.g))) {
    for (const poly of mp.coordinates) for (const ring of poly) {
      const edge = ([x, y]) => x <= margin || y <= margin || x >= G.w - margin || y >= G.h - margin;
      let runs = [], cur = [];
      for (const p of ring) { if (edge(p)) { if (cur.length) runs.push(cur); cur = []; } else cur.push(p); }
      if (cur.length) runs.push(cur);
      // merge wrap-around run (ring closed and both ends interior)
      if (runs.length > 1 && !edge(ring[0]) && !edge(ring[ring.length - 1])) { const last = runs.pop(); runs[0] = last.concat(runs[0]); }
      for (const r of runs) {
        let len = 0; for (let i = 1; i < r.length; i++) len += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
        if (len < minLen) continue;
        const q = dp(r, eps); if (q.length >= 3 || (q.length === 2 && Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) > 1)) out.push({ v: mp.value, pts: q });
      }
    }
  }
  return out;
}
export const path = (ls, f = (p) => p, prec = 0) => ls.map((l) => { const s = l.pts.map(f).map(([x, y]) => `${x.toFixed(prec)} ${y.toFixed(prec)}`); return "M" + s.join(" "); }).join("");
