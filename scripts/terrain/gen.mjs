// Regenerates Moreeb Clean's terrain for the real Tal Moreeb (crest 22.9806 N, 53.7866 E) from Terrarium/SRTM tiles.
import fs from "fs";
import { grid, blur, px2ll, ll2px } from "./lib.mjs";
import { lines, path } from "./contour.mjs";
const OUT = "/tmp/claude-1001/s/334611578244/scratchpad/dune/out";
const HERO = { z: 14, x0: 10638, y0: 7114 };
const CP = { z: 15, x0: 21278, y0: 14233 };
const JS = { z: 15, x0: 21276, y0: 14230, c: 7, r: 7 }; // GeoJSON extent
const range = (G) => { let lo = 1e9, hi = -1e9; for (const v of G.g) { lo = Math.min(lo, v); hi = Math.max(hi, v); } return [lo, hi]; };
const levels = (lo, hi, step) => { const a = []; for (let e = Math.ceil(lo / step) * step; e <= hi; e += step) a.push(e); return a; };
const svg = (w, h, groups) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g fill="none" stroke="#EADBC0" stroke-linejoin="round">${groups.map(([o, sw, d]) => `<path stroke-opacity="${o}" stroke-width="${sw}" d="${d}"/>`).join("")}</g></svg>`;
const minor = (L, idx = 50) => L.filter((l) => l.v % idx), major = (L, idx = 50) => L.filter((l) => l.v % idx === 0);
const report = {};

// hero: z14 4x4
{
  const G = blur(await grid(HERO.z, HERO.x0, HERO.y0, 4, 4), 1.5);
  const [lo, hi] = range(G), L = lines(G, levels(lo, hi, 10), { eps: 1.5, minLen: 16 });
  fs.writeFileSync(`${OUT}/hero-contours.svg`, svg(1024, 1024, [[".2", 1, path(minor(L))], [".42", 1.5, path(major(L))]]));
  const t1 = lo + (hi - lo) / 3, t2 = lo + (2 * (hi - lo)) / 3;
  const band = [L.filter((l) => l.v < t1), L.filter((l) => l.v >= t1 && l.v < t2), L.filter((l) => l.v >= t2)];
  const op = [["0.16", "0.32"], ["0.22", "0.42"], ["0.3", "0.55"]];
  band.forEach((B, i) => fs.writeFileSync(`${OUT}/hero-band-${i}.svg`, svg(1024, 1024, [[op[i][0], 1, path(minor(B))], [op[i][1], 1.5, path(major(B))]])));
  report.hero = { lo, hi, t1, t2, lines: L.length };
}
// crew preview: z15 4x3
{
  const G = blur(await grid(CP.z, CP.x0, CP.y0, 4, 3), 2.5);
  const [lo, hi] = range(G), L = lines(G, levels(lo, hi, 10), { eps: 1.2 });
  fs.writeFileSync(`${OUT}/crew-contours.svg`, svg(1024, 768, [[".2", 1, path(minor(L))], [".42", 1.5, path(major(L))]]));
  report.cp = { lo, hi, lines: L.length };
}
// GeoJSON: z15 8x8 block, lng/lat via web-mercator inverse
{
  const G = blur(await grid(JS.z, JS.x0, JS.y0, JS.c, JS.r), 3.5);
  const [lo, hi] = range(G), L = lines(G, levels(lo, hi, 10), { eps: 2.3, minLen: 40 });
  const features = L.map((l) => ({ type: "Feature", properties: { idx: l.v % 50 === 0 ? 1 : 0 }, geometry: { type: "LineString", coordinates: l.pts.map(([x, y]) => px2ll(JS.x0 * 256 + x, JS.y0 * 256 + y, JS.z).map((v) => +v.toFixed(5))) } }));
  fs.writeFileSync(`${OUT}/moreeb-contours.json`, JSON.stringify({ type: "FeatureCollection", features }));
  const [w, n] = px2ll(JS.x0 * 256, JS.y0 * 256, JS.z), [e, s] = px2ll((JS.x0 + JS.c) * 256, (JS.y0 + JS.r) * 256, JS.z);
  report.json = { lo, hi, features: features.length, points: features.reduce((a, f) => a + f.geometry.coordinates.length, 0), box: { w, e, s, n } };
}
// Done-screen drawn dune: z15 crop 252x350 around the crest face, 5 m lines, 25 m index, scaled to 390x542
{
  const z = 15, [cx, cy] = ll2px(22.9790, 53.7858, z); // between the crest and the grandstands
  const W = 252, H = 350, M = 8, k = 390 / W;
  const gx = Math.floor((cx - W / 2 - M) / 256), gy = Math.floor((cy - H / 2 - M) / 256);
  const G0 = blur(await grid(z, gx, gy, 3, 3), 2.5);
  const ox = Math.round(cx - W / 2 - M - gx * 256), oy = Math.round(cy - H / 2 - M - gy * 256);
  const cw = W + 2 * M, ch = H + 2 * M, g = new Float64Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) g[y * cw + x] = G0.g[(oy + y) * G0.w + ox + x];
  const G = { w: cw, h: ch, g }, [lo, hi] = range(G), L = lines(G, levels(lo, hi, 5), { eps: 0.8, minLen: 6, margin: 0.5 });
  const f = ([x, y]) => [(x - M) * k, (y - M) * k];
  const dl = path(L.filter((l) => l.v % 25), f), di = path(L.filter((l) => l.v % 25 === 0), f);
  fs.writeFileSync(`${OUT}/dune.json`, JSON.stringify({ index: di, lines: dl, tiles: { gx, gy, ox: ox + M, oy: oy + M } }));
  report.dune = { lo, hi, lines: L.length, gx, gy, ox: ox + M, oy: oy + M };
}
console.log(JSON.stringify(report, null, 1));
