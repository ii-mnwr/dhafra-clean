"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { SaduBand } from "@/components/Sadu";
import { fill, useI18n } from "@/lib/i18n";
import { getLocation } from "@/lib/api";
import { safePlot } from "@/lib/time";
import type { PinKind } from "@/lib/store";

const KINDS: PinKind[] = ["bags", "plastic", "fire", "glass", "bulky", "other"];

function PinForm() {
  const { t } = useI18n();
  const sp = useSearchParams();
  const plot = safePlot(sp.get("plot") ?? "") ?? undefined;
  const fromCheckout = sp.get("co") === "1" && !!plot;
  const [kind, setKind] = useState<PinKind | null>(null);
  const [note, setNote] = useState("");
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locState, setLocState] = useState<"idle" | "busy" | "fail">("idle");
  const [state, setState] = useState<"form" | "sending" | "done" | "error" | "undone">("form");
  const [sent, setSent] = useState<{ id: string; token: string; coId?: string; coToken?: string } | null>(null);
  const [coDone, setCoDone] = useState(false);

  async function locate() {
    setLocState("busy");
    try { setLoc(await getLocation()); setLocState("idle"); } catch { setLocState("fail"); }
  }
  const canSend = !!kind && (!!loc || (locState === "fail" && !!plot));

  async function send() {
    if (!canSend) return;
    setState("sending");
    const r = await fetch("/api/pins", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...(loc ?? {}), kind, note, plot }),
    }).catch(() => null);
    if (!r?.ok) return setState("error");
    const d = await r.json();
    const s: { id: string; token: string; coId?: string; coToken?: string } = { id: d.pin.id, token: d.token };
    // Coming from a check-out: record the plot as "left something" once, so it counts.
    if (fromCheckout && !coDone) {
      const c = await fetch("/api/checkouts", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plot, clean: false, ...(loc ?? {}) }),
      }).catch(() => null);
      if (c?.ok) { const cd = await c.json(); s.coId = cd.checkout.id; s.coToken = cd.token; setCoDone(true); }
    }
    setSent(s);
    setState("done");
  }

  async function undo() {
    if (!sent) return;
    const r = await fetch(`/api/pins/${sent.id}`, { method: "DELETE", headers: { "x-undo-token": sent.token } }).catch(() => null);
    if (sent.coId) {
      await fetch(`/api/checkouts/${sent.coId}`, { method: "DELETE", headers: { "x-undo-token": sent.coToken ?? "" } }).catch(() => null);
      setCoDone(false);
    }
    if (r?.ok) { setSent(null); setState("undone"); }
  }

  function reset() { setKind(null); setNote(""); setSent(null); setState("form"); }

  if (state === "done")
    return (
      <section className="sheet done-card">
        <div style={{ display: "flex", justifyContent: "center" }}><SaduBand blocks={2} filled={2} cell={5} /></div>
        <p className="eyebrow" style={{ marginTop: 18 }}>{t.sentToCrew}</p>
        <p className="lede">{t.sentThanks}</p>
        {fromCheckout && <p className="small" style={{ marginTop: 8 }}>{fill(t.leftRecorded, { plot: plot! })}</p>}
        <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
          <button className="btn ghost" onClick={reset}>{t.another}</button>
          <Link className="btn" href="/">{t.finish}</Link>
        </div>
        <p className="small muted" style={{ marginTop: 16 }}>{t.undoHint} <button className="chip" onClick={undo}>{t.undo}</button></p>
      </section>
    );

  return (
    <>
      {plot && <p className="eyebrow">{t.plot} <span dir="ltr">{plot}</span></p>}
      <h1 className="h1" style={{ fontSize: "clamp(30px,7vw,44px)" }}>{t.pinTitle}</h1>
      {state === "undone" && <p className="small" role="status">{t.undone}</p>}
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
      {locState === "fail" && (
        <p className="small" role="alert" style={{ color: plot ? "var(--ink)" : "var(--madder)" }}>
          {plot ? fill(t.noGpsPlot, { plot }) : t.gpsFail}
        </p>
      )}
      <label className="field" htmlFor="note">{t.note}</label>
      <textarea id="note" className="in" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} />
      {state === "error" && <p role="alert" style={{ color: "var(--madder)" }}>{t.failed}</p>}
      <button className="btn" style={{ marginTop: 20 }} disabled={!canSend || state === "sending"} onClick={send}>
        {state === "sending" ? t.sending : !loc && locState === "fail" && plot ? t.noGpsSend : t.send}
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
