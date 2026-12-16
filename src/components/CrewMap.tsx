"use client";
import { useEffect, useRef, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Picto } from "@/components/v4/Picto";
import type { PinKind } from "@/lib/store";

// Tal Moreeb dune, Liwa
const MOREEB: [number, number] = [54.258, 22.987];

export type MapPlot = { id: string; plot: string; lat: number; lng: number; clean: boolean; n?: number };
export type MapPin = { id: string; kind: PinKind; lat: number; lng: number; open: boolean; n?: number };

const NIGHT = { "raster-brightness-max": 0.3, "raster-saturation": -0.6, "raster-contrast": 0.15 };

// The night map: Esri imagery dimmed to moonlight, the real contours of the dune on top, plots as crest
// squares that turn ghaf green when stamped, and litter pins with the crew pictograms.
// It stays the night map in both themes: crest and ghaf markers need the dimmed ground to read.
export function CrewMap({ plots, pins, route, onSelect, failText, legend }: {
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
          },
          layers: [
            { id: "sat", type: "raster", source: "sat", paint: NIGHT },
            { id: "topo", type: "line", source: "topo", filter: ["==", ["get", "idx"], 0], paint: { "line-color": "#EADBC0", "line-opacity": 0.2, "line-width": 1 } },
            { id: "topo-idx", type: "line", source: "topo", filter: ["==", ["get", "idx"], 1], paint: { "line-color": "#EADBC0", "line-opacity": 0.42, "line-width": 1.5 } },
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
    markers.current.forEach(({ m, root }) => { m.remove(); setTimeout(() => root.unmount()); });
    markers.current = [];
    const add = (lng: number, lat: number, el: HTMLElement, node: React.ReactNode, id: string) => {
      const root = createRoot(el);
      root.render(node);
      el.addEventListener("click", (e) => { e.stopPropagation(); sel.current?.(id); });
      markers.current.push({ m: new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(m), root });
    };
    // Every marker is a 44 px target; the visible mark inside stays small.
    for (const p of plots) {
      const el = document.createElement("button");
      el.className = "mapbtn";
      el.setAttribute("aria-label", p.plot);
      add(p.lng, p.lat, el, p.n ? <span className="mapmk num">{p.n}</span> : <i className={`mapmk${p.clean ? " ok" : ""}`} />, p.id);
    }
    for (const p of pins) {
      const el = document.createElement("button");
      el.className = "mapbtn";
      el.setAttribute("aria-label", p.kind);
      add(p.lng, p.lat, el, <span className={`pinm${p.open ? "" : " ok"}`}><Picto kind={p.kind} size={18} /></span>, p.id);
    }
    (m.getSource("route") as GeoJSONSource | undefined)?.setData({
      type: "FeatureCollection",
      features: route.length > 1 ? [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: route } }] : [],
    });
    const pts: [number, number][] = [...plots.map((p) => [p.lng, p.lat] as [number, number]), ...pins.map((p) => [p.lng, p.lat] as [number, number])];
    if (!fitted.current && pts.length) {
      const b = new maplibregl.LngLatBounds();
      pts.forEach((x) => b.extend(x));
      m.fitBounds(b, { padding: 60, maxZoom: 15.5, duration: 0 });
      fitted.current = true;
    }
  }, [plots, pins, route, ready]);

  if (failed)
    return <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 24, textAlign: "center", color: "var(--sand)" }}>{failText}</div>;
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
