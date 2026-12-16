"use client";
import { useState } from "react";
import { useMounted } from "@/lib/hooks";
import { TopBar } from "@/components/TopBar";
import { Qr } from "@/components/v4/Qr";
import { DICTS, useI18n } from "@/lib/i18n";

const EN = DICTS.en, AR = DICTS.ar;

// Printable plot signs: the crest of the dune, goat-hair ink, both languages, a real QR to /p/CODE.
// One ink on crest-yellow card (or white paper), so any print shop in Liwa can make more.
export default function Plots() {
  const { t } = useI18n();
  const [prefix, setPrefix] = useState("TM");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(8);
  const [white, setWhite] = useState(false);
  const base = useMounted() ? process.env.NEXT_PUBLIC_SITE_URL || location.origin : "";
  const a = Math.max(1, Math.floor(from)), b = Math.max(a, Math.floor(to));
  const pre = prefix.toUpperCase() || "TM";
  const codes = Array.from({ length: Math.min(60, b - a + 1) }, (_, i) => `${pre}-${String(a + i).padStart(3, "0")}`);
  return (
    <main className="screen wide">
      <div className="no-print">
        <TopBar home />
        <h1 className="d1" style={{ fontSize: 56, margin: "8px 0 0" }}>{t.printTitle}</h1>
        <p className="dim" style={{ margin: "8px 0 0" }}>{t.printHint}</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end", margin: "16px 0 24px" }}>
          <label className="small">{t.prefix}<input className="in" value={prefix} onChange={(e) => setPrefix(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 6))} style={{ width: 104, display: "block" }} dir="ltr" /></label>
          <label className="small">{t.from}<input className="in" type="number" min={1} value={from} onChange={(e) => setFrom(+e.target.value || 1)} style={{ width: 96, display: "block" }} /></label>
          <label className="small">{t.to}<input className="in" type="number" min={1} value={to} onChange={(e) => setTo(+e.target.value || 1)} style={{ width: 96, display: "block" }} /></label>
          <label className="small" style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 52 }}>
            <input type="checkbox" checked={white} onChange={(e) => setWhite(e.target.checked)} style={{ width: 44, height: 44, margin: 0, accentColor: "var(--goat)" }} />{t.inkOnly}
          </label>
          <button className="btn" style={{ width: "auto", minHeight: 52, fontSize: 20, padding: "0 24px" }} onClick={() => print()}>{t.print}</button>
          <span className="dim">{codes.length} · max 60</span>
        </div>
      </div>
      <div className={`signs${white ? " white" : ""}`}>
        {codes.map((c) => (
          <article className="sign" key={c} lang="en" dir="ltr">
            <div className="top"><span>{EN.signPlot}</span><span lang="ar">{AR.signPlot}</span></div>
            <div className="d1 scode">{c}</div>
            {base && <Qr text={`${base}/p/${c}`} size={220} label={`${base}/p/${c}`} />}
            <div className="l1">{EN.signIn1}<br />{EN.signOut1}</div>
            <div className="l2" lang="ar" dir="rtl">{AR.signIn1}<br />{AR.signOut1}</div>
            <div className="url">{base.replace(/^https?:\/\//, "")}/p/{c}</div>
          </article>
        ))}
      </div>
    </main>
  );
}
