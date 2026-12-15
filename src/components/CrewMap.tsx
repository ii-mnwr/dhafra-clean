"use client";
import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, MapLayerMouseEvent } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Checkout, Pin } from "@/lib/store";

// Tal Moreeb dune, Liwa
const MOREEB: [number, number] = [54.258, 22.987];

export function CrewMap({ pins, checkouts, onSelect, failText }: { pins: Pin[]; checkouts: Checkout[]; onSelect?: (id: string) => void; failText: string }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const fitted = useRef(false);
  const [failed, setFailed] = useState(false);
  const ready = useRef(false);
  const data = useRef({ pins, checkouts });
  data.current = { pins, checkouts };
  const applyRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (!box.current) return;
    const css = getComputedStyle(document.documentElement);
    const madder = css.getPropertyValue("--madder").trim() || "#9e2b25";
    const palm = css.getPropertyValue("--palm").trim() || "#2f5d46";
    maplibregl.setWorkerUrl("/maplibre/worker.mjs");
    let m: maplibregl.Map;
    try {
    m = new maplibregl.Map({
      container: box.current,
      center: MOREEB,
      zoom: 13,
      attributionControl: { compact: true },
      style: {
        version: 8,
        sources: {
          sat: {
            type: "raster",
            tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
            tileSize: 256,
            maxzoom: 18,
            attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
          },
        },
        layers: [{ id: "sat", type: "raster", source: "sat", paint: { "raster-contrast": 0.08 } }],
      },
    });
    } catch {
      setFailed(true);
      return;
    }
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    m.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true } }), "top-right");
    m.on("load", () => {
      m.addSource("plots", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      m.addSource("pins", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      m.addLayer({ id: "plots", type: "circle", source: "plots", paint: { "circle-radius": 7, "circle-color": palm, "circle-stroke-color": "#fff8ee", "circle-stroke-width": 2 } });
      m.addLayer({
        id: "pins",
        type: "circle",
        source: "pins",
        paint: {
          "circle-radius": ["case", ["==", ["get", "status"], "open"], 10, 6],
          "circle-color": ["case", ["==", ["get", "status"], "open"], madder, palm],
          "circle-stroke-color": "#fff8ee",
          "circle-stroke-width": 2.5,
        },
      });
      m.on("click", "pins", (e: MapLayerMouseEvent) => {
        const id = e.features?.[0]?.properties?.id;
        if (id && onSelect) onSelect(String(id));
      });
      m.on("mouseenter", "pins", () => (m.getCanvas().style.cursor = "pointer"));
      m.on("mouseleave", "pins", () => (m.getCanvas().style.cursor = ""));
      ready.current = true;
      applyRef.current();
    });
    map.current = m;
    return () => m.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    applyRef.current = () => {
      const m = map.current;
      if (!m || !ready.current) return;
      const { pins, checkouts } = data.current;
      (m.getSource("pins") as GeoJSONSource | undefined)?.setData({
        type: "FeatureCollection",
        features: pins.filter((p) => p.lat != null && p.lng != null).map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lng!, p.lat!] }, properties: { id: p.id, status: p.status } })),
      });
      const latest = new Map<string, Checkout>();
      for (const c of checkouts) if (c.lat != null && !latest.has(c.plot)) latest.set(c.plot, c);
      (m.getSource("plots") as GeoJSONSource | undefined)?.setData({
        type: "FeatureCollection",
        features: [...latest.values()].filter((c) => c.clean).map((c) => ({ type: "Feature", geometry: { type: "Point", coordinates: [c.lng!, c.lat!] }, properties: { plot: c.plot } })),
      });
      const located = pins.filter((p) => p.lat != null && p.lng != null);
      if (!fitted.current && located.length) {
        const b = new maplibregl.LngLatBounds();
        located.forEach((p) => b.extend([p.lng!, p.lat!]));
        m.fitBounds(b, { padding: 60, maxZoom: 15, duration: 0 });
        fitted.current = true;
      }
    };
    applyRef.current();
  }, [pins, checkouts]);

  if (failed)
    return (
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 24, textAlign: "center" }} className="muted">
        {failText}
      </div>
    );
  return <div ref={box} style={{ position: "absolute", inset: 0 }} />;
}
