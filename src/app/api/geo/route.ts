import { listCheckins, listCheckouts, listChecks, listPins } from "@/lib/store";
import { resolveCheckins, seasonOf, countsClean } from "@/lib/season";
import { areaOf, FALLBACK_AREA, notDemo } from "@/lib/areas";

// The open map feed: standard GeoJSON (RFC 7946) that any GIS can load by URL, such as ArcGIS Online
// ("Add layer from URL"), QGIS or a municipal dashboard. Public and privacy-safe by construction:
// - plots: one point per plot used by 3+ camps this season, at the rounded median of where they checked in
//   (about 110 m), with this season's counts only; no times, no head counts, no single visit;
// - litter: pins pooled into cells of about 110 m, counted by kind; a cell is listed only with 2+ pins,
//   so no single report can be traced to one camp.
// ?season=2026 picks a season (default: the current one). CORS is open so web GIS can read it directly.
// A plot is listed only once 3 or more camps used it this season, so no single camp's visit is published.
const MIN_VISITS = 3;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
const cors = { "access-control-allow-origin": "*", "cache-control": "public, max-age=60" };

export async function GET(req: Request) {
  const q = Number(new URL(req.url).searchParams.get("season"));
  const season = Number.isInteger(q) && q > 2000 ? q : seasonOf(Date.now());
  const [ins1, outs1, pins1, checks1] = await Promise.all([listCheckins(), listCheckouts(), listPins(), listChecks()]);
  // Judges' demo plots are never published.
  const [ins0, outs0, pins0, checks] = [notDemo(ins1), notDemo(outs1), notDemo(pins1), notDemo(checks1)];
  const ins = ins0.filter((c) => seasonOf(c.t) === season);
  const outs = outs0.filter((c) => seasonOf(c.t) === season);
  const pins = pins0.filter((p) => seasonOf(p.t) === season);
  const byCo = new Map(checks.map((k) => [k.checkoutId, k]));

  type P = { plot: string; lats: number[]; lngs: number[]; visits: number; clean: number; crewChecked: number; crewCleared: number; bags: number };
  const plots = new Map<string, P>();
  const get = (plot: string) => plots.get(plot) ?? (plots.set(plot, { plot, lats: [], lngs: [], visits: 0, clean: 0, crewChecked: 0, crewCleared: 0, bags: 0 }), plots.get(plot)!);
  for (const { ci, out } of resolveCheckins(ins, outs)) {
    const p = get(ci.plot);
    p.visits++;
    const check = out ? byCo.get(out.id) : undefined;
    if (check) { p.crewChecked++; p.bags += check.bags; }
    if (!out && ci.clearedAt) { p.crewCleared++; p.bags += ci.clearedBags ?? 0; }
    if (check ? check.clean : !!out && countsClean(out)) p.clean++;
    if (ci.lat != null && ci.lng != null) { p.lats.push(ci.lat); p.lngs.push(ci.lng); }
  }
  // The median, so one far-off or fake position cannot drag a plot across the map.
  const mid = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  const plotFeatures = [...plots.values()].filter((p) => p.visits >= MIN_VISITS && p.lats.length >= MIN_VISITS).map((p) => {
    const a = areaOf(p.plot) ?? FALLBACK_AREA;
    return {
      type: "Feature" as const,
      geometry: { type: "Point" as const, coordinates: [r3(mid(p.lngs)), r3(mid(p.lats))] },
      properties: { layer: "plot", plot: p.plot, area_en: a.en, area_ar: a.ar, season, visits: p.visits, left_clean: p.clean, clean_rate: Math.round((p.clean / p.visits) * 100) / 100, crew_checked: p.crewChecked, crew_cleared: p.crewCleared, bags: p.bags },
    };
  });

  const cells = new Map<string, { lat: number; lng: number; n: number; open: number; kinds: Record<string, number> }>();
  for (const p of pins) {
    if (p.lat == null || p.lng == null) continue;
    const lat = r3(p.lat), lng = r3(p.lng), k = `${lat},${lng}`;
    const c = cells.get(k) ?? (cells.set(k, { lat, lng, n: 0, open: 0, kinds: {} }), cells.get(k)!);
    c.n++;
    if (p.status === "open") c.open++;
    c.kinds[p.kind] = (c.kinds[p.kind] ?? 0) + 1;
  }
  const litterFeatures = [...cells.values()].filter((c) => c.n >= 2).map((c) => ({
    type: "Feature" as const,
    geometry: { type: "Point" as const, coordinates: [c.lng, c.lat] },
    properties: { layer: "litter", season, reports: c.n, open: c.open, ...Object.fromEntries(Object.entries(c.kinds).map(([k, v]) => [`kind_${k}`, v])) },
  }));

  return Response.json(
    {
      type: "FeatureCollection",
      name: `moreeb-clean-${season}`,
      metadata: {
        source: "Moreeb Clean",
        season,
        crs: "WGS 84 (EPSG:4326), longitude first",
        privacy: "Plot points appear once 3 or more camps used the plot this season, at the rounded median of their check-in positions (~110 m). Litter is pooled in ~110 m cells with 2 or more reports. No times, head counts or single visits.",
        definitions: "left_clean: a crew's check decides when there is one, else the camper's stamp. crew_cleared: unstamped plots a crew had to clear (not clean).",
        generated: new Date().toISOString(),
      },
      features: [...plotFeatures, ...litterFeatures],
    },
    { headers: { ...cors, "content-type": "application/geo+json" } },
  );
}

export function OPTIONS() {
  return new Response(null, { headers: { ...cors, "access-control-allow-methods": "GET, OPTIONS" } });
}
