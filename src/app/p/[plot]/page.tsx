"use client";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { TopBar } from "@/components/TopBar";
import { SaduBand } from "@/components/Sadu";
import { fill, useI18n } from "@/lib/i18n";
import { getLocation } from "@/lib/api";

type Ans = boolean | null;

export default function Checkout() {
  const { t } = useI18n();
  const router = useRouter();
  const plot = decodeURIComponent(String(useParams().plot ?? "")).toUpperCase();
  const [a, setA] = useState<Ans[]>([null, null, null]);
  const [state, setState] = useState<"form" | "sending" | "done" | "error">("form");
  const filled = a.filter((x) => x === true).length;
  const allYes = filled === 3;
  const qs = [
    [t.q1, t.q1h],
    [t.q2, t.q2h],
    [t.q3, t.q3h],
  ];
  const set = (i: number, v: boolean) => setA((p) => p.map((x, j) => (j === i ? v : x)));

  async function submit() {
    setState("sending");
    const loc = await getLocation().catch(() => null);
    const r = await fetch("/api/checkouts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plot, clean: true, ...(loc ?? {}) }),
    }).catch(() => null);
    setState(r?.ok ? "done" : "error");
  }

  async function share() {
    const text = fill(t.shareText, { plot });
    const url = location.origin;
    if (navigator.share) await navigator.share({ text, url }).catch(() => {});
    else await navigator.clipboard?.writeText(`${text} ${url}`);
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
        <button className="btn palm" style={{ marginTop: 20 }} disabled={!allYes || state === "sending"} onClick={submit}>
          {state === "sending" ? t.sending : t.leaveClean}
        </button>
        <button className="btn ghost" style={{ marginTop: 10 }} onClick={() => router.push(`/pin?plot=${encodeURIComponent(plot)}`)}>
          {t.leftSomething}
        </button>
      </main>
    </>
  );
}
