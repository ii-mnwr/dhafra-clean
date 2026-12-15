"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { SaduBand } from "@/components/Sadu";
import { useI18n } from "@/lib/i18n";
import { getLocation } from "@/lib/api";
import type { PinKind } from "@/lib/store";

const KINDS: PinKind[] = ["bags", "plastic", "fire", "glass", "bulky", "other"];

function PinForm() {
  const { t } = useI18n();
  const plot = useSearchParams().get("plot") ?? undefined;
  const [kind, setKind] = useState<PinKind | null>(null);
  const [note, setNote] = useState("");
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locState, setLocState] = useState<"idle" | "busy" | "fail">("idle");
  const [state, setState] = useState<"form" | "sending" | "done" | "error">("form");

  async function locate() {
    setLocState("busy");
    try { setLoc(await getLocation()); setLocState("idle"); } catch { setLocState("fail"); }
  }
  async function send() {
    if (!kind || !loc) return;
    setState("sending");
    const r = await fetch("/api/pins", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...loc, kind, note, plot }),
    }).catch(() => null);
    setState(r?.ok ? "done" : "error");
  }

  if (state === "done")
    return (
      <section className="sheet done-card">
        <div style={{ display: "flex", justifyContent: "center" }}><SaduBand blocks={2} filled={2} cell={5} /></div>
        <p className="eyebrow" style={{ marginTop: 18 }}>{t.sentToCrew}</p>
        <p className="lede">{t.sentThanks}</p>
        <button className="btn ghost" style={{ marginTop: 20 }} onClick={() => { setKind(null); setNote(""); setLoc(null); setState("form"); }}>{t.pinLitter}</button>
      </section>
    );

  return (
    <>
      {plot && <p className="eyebrow">{t.plot} <span dir="ltr">{plot}</span></p>}
      <h1 className="h1" style={{ fontSize: "clamp(30px,7vw,44px)" }}>{t.pinTitle}</h1>
      <label className="field">{t.whatIsIt}</label>
      <div className="kinds" role="group" aria-label={t.whatIsIt}>
        {KINDS.map((k) => (
          <button key={k} type="button" className="opt" aria-pressed={kind === k} onClick={() => setKind(k)}>{t.kinds[k]}</button>
        ))}
      </div>
      <label className="field">{t.where}</label>
      <button type="button" className="btn ghost" onClick={locate} disabled={locState === "busy"}>
        {locState === "busy" ? t.locating : loc ? `${t.gotLoc} ✓` : t.useGps}
      </button>
      {loc && <p className="small muted" dir="ltr" style={{ margin: "6px 0 0" }}>{loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}</p>}
      {locState === "fail" && <p className="small" role="alert" style={{ color: "var(--madder)" }}>{t.gpsFail}</p>}
      <label className="field" htmlFor="note">{t.note}</label>
      <textarea id="note" className="in" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} />
      {state === "error" && <p role="alert" style={{ color: "var(--madder)" }}>{t.failed}</p>}
      <button className="btn" style={{ marginTop: 20 }} disabled={!kind || !loc || state === "sending"} onClick={send}>
        {state === "sending" ? t.sending : t.send}
      </button>
    </>
  );
}

export default function PinPage() {
  return (
    <>
      <TopBar back="/" />
      <main className="wrap" style={{ paddingBlock: "24px 64px" }}>
        <Suspense><PinForm /></Suspense>
      </main>
    </>
  );
}
