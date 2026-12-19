"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppFoot, PageWhy, TopBar } from "@/components/TopBar";
import { Picto } from "@/components/v4/Picto";
import { fill, useI18n } from "@/lib/i18n";
import { getLocation, send as sendJson, type Checkout, type Pin } from "@/lib/api";
import { clock, queue } from "@/lib/outbox";
import { getPass, newPass, removePass, savePass, type Pass } from "@/lib/passes";
import { addMyPin, removeMyPin } from "@/lib/mypins";
import { safePlot } from "@/lib/time";
import { PIN_KINDS, type PinKind } from "@/lib/constants";

type Sent = { id: string; token: string; coId?: string; coToken?: string; passBefore?: Pass | null; passId?: string };

function PinForm() {
  const { t } = useI18n();
  const sp = useSearchParams();
  const urlPlot = safePlot(sp.get("plot") ?? "") ?? undefined;
  const fromCheckout = sp.get("co") === "1" && !!urlPlot;
  const passId = sp.get("pass");
  const [kind, setKind] = useState<PinKind | null>(null);
  const [note, setNote] = useState("");
  const [loc, setLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locState, setLocState] = useState<"idle" | "busy" | "fail">("idle");
  const [state, setState] = useState<"form" | "sending" | "done" | "queued" | "error" | "busy" | "undone">("form");
  // No location and no plot in the link: the plot code from the nearest sign is the fallback.
  const [typed, setTyped] = useState("");
  const plot = urlPlot ?? (safePlot(typed) || undefined);
  const [sent, setSent] = useState<Sent | null>(null);
  const [coDone, setCoDone] = useState(false);

  async function locate() {
    setLocState("busy");
    try { setLoc(await getLocation()); setLocState("idle"); } catch { setLocState("fail"); }
  }
  // The plot code is enough: with a plot in the link (from the sign or check-out) the location is optional.
  const canSend = !!kind && (!!loc || !!urlPlot || (locState === "fail" && !!plot));

  async function send() {
    if (!canSend) return;
    setState("sending");
    const body = { ...(loc ?? {}), kind, note, plot };
    const r = await sendJson<{ pin: Pin; token: string }>("/api/pins", body);
    if (!r.ok && r.why === "offline") {
      // No signal: keep the pin (and the "left something" check-out) on this phone and send them later.
      queue("/api/pins", body);
      if (fromCheckout && !coDone) {
        const before = passId ? getPass(passId) : null;
        const at = clock();
        const p: Pass = { ...(before ?? newPass(plot!, at)), outAt: at, clean: false, pending: true };
        queue("/api/checkouts", { plot, clean: false, checkinId: before?.checkinId, ...(loc ?? {}) }, p.id);
        savePass(p);
        setCoDone(true);
      }
      return setState("queued");
    }
    if (!r.ok) return setState(r.why === "busy" ? "busy" : "error");
    const d = r.data;
    const s: Sent = { id: d.pin.id, token: d.token };
    // Remember the pin on this phone: My passes shows it until a crew collects it.
    addMyPin({ id: d.pin.id, t: d.pin.t, kind: d.pin.kind, plot: d.pin.plot });
    // Coming from check-out: record the plot as "left something" once, so it is on the crews' route.
    if (fromCheckout && !coDone) {
      const before = passId ? getPass(passId) : null;
      const cr = await sendJson<{ checkout: Checkout; token: string }>("/api/checkouts", { plot, clean: false, checkinId: before?.checkinId, ...(loc ?? {}) });
      const c = cr.ok ? cr.data : null;
      if (c) {
        s.coId = c.checkout.id;
        s.coToken = c.token;
        s.passBefore = before;
        const p: Pass = { ...(before ?? newPass(plot!, c.checkout.t)), outAt: c.checkout.t, clean: false, checkoutId: c.checkout.id, checkoutToken: c.token };
        savePass(p);
        s.passId = p.id;
        setCoDone(true);
      }
    }
    setSent(s);
    setState("done");
  }

  async function undo() {
    if (!sent) return;
    const r = await fetch(`/api/pins/${sent.id}`, { method: "DELETE", headers: { "x-undo-token": sent.token } }).catch(() => null);
    if (sent.coId) {
      await fetch(`/api/checkouts/${sent.coId}`, { method: "DELETE", headers: { "x-undo-token": sent.coToken ?? "" } }).catch(() => null);
      // Put the pass on this phone back the way it was.
      if (sent.passBefore) savePass(sent.passBefore);
      else if (sent.passId) removePass(sent.passId);
      setCoDone(false);
    }
    if (r?.ok) { removeMyPin(sent.id); setSent(null); setState("undone"); }
  }

  function reset() { setKind(null); setNote(""); setSent(null); setState("form"); }

  if (state === "queued")
    return (
      <>
        <div style={{ marginTop: 32 }}>
          <span className="pinm" style={{ width: 56, height: 56 }}><Picto kind={kind ?? "bags"} size={32} /></span>
          <h1 className="h3" role="status" style={{ marginTop: 24, fontSize: 32 }}>{t.savedOffline}</h1>
        </div>
        <div style={{ marginTop: "auto", paddingTop: 32, display: "grid", gap: 12 }}>
          <Link className="btn" href={fromCheckout ? "/pass" : "/"}>{t.finish}</Link>
        </div>
      </>
    );

  if (state === "done")
    return (
      <>
        <div style={{ marginTop: 32 }}>
          <span className="pinm" style={{ width: 56, height: 56 }}><Picto kind={kind ?? "bags"} size={32} /></span>
          <h1 className="h3" style={{ marginTop: 24, fontSize: 32 }}>{t.sentToCrew}</h1>
          <p className="lede" style={{ marginTop: 12 }}>{t.sentThanks}</p>
          {fromCheckout && plot && <p className="note">{fill(t.leftRecorded, { plot })}</p>}
        </div>
        <div style={{ marginTop: "auto", paddingTop: 32, display: "grid", gap: 12 }}>
          <button className="btn quiet" onClick={reset}>{t.another}</button>
          <Link className="btn" href={fromCheckout ? "/pass" : "/"}>{t.finish}</Link>
          <p className="dim" style={{ margin: 0, textAlign: "center" }}>{t.undoHint}</p>
          <button className="lnk" style={{ marginTop: 0 }} onClick={undo}>{t.undo}</button>
        </div>
      </>
    );

  return (
    <>
      {urlPlot && <p className="dim" style={{ margin: "16px 0 0" }}><span dir="ltr" className="mono">{urlPlot}</span></p>}
      <h1 className="d1" style={{ fontSize: 56, margin: "8px 0 0" }}>{t.pinTitle}</h1>
      <PageWhy>{t.pinWhy}</PageWhy>
      {state === "undone" && <p className="note" role="status">{t.undone}</p>}
      <span className="field" id="kind">{t.whatIsIt}</span>
      <div className="kinds" role="group" aria-labelledby="kind">
        {PIN_KINDS.map((k) => (
          <button key={k} type="button" className="kind" aria-pressed={kind === k} onClick={() => setKind(k)}>
            <Picto kind={k} size={28} />
            {t.kinds[k]}
          </button>
        ))}
      </div>
      <span className="field">{urlPlot ? t.whereOptional : t.where}</span>
      <button type="button" className={`btn quiet${loc ? " ok" : ""}`} onClick={locate} disabled={locState === "busy"}>
        {locState === "busy" ? t.locating : loc ? t.gotLoc : t.useGps}
      </button>
      {loc && <p className="dim mono" dir="ltr" style={{ margin: "8px 0 0" }}>{loc.lat.toFixed(5)}, {loc.lng.toFixed(5)}</p>}
      {locState === "fail" && !loc && (urlPlot ? <p className="note" role="alert">{fill(t.noGpsPlot, { plot: urlPlot })}</p> : (
        <>
          <p className="note" role="alert">{plot ? fill(t.noGpsPlot, { plot }) : t.noGpsTypePlot}</p>
          <label className="field" htmlFor="pinplot">{t.enterPlot}</label>
          <input id="pinplot" className="in code" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="TM-014" dir="ltr" autoCapitalize="characters" autoComplete="off" />
        </>
      ))}
      <label className="field" htmlFor="note">{t.note}</label>
      <textarea id="note" className="in" rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.notePh} />
      {state === "error" && <p className="err" role="alert">{t.failed}</p>}
      {state === "busy" && <p className="err" role="alert">{t.busy}</p>}
      {!kind && <p className="dim" style={{ margin: "24px 0 0" }}>{t.pickKindFirst}</p>}
      <button className="btn" style={{ marginTop: kind ? 24 : 8 }} disabled={!canSend || state === "sending"} onClick={send}>
        {state === "sending" ? t.sending : !loc && locState === "fail" && plot ? t.noGpsSend : t.send}
      </button>
    </>
  );
}

export default function PinPage() {
  return (
    <main className="screen">
      <TopBar home />
      <Suspense><PinForm /></Suspense>
      <AppFoot />
    </main>
  );
}
