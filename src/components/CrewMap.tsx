"use client";
import { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Picto } from "@/components/v4/Picto";
import { reduced } from "@/lib/motion";
import type { PinKind } from "@/lib/store";

// Tal Moreeb, Liwa: between the dune's crest (22.9806 N, 53.7866 E) and the festival grandstands at its foot
const MOREEB: [number, number] = [53.7855, 22.9785];

export type MapPlot = { id: string; plot: string; lat: number; lng: number; clean: boolean; n?: number };
export type MapPin = { id: string; kind: PinKind; lat: number; lng: number; open: boolean; n?: number };

const NIGHT = { "raster-brightness-max": 0.3, "raster-saturation": -0.6, "raster-contrast": 0.15 };

// The night map: Esri imagery dimmed to moonlight, the real contours of the dune on top, plots as crest
// squares that turn ghaf green when stamped, and litter pins with the crew pictograms.
// It stays the night map in both themes: crest and ghaf markers need the dimmed ground to read.
// Two contour rings drawn like the dune's own lines, not perfect circles.
function ring(r: number, seed: number) {
  let d = "";
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const k = 1 + 0.08 * (Math.sin(2 * a + seed) * 0.6 + Math.sin(3 * a + seed * 2) * 0.4);
    d += `${i ? "L" : "M"}${(60 + Math.cos(a) * r * k).toFixed(1)} ${(60 + Math.sin(a) * r * k * 0.82).toFixed(1)}`;
  }
  return d + "Z";
}
function Ripple() {
  return (
    <svg className="ripple" width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
      <path d={ring(36, 1)} style={{ "--k": 0 } as React.CSSProperties} />
      <path d={ring(52, 2.4)} style={{ "--k": 1 } as React.CSSProperties} />
    </svg>
  );
}

export function CrewMap({ plots, pins, route, onSelect, failText, legend, heat = [], showHeat = false }: {
  heat?: [number, number][]; // every litter report this season, open or cleared: where litter keeps happening
  showHeat?: boolean;
  plots: MapPlot[];
  pins: MapPin[];
  route: [number, number][];
  onSelect?: (id: string) => void;
  failText: string;
  legend: { open: string; clean: string; litter: string };
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<{ m: maplibregl.Marker; root: Root }[]>([]);
  const fitted = useRef(false);
  const introduced = useRef(false);
  const drawRaf = useRef(0);
  const was = useRef(new Map<string, boolean>()); // last known "clean" per marker, to see a change happen
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const sel = useRef(onSelect);
  useEffect(() => { sel.current = onSelect; }, [onSelect]);

  useEffect(() => {
    if (!box.current) return;
    maplibregl.setWorkerUrl("/maplibre/worker.mjs");
    let m: maplibregl.Map;
    try {
      m = new maplibregl.Map({
        container: box.current,
        center: MOREEB,
        zoom: 13.5,
        attributionControl: { compact: true },
        style: {
          version: 8,
          sources: {
            sat: {
              type: "raster",
              tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
              tileSize: 256,
              maxzoom: 18,
              attribution: "Imagery © Esri, Maxar, Earthstar Geographics · terrain: Terrarium/SRTM",
            },
            topo: { type: "geojson", data: "/terrain/moreeb-contours.json" },
            route: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
            heat: { type: "geojson", data: { type: "FeatureCollection", features: [] } },
          },
          layers: [
            { id: "sat", type: "raster", source: "sat", paint: NIGHT },
            { id: "topo", type: "line", source: "topo", filter: ["==", ["get", "idx"], 0], paint: { "line-color": "#EADBC0", "line-opacity": 0.2, "line-width": 1 } },
            { id: "topo-idx", type: "line", source: "topo", filter: ["==", ["get", "idx"], 1], paint: { "line-color": "#EADBC0", "line-opacity": 0.42, "line-width": 1.5 } },
            // Litter hotspots: crest yellow to ember red, drawn under the route and the markers.
            { id: "heat", type: "heatmap", source: "heat", layout: { visibility: "none" }, paint: {
              "heatmap-radius": ["interpolate", ["linear"], ["zoom"], 11, 24, 16, 72],
              "heatmap-intensity": ["interpolate", ["linear"], ["zoom"], 11, 1.2, 16, 2.4],
              "heatmap-opacity": 0.75,
              "heatmap-color": ["interpolate", ["linear"], ["heatmap-density"], 0, "rgba(0,0,0,0)", 0.2, "rgba(242,201,76,0.35)", 0.5, "#F2C94C", 0.8, "#E2A65B", 1, "#C2452D"],
            } },
            { id: "route", type: "line", source: "route", paint: { "line-color": "#E2A65B", "line-width": 2.5, "line-dasharray": [3, 3] } },
          ],
        },
      });
    } catch {
      queueMicrotask(() => setFailed(true));
      return;
    }
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    m.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true } }), "top-right");
    m.on("load", () => setReady(true));
    m.on("error", () => {});
    map.current = m;
    return () => {
      markers.current.forEach(({ m, root }) => { m.remove(); setTimeout(() => root.unmount()); });
      markers.current = [];
      m.remove();
    };
  }, []);


  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    (m.getSource("heat") as maplibregl.GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features: heat.map((c) => ({ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: c } })) });
    if (m.getLayer("heat")) m.setLayoutProperty("heat", "visibility", showHeat ? "visible" : "none");
  }, [heat, showHeat, ready]);

  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    markers.current.forEach(({ m, root }) => { m.remove(); setTimeout(() => root.unmount()); });
    markers.current = [];
    const add = (lng: number, lat: number, el: HTMLElement, node: React.ReactNode, id: string) => {
      const root = createRoot(el);
      root.render(node);
      el.addEventListener("click", (e) => { e.stopPropagation(); sel.current?.(id); });
      markers.current.push({ m: new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(m), root });
    };
    // Every marker is a 44 px target; the visible mark inside stays small.
    // Motion: on first load the dashed route draws along its path in 600 ms (the line grows point by point),
    // and each stop arrives as the line reaches it.
    // (400 ms). A marker that turns clean while watched sends out two contour rings (480 ms, 70 ms apart).
    const intro = !introduced.current && route.length > 1 && [...plots, ...pins].some((p) => p.n);
    // where along the route (0–1) each located stop sits, by distance
    const seg = route.slice(1).map((q, i) => Math.hypot(q[0] - route[i][0], q[1] - route[i][1]));
    const total = seg.reduce((a, b) => a + b, 0) || 1;
    const along = new Map<string, number>();
    { let run = 0; route.forEach((q, i) => { if (i) run += seg[i - 1]; along.set(`${q[0]},${q[1]}`, run / total); }); }
    const ROUTE_MS = 600;
    const quiet = reduced();
    // MapLibre owns the marker element's transform, so motion lives on an inner wrapper.
    const mark = (id: string, clean: boolean, n?: number, at?: [number, number]) => {
      const fresh = was.current.get(id) === false && clean && !quiet;
      was.current.set(id, clean);
      const f = at ? along.get(`${at[0]},${at[1]}`) : undefined;
      const style = intro && n && !quiet && f != null ? ({ "--d": `${Math.round(f * ROUTE_MS)}ms` } as React.CSSProperties) : undefined;
      return { fresh, cls: `mapin${style ? " intro" : ""}`, style };
    };
    for (const p of plots) {
      const el = document.createElement("button");
      el.className = "mapbtn";
      el.setAttribute("aria-label", p.plot);
      const { fresh, cls, style } = mark(p.id, p.clean, p.n, [p.lng, p.lat]);
      add(p.lng, p.lat, el, <span className={cls} style={style}>{p.n ? <span className="mapmk num">{p.n}</span> : <i className={`mapmk${p.clean ? " ok" : ""}${fresh ? " fresh" : ""}`} />}{fresh && <Ripple />}</span>, p.id);
    }
    for (const p of pins) {
      const el = document.createElement("button");
      el.className = "mapbtn";
      el.setAttribute("aria-label", p.kind);
      const { fresh, cls, style } = mark(p.id, !p.open, p.n, [p.lng, p.lat]);
      add(p.lng, p.lat, el, <span className={cls} style={style}><span className={`pinm${p.open ? "" : " ok"}${fresh ? " fresh" : ""}`}><Picto kind={p.kind} size={18} /></span>{fresh && <Ripple />}</span>, p.id);
    }
    const src = m.getSource("route") as GeoJSONSource | undefined;
    const setLine = (coords: [number, number][]) =>
      src?.setData({ type: "FeatureCollection", features: coords.length > 1 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } }] : [] });
    // the route up to fraction f of its length
    const partial = (f: number): [number, number][] => {
      const goal = f * total, out: [number, number][] = [route[0]];
      let run = 0;
      for (let i = 0; i < seg.length; i++) {
        if (run + seg[i] <= goal) { out.push(route[i + 1]); run += seg[i]; continue; }
        const k = (goal - run) / (seg[i] || 1);
        out.push([route[i][0] + (route[i + 1][0] - route[i][0]) * k, route[i][1] + (route[i + 1][1] - route[i][1]) * k]);
        break;
      }
      return out;
    };
    cancelAnimationFrame(drawRaf.current);
    if (intro && !quiet) {
      introduced.current = true;
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ROUTE_MS);
        setLine(partial(t)); // constant speed, so each stop arrives exactly when the line reaches it
        if (t < 1) drawRaf.current = requestAnimationFrame(step);
      };
      setLine([route[0]]);
      drawRaf.current = requestAnimationFrame(step);
    } else {
      if (intro) introduced.current = true;
      setLine(route);
    }
    const pts: [number, number][] = [...plots.map((p) => [p.lng, p.lat] as [number, number]), ...pins.map((p) => [p.lng, p.lat] as [number, number])];
    if (!fitted.current && pts.length) {
      const b = new maplibregl.LngLatBounds();
      pts.forEach((x) => b.extend(x));
      m.fitBounds(b, { padding: 60, maxZoom: 15.5, duration: 0 });
      fitted.current = true;
    }
  }, [plots, pins, route, ready]);

  if (failed)
    return <div className="mapfail" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 24, textAlign: "center", color: "var(--sand)" }}>{failText}</div>;
  return (
    <>
      <div ref={box} style={{ position: "absolute", inset: 0 }} />
      <div className="legend" aria-hidden="true">
        <span><i className="mk" />{legend.open}</span>
        <span><i className="mk ok" />{legend.clean}</span>
        <span><i className="pinm" style={{ width: 12, height: 12 }} />{legend.litter}</span>
      </div>
    </>
  );
}
