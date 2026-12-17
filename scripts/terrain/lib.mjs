import fs from "fs";
import { PNG } from "pngjs";
const CACHE = "/tmp/claude-1001/s/334611578244/scratchpad/dune/ter";
export async function tile(z, x, y) {
  const f = `${CACHE}/${z}_${x}_${y}.png`;
  if (!fs.existsSync(f)) {
    const r = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`);
    if (!r.ok) throw new Error(`tile ${z}/${x}/${y} ${r.status}`);
    fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  }
  const p = PNG.sync.read(fs.readFileSync(f));
  const e = new Float64Array(256 * 256);
  for (let i = 0; i < 65536; i++) e[i] = p.data[i * 4] * 256 + p.data[i * 4 + 1] + p.data[i * 4 + 2] / 256 - 32768;
  return e;
}
// elevation grid for a block of tiles (cols x rows) at zoom z, plus `pad` pixels of margin from neighbours
export async function grid(z, x0, y0, cols, rows) {
  const w = cols * 256, h = rows * 256, g = new Float64Array(w * h);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const t = await tile(z, x0 + c, y0 + r);
    for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) g[(r * 256 + j) * w + c * 256 + i] = t[j * 256 + i];
  }
  // fill voids (a stray bad row in one tile) from the nearest valid pixels above and below
  const bad = (v) => !(v > 0 && v < 2000);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (bad(g[y * w + x])) {
    let a = y, b = y; while (a > 0 && bad(g[a * w + x])) a--; while (b < h - 1 && bad(g[b * w + x])) b++;
    const va = bad(g[a * w + x]) ? null : g[a * w + x], vb = bad(g[b * w + x]) ? null : g[b * w + x];
    g[y * w + x] = va != null && vb != null ? va + ((vb - va) * (y - a)) / (b - a) : va ?? vb;
  }
  return { w, h, g };
}
export function blur({ w, h, g }, s) {
  const rad = Math.ceil(s * 3), k = []; let sum = 0;
  for (let i = -rad; i <= rad; i++) { const v = Math.exp(-(i * i) / (2 * s * s)); k.push(v); sum += v; }
  k.forEach((v, i) => (k[i] = v / sum));
  const a = new Float64Array(w * h), b = new Float64Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0; for (let i = -rad; i <= rad; i++) t += k[i + rad] * g[y * w + Math.min(w - 1, Math.max(0, x + i))]; a[y * w + x] = t; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let t = 0; for (let i = -rad; i <= rad; i++) t += k[i + rad] * a[Math.min(h - 1, Math.max(0, y + i)) * w + x]; b[y * w + x] = t; }
  return { w, h, g: b };
}
export const ll2px = (lat, lng, z) => { const n = 2 ** z * 256, r = (lat * Math.PI) / 180; return [((lng + 180) / 360) * n, ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n]; };
export const px2ll = (x, y, z) => { const n = 2 ** z * 256; const lng = (x / n) * 360 - 180; const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI; return [lng, lat]; };
