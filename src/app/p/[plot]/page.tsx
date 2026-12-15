"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { SaduBand } from "@/components/Sadu";
import { fill, useI18n } from "@/lib/i18n";
import { getLocation, type Checkout } from "@/lib/api";
import { ago, safePlot } from "@/lib/time";

type Ans = boolean | null;

export default function CheckoutPage() {
  const { t } = useI18n();
  const router = useRouter();
  const plot = safePlot(useParams().plot);
  const [code, setCode] = useState("");
  const [a, setA] = useState<Ans[]>([null, null, null]);
  const [state, setState] = useState<"form" | "sending" | "done" | "error" | "undone">("form");
  const [prev, setPrev] = useState<Checkout | null>(null);
  const [saved, setSaved] = useState<{ id: string; token: string } | null>(null);
  const loc = useRef<Promise<{ lat: number; lng: number } | null> | null>(null);

  useEffect(() => {
    if (!plot) return;
    fetch(`/api/checkouts?plot=${encodeURIComponent(plot)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const last = d.checkouts?.[0] as Checkout | undefined;
        if (last && Date.now() - last.t < 3 * 86400 * 1000) setPrev(last);
      })
      .catch(() => {});
  }, [plot]);

  if (!plot)
    return (
      <>
        <TopBar back="/" />
        <main className="wrap" style={{ paddingBlock: "28px 64px" }}>
          <h1 className="h1" style={{ fontSize: "clamp(28px,7vw,40px)" }}>{t.badPlot}</h1>
          <p className="lede">{t.badPlotHint}</p>
          <form onSubmit={(e) => { e.preventDefault(); const p = safePlot(code); if (p) router.push(`/p/${p}`); }} style={{ marginTop: 20 }}>
            <input className="in code-in" value={code} onChange={(e) => setCode(e.target.value)} placeholder="TM-014" dir="ltr" aria-label={t.enterPlot} />
            <button className="btn" style={{ marginTop: 12 }} disabled={!safePlot(code)}>{t.go}</button>
          </form>
        </main>
      </>
    );

  const filled = a.filter((x) => x === true).length;
  const anyNo = a.some((x) => x === false);
  const qs = [[t.q1, t.q1h], [t.q2, t.q2h], [t.q3, t.q3h]];
  const set = (i: number, v: boolean) => {
    // Ask for location early, while the camper is still ticking, so the final tap is instant.
    if (!loc.current) loc.current = getLocation().catch(() => null);
    setA((p) => p.map((x, j) => (j === i ? v : x)));
  };

  async function submit() {
    setState("sending");
    const l = await (loc.current ?? getLocation().catch(() => null));
    const r = await fetch("/api/checkouts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plot, clean: true, ...(l ?? {}) }),
    }).catch(() => null);
    if (r?.ok) {
      const d = await r.json();
      setSaved({ id: d.checkout.id, token: d.token });
      setState("done");
    } else setState("error");
  }

  async function undo() {
    if (!saved) return;
    const r = await fetch(`/api/checkouts/${saved.id}`, { method: "DELETE", headers: { "x-undo-token": saved.token } }).catch(() => null);
    if (r?.ok) { setSaved(null); setA([null, null, null]); setState("undone"); }
  }

  async function share() {
    const text = fill(t.shareText, { plot: plot! });
    const url = location.origin;
    if (navigator.share) await navigator.share({ text, url }).catch(() => {});
    else await navigator.clipboard?.writeText(`${text} ${url}`).catch(() => {});
  }

  if (state === "done")
    return (
      <>
        <TopBar back="/" />
        <main className="wrap" style={{ paddingBlock: "28px 64px" }}>
          <section className="sheet done-card">
            <div style={{ display: "flex", justifyContent: "center" }}><SaduBand blocks={4} filled={4} cell={5} tone="palm" /></div>
            <p className="eyebrow" style={{ marginTop: 18 }}>{t.checkedOut}</p>
            <div className="plot" dir="ltr">{plot}</div>
            <p className="lede">{fill(t.thanks, { plot })}</p>
            <button className="btn palm" style={{ marginTop: 20 }} onClick={share}>{t.share}</button>
            <p className="small muted" style={{ marginTop: 16 }}>{t.undoHint} <button className="chip" onClick={undo}>{t.undo}</button></p>
          </section>
        </main>
      </>
    );

  return (
    <>
      <TopBar back="/" />
      <main className="wrap" style={{ paddingBlock: "24px 64px" }}>
        <p className="eyebrow">{t.plot} <span dir="ltr">{plot}</span></p>
        <h1 className="h1" style={{ fontSize: "clamp(30px,7vw,44px)" }}>{t.checkTitle}</h1>
        {state === "undone" && <p className="small" role="status">{t.undone}</p>}
        {prev && (
          <p className="small sheet" style={{ padding: "10px 14px", margin: "0 0 12px" }} role="status">
            {fill(t.already, { when: ago(prev.t, t.ago) })} {t.againOk}
          </p>
        )}
        <div className="weave-col" style={{ marginTop: 20 }}>
          <SaduBand blocks={3} filled={filled} cell={5} />
          <div className="sheet" style={{ padding: 18 }}>
            {qs.map(([q, h], i) => (
              <div className="check" key={i}>
                <h3>{q}</h3>
                <p>{h}</p>
                <div className="seg" role="group" aria-label={q}>
                  <button type="button" className="opt yes" aria-pressed={a[i] === true} onClick={() => set(i, true)}>{t.yes}</button>
                  <button type="button" className="opt no" aria-pressed={a[i] === false} onClick={() => set(i, false)}>{t.no}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        {state === "error" && <p role="alert" style={{ color: "var(--madder)" }}>{t.failed}</p>}
        {anyNo && <p className="small" role="status" style={{ marginTop: 14 }}>{t.notYetHint}</p>}
        <button className="btn palm" style={{ marginTop: 20 }} disabled={filled < 3 || state === "sending"} onClick={submit}>
          {state === "sending" ? t.sending : t.leaveClean}
        </button>
        <Link className="btn ghost" style={{ marginTop: 10 }} href={`/pin?plot=${encodeURIComponent(plot)}&co=1`}>
          {t.leftSomething}
        </Link>
      </main>
    </>
  );
}
