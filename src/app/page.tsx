"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TopBar } from "@/components/TopBar";
import { SaduBand } from "@/components/Sadu";
import { useI18n } from "@/lib/i18n";
import { usePoll, type Stats } from "@/lib/api";
import { safePlot } from "@/lib/time";

export default function Home() {
  const { t } = useI18n();
  const router = useRouter();
  const [code, setCode] = useState("");
  const { data } = usePoll<Stats>("/api/stats", 15000);
  const n = (v?: number) => (v == null ? "–" : v.toLocaleString());
  const valid = !!safePlot(code);
  return (
    <>
      <TopBar />
      <main className="wrap" style={{ paddingBlock: "28px 64px" }}>
        <div className="weave-col">
          <SaduBand blocks={3} filled={3} cell={5} />
          <div>
            <p className="eyebrow">{t.place}</p>
            <h1 className="h1">{t.tagline}</h1>
            <p className="lede">{t.homeLede}</p>
          </div>
        </div>

        <section className="stats" style={{ marginTop: 28 }} aria-live="polite">
          <div className="stat"><b>{n(data?.plots)}</b><span>{t.plotsChecked}</span></div>
          <div className="stat clean"><b>{n(data?.cleanPlots)}</b><span>{t.leftClean}</span></div>
          <div className="stat open"><b>{n(data?.pinsOpen)}</b><span>{t.pinsOpen}</span></div>
          <div className="stat"><b>{n(data?.pinsCleared)}</b><span>{t.pinsCleared}</span></div>
        </section>

        <form
          className="sheet"
          style={{ padding: 20, marginTop: 20 }}
          onSubmit={(e) => { e.preventDefault(); if (valid) router.push(`/p/${safePlot(code)}`); }}
        >
          <h2 className="h2">{t.imLeaving}</h2>
          <label className="field small muted" htmlFor="code">{t.enterPlot}</label>
          <input id="code" className="in code-in" value={code} onChange={(e) => setCode(e.target.value)} placeholder="TM-014" autoCapitalize="characters" autoComplete="off" inputMode="text" dir="ltr" />
          <button className="btn" style={{ marginTop: 12 }} disabled={!valid}>{t.go}</button>
        </form>

        <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
          <Link href="/pin" className="btn ghost">{t.pinLitter}</Link>
        </div>

        <nav className="small" style={{ display: "flex", gap: 16, marginTop: 28, flexWrap: "wrap" }}>
          <Link href="/crew">{t.crewMap}</Link>
          <Link href="/plots">{t.printQr}</Link>
        </nav>
      </main>
    </>
  );
}
