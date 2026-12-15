"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { TopBar } from "@/components/TopBar";
import { SaduRule } from "@/components/Sadu";
import { useI18n } from "@/lib/i18n";

const AR = { l1: "مغادر؟ سجّل خروجك نظيفاً.", l2: "امسح الرمز، ثلاث لمسات، ٣٠ ثانية." };
const EN = { l1: "Leaving? Check out clean.", l2: "Scan, three taps, 30 seconds." };

export default function Plots() {
  const { t } = useI18n();
  const [prefix, setPrefix] = useState("TM");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(8);
  const [codes, setCodes] = useState<{ code: string; svg: string }[]>([]);

  useEffect(() => {
    const n = Math.max(0, Math.min(60, to - from + 1));
    const list = Array.from({ length: n }, (_, i) => `${prefix.toUpperCase()}-${String(from + i).padStart(3, "0")}`);
    Promise.all(
      list.map(async (code) => ({
        code,
        svg: await QRCode.toString(`${location.origin}/p/${code}`, { type: "svg", margin: 1, color: { dark: "#1b1712", light: "#ffffff" } }),
      })),
    ).then(setCodes);
  }, [prefix, from, to]);

  return (
    <>
      <TopBar back="/" />
      <main className="wrap wide" style={{ paddingBlock: "20px 64px" }}>
        <div className="no-print">
          <h1 className="h1" style={{ fontSize: 36 }}>{t.printTitle}</h1>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end", marginBottom: 20 }}>
            <label>{t.prefix}<input className="in" value={prefix} onChange={(e) => setPrefix(e.target.value.replace(/[^A-Za-z0-9]/g, "").slice(0, 6))} style={{ width: 100 }} dir="ltr" /></label>
            <label>{t.from}<input className="in" type="number" min={1} value={from} onChange={(e) => setFrom(+e.target.value || 1)} style={{ width: 90 }} /></label>
            <label>{t.to}<input className="in" type="number" min={1} value={to} onChange={(e) => setTo(+e.target.value || 1)} style={{ width: 90 }} /></label>
            <button className="chip" onClick={() => print()}>{t.print}</button>
          </div>
        </div>
        <div className="signs">
          {codes.map((c) => (
            <div className="sign" key={c.code}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18 }}>Moreeb Clean · مريب نظيف</div>
              <SaduRule />
              <div style={{ width: 170, margin: "12px auto 4px" }} dangerouslySetInnerHTML={{ __html: c.svg }} />
              <div className="code" dir="ltr">{c.code}</div>
              <div style={{ fontWeight: 600 }}>{EN.l1}</div>
              <div className="small">{EN.l2}</div>
              <div style={{ fontWeight: 600, marginTop: 6 }} dir="rtl" lang="ar">{AR.l1}</div>
              <div className="small" dir="rtl" lang="ar">{AR.l2}</div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
