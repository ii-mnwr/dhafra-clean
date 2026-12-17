"use client";
import { useEffect, useState } from "react";

// The Done screen's dune: where this camp stamped, seen the way the crews see it. A static picture, not a map
// instance: nine Esri imagery tiles dimmed like the crew map's NIGHT paint, the real contour lines when the plot is
// inside the surveyed dune, and the plot marker turning from crest (checked in) to ghaf (left as found).
// The footprints, the tyre marks and the covered fire pit are drawn, not data: nothing on them is labelled.
const Z = 16;
const ESRI = (z: number, y: number, x: number) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
const CONTOUR_BOX = { w: 53.7452, e: 53.822, s: 22.9483, n: 23.019 }; // extent of /terrain/moreeb-contours.json (z15 x21276-21282 y14230-14236)

function tile(lat: number, lng: number) {
  const n = 2 ** Z;
  const r = (lat * Math.PI) / 180;
  return { x: ((lng + 180) / 360) * n, y: ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n };
}

type Line = { type: string; properties: { idx: number }; geometry: { coordinates: [number, number][] } };

export function TracksMap({ lat, lng, plot, checkedIn, labelIn, labelOut, label, credit, rtl = false }: {
  rtl?: boolean;
  lat: number;
  lng: number;
  plot: string;
  checkedIn: boolean;
  labelIn: string;
  labelOut: string;
  label: string; // the whole card, for screen readers
  credit: string;
}) {
  const c = tile(lat, lng);
  const fx = Math.floor(c.x) - 1, fy = Math.floor(c.y) - 1;
  // the plot's place inside the 768 px square of 3 × 3 tiles
  const ox = (c.x - fx) * 256, oy = (c.y - fy) * 256;
  const [lines, setLines] = useState<[string, string] | null>(null);
  useEffect(() => {
    if (lng < CONTOUR_BOX.w || lng > CONTOUR_BOX.e || lat < CONTOUR_BOX.s || lat > CONTOUR_BOX.n) return;
    let off = false;
    fetch("/terrain/moreeb-contours.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { features: Line[] } | null) => {
        if (off || !d) return;
        const out: [string, string] = ["", ""];
        for (const f of d.features) {
          const pts = f.geometry.coordinates.map(([g, a]) => { const p = tile(a, g); return [(p.x - fx) * 256, (p.y - fy) * 256]; });
          if (!pts.some(([x, y]) => Math.abs(x - ox) < 300 && Math.abs(y - oy) < 220)) continue;
          out[f.properties.idx ? 1 : 0] += pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
        }
        setLines(out);
      })
      .catch(() => {});
    return () => { off = true; };
  }, [lat, lng, fx, fy, ox, oy]);

  // drawn marks around the plot, in a 360 × 280 box centred on the marker; --x sets when the wind reaches each
  const marks = [
    { x: 40, d: <path d="M22 276 C 60 240, 104 200, 150 158" className="trail" /> },
    { x: 60, d: <path d="M40 282 C 80 246, 120 208, 162 166" className="trail" /> },
    { x: 120, d: <g className="feet"><ellipse cx="118" cy="120" rx="2.2" ry="4" /><ellipse cx="126" cy="114" rx="2.2" ry="4" /><ellipse cx="134" cy="124" rx="2.2" ry="4" /><ellipse cx="142" cy="118" rx="2.2" ry="4" /></g> },
    { x: 214, d: <g className="pit"><circle cx="214" cy="112" r="11" /><circle cx="214" cy="112" r="5" /></g> },
    { x: 236, d: <g className="feet"><ellipse cx="226" cy="160" rx="2.2" ry="4" /><ellipse cx="234" cy="166" rx="2.2" ry="4" /><ellipse cx="242" cy="158" rx="2.2" ry="4" /><ellipse cx="250" cy="164" rx="2.2" ry="4" /></g> },
  ];
  return (
    <div className="tmap" dir="ltr" role="img" aria-label={label}>
      <div className="tm-ground" style={{ transform: `translate(${-ox}px, ${-oy}px)` }} aria-hidden="true">
        <div className="tm-tiles night-img">
          {Array.from({ length: 9 }, (_, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} alt="" width={256} height={256} src={ESRI(Z, fy + Math.floor(i / 3), fx + (i % 3))} />
          ))}
        </div>
        {lines && (
          <svg className="tm-topo" width="768" height="768" viewBox="0 0 768 768">
            <path d={lines[0]} />
            <path className="idx" d={lines[1]} />
          </svg>
        )}
      </div>
      <svg className="tm-marks" width="360" height="280" viewBox="0 0 360 280" aria-hidden="true">
        {marks.map((m, i) => <g key={i} className="trk" style={{ "--x": m.x } as React.CSSProperties}>{m.d}</g>)}
      </svg>
      <div className="tm-wind" aria-hidden="true"><i /></div>
      <i className="tm-ring" aria-hidden="true" />
      <i className={`tm-plot ${checkedIn ? "open" : "none"}`} aria-hidden="true" />
      <i className="tm-plot ok" aria-hidden="true" />
      <span className="tm-lab" dir={rtl ? "rtl" : "ltr"} aria-hidden="true">
        <span className="tm-in"><b dir="ltr">{plot}</b>{checkedIn && <>{rtl ? "، " : " · "}<span>{labelIn}</span></>}</span>
        <span className="tm-out"><b dir="ltr">{plot}</b>{rtl ? "، " : " · "}<span>{labelOut}</span></span>
      </span>
      <span className="tm-credit" dir={rtl ? "rtl" : "ltr"}>{credit}</span>
    </div>
  );
}
