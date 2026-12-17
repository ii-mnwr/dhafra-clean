"use client";
import { Fragment, useState } from "react";
import { useMounted } from "@/lib/hooks";
import { TopBar } from "@/components/TopBar";
import { Qr } from "@/components/v4/Qr";
import { DICTS, fill, useI18n } from "@/lib/i18n";
import { areaOf, canonPlot, registerRanges } from "@/lib/areas";
import { BOTH } from "@/lib/landing";
import { Mark } from "@/components/Brand";
import { Sym, SYM_KINDS, type SymKind } from "@/components/Symbols";

const EN = DICTS.en, AR = DICTS.ar;

const SYM_LABEL: Record<SymKind, "symCrest" | "symPlot" | "symFound" | "symInUse" | "symLitter" | "symRoute" | "symSpot"> = {
  crest: "symCrest", plot: "symPlot", found: "symFound", inuse: "symInUse", litter: "symLitter", route: "symRoute", spot: "symSpot",
};

// The collar (design/IDENTITY.md): a goat band carrying names reversed out and real data only.
function Collar({ right }: { right: React.ReactNode }) {
  return (
    <div className="sg-collar">
      <span className="sg-name"><Mark width={30} reverse /><span lang="ar" dir="rtl">{BOTH.brand.ar}</span></span>
      <span className="sg-data">{right}</span>
    </div>
  );
}
const SURVEY = <>TAL MOREEB · CREST 224 M<br />11 DEC 2026 – 2 JAN 2027</>;

// The front: collar, the plot code large enough to read from a car, its area, the promise in both scripts,
// the QR and the mark. A6, one ink on crest stock.
function SignFront({ code, base }: { code: string; base: string }) {
  const area = areaOf(code);
  return (
    <article className="sign" lang="en" dir="ltr">
      <Collar right={SURVEY} />
      <div className="sg-code">{code}</div>
      <div className="sg-mid">
        <div className="sg-area">{area ? <>{area.en.toUpperCase()} · <span lang="ar" dir="rtl">{area.ar}</span></> : <>PLOT · <span lang="ar">{AR.signPlot}</span></>}</div>
        <p className="sg-promise">{EN.signPromise}</p>
        <p className="sg-promise ar" lang="ar" dir="rtl">{AR.signPromise}</p>
      </div>
      <div className="sg-foot">
        {base ? <Qr text={`${base}/p/${code}`} size={150} label={`${base}/p/${code}`} /> : <div className="qr" />}
        <div className="sg-scan">
          <b>{EN.signScan}</b>
          <span lang="ar" dir="rtl">{AR.signScan}</span>
          <Mark width={56} />
        </div>
      </div>
      <div className="sg-url">{base.replace(/^https?:\/\//, "")}/p/{code}</div>
    </article>
  );
}

// The back: the map key, as on the margin of a survey sheet, in both scripts.
function SignBack({ className = "" }: { className?: string }) {
  return (
    <article className={`sign back ${className}`} lang="en" dir="ltr">
      <Collar right={<>MAP KEY · <span lang="ar">{AR.signKey}</span><br />22.981 N 53.787 E</>} />
      <ul className="sg-key">
        {SYM_KINDS.map((k) => (
          <li key={k}>
            <Sym kind={k} size={40} mono />
            <b>{EN[SYM_LABEL[k]]}</b>
            <span lang="ar" dir="rtl">{AR[SYM_LABEL[k]]}</span>
          </li>
        ))}
      </ul>
      <div className="sg-drawn">
        <p>{EN.signDrawn}</p>
        <p lang="ar" dir="rtl">{AR.signDrawn}</p>
      </div>
    </article>
  );
}

// Printable plot signs: a real QR to /p/CODE on each, and the map key printed after each one for the back.
// One ink on crest-yellow card (or white paper), so any print shop in Liwa can make more.
export default function Plots() {
  const { t } = useI18n();
  const [prefix, setPrefix] = useState("TM");
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(8);
  const [white, setWhite] = useState(false);
  const [backs, setBacks] = useState(true);
  const base = useMounted() ? process.env.NEXT_PUBLIC_SITE_URL || location.origin : "";
  const a = Math.max(1, Math.floor(from)), b = Math.max(a, Math.floor(to));
  const pre = prefix.toUpperCase() || "TM";
  const asked = Array.from({ length: Math.min(60, b - a + 1) }, (_, i) => `${pre}-${String(a + i).padStart(3, "0")}`);
  // Only codes in the plot register: a sign for any other code would be refused when scanned.
  const codes = asked.filter((c) => canonPlot(c) === c);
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
          <label className="small" style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 52 }}>
            <input type="checkbox" checked={backs} onChange={(e) => setBacks(e.target.checked)} style={{ width: 44, height: 44, margin: 0, accentColor: "var(--goat)" }} />{t.printBack}
          </label>
          <button className="btn" style={{ width: "auto", minHeight: 52, fontSize: 20, padding: "0 24px" }} onClick={() => print()}>{t.print}</button>
          <span className="dim">{codes.length} · max 60</span>
        </div>
        {codes.length < asked.length && <p className="note" role="status" style={{ margin: "0 0 24px" }}>{fill(t.notInRegister, { ranges: registerRanges() })}</p>}
      </div>
      <div className={`signs${white ? " white" : ""}`}>
        {codes.map((c) => (
          <Fragment key={c}>
            <SignFront code={c} base={base} />
            {/* printed straight after its front, so a two-sided print puts the key on the back */}
            {backs && <SignBack className="print-only" />}
          </Fragment>
        ))}
      </div>
      {backs && codes.length > 0 && (
        <section className="no-print" style={{ marginTop: 40 }}>
          <h2 className="h3">{t.backTitle}</h2>
          <p className="dim" style={{ margin: "8px 0 16px" }}>{t.backHint}</p>
          <div className={`signs${white ? " white" : ""}`}><SignBack /></div>
        </section>
      )}
    </main>
  );
}
