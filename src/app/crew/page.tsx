"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { useI18n } from "@/lib/i18n";
import { usePoll, type Checkout, type Pin, type Stats } from "@/lib/api";

const CrewMap = dynamic(() => import("@/components/CrewMap").then((m) => m.CrewMap), { ssr: false });

function ago(t: number, d: { m: string; h: string; d: string; now: string }) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return d.now;
  if (s < 3600) return `${Math.floor(s / 60)} ${d.m}`;
  if (s < 86400) return `${Math.floor(s / 3600)} ${d.h}`;
  return `${Math.floor(s / 86400)} ${d.d}`;
}

export default function Crew() {
  const { t } = useI18n();
  const pins = usePoll<{ pins: Pin[] }>("/api/pins", 8000);
  const cos = usePoll<{ checkouts: Checkout[] }>("/api/checkouts", 15000);
  const stats = usePoll<Stats>("/api/stats", 15000);
  const [code, setCode] = useState("");
  const [saved, setSaved] = useState("");
  const [err, setErr] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  useEffect(() => setSaved(localStorage.getItem("mc-crew") ?? ""), []);

  const list = pins.data?.pins ?? [];
  const open = list.filter((p) => p.status === "open");
  const cleared = list.filter((p) => p.status === "cleared").slice(0, 10);

  async function act(id: string, method: "PATCH" | "DELETE", status?: "open" | "cleared") {
    setErr("");
    const r = await fetch(`/api/pins/${id}`, {
      method,
      headers: { "content-type": "application/json", "x-crew-code": saved },
      body: method === "PATCH" ? JSON.stringify({ status }) : undefined,
    });
    if (r.status === 401) setErr(t.wrongCode);
    pins.reload();
    stats.reload();
  }

  const Row = ({ p }: { p: Pin }) => (
    <li id={`pin-${p.id}`} style={sel === p.id ? { background: "var(--sand2)" } : undefined}>
      <span className={`dot ${p.status}`} />
      <div>
        <strong>{t.kinds[p.kind]}</strong>
        {p.plot && <span className="muted small" dir="ltr"> · {p.plot}</span>}
        {p.note && <div className="small">{p.note}</div>}
        <div className="small muted">
          {ago(p.t, t.ago)} ·{" "}
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`} target="_blank" rel="noopener">{p.lat.toFixed(4)}, {p.lng.toFixed(4)}</a>
        </div>
      </div>
      <div style={{ display: "grid", gap: 6 }}>
        {p.status === "open" ? (
          <button className="chip" onClick={() => act(p.id, "PATCH", "cleared")} disabled={!saved}>{t.markCleared}</button>
        ) : (
          <button className="chip" onClick={() => act(p.id, "PATCH", "open")} disabled={!saved}>{t.reopen}</button>
        )}
      </div>
    </li>
  );

  return (
    <>
      <TopBar back="/" />
      <main className="wrap wide" style={{ paddingBlock: "20px 64px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <h1 className="h1" style={{ fontSize: 36, margin: 0 }}>{t.crewTitle}</h1>
          <p className="muted small" style={{ margin: 0 }}>
            <b style={{ color: "var(--madder)" }}>{stats.data?.pinsOpen ?? "–"}</b> {t.pinsOpen} · <b style={{ color: "var(--palm)" }}>{stats.data?.pinsCleared ?? "–"}</b> {t.pinsCleared} · <b>{stats.data?.cleanPlots ?? "–"}/{stats.data?.plots ?? "–"}</b> {t.leftClean}
          </p>
        </div>
        <div className="crew-grid" style={{ marginTop: 16 }}>
          <div className="mapbox">
            <CrewMap pins={list} checkouts={cos.data?.checkouts ?? []} onSelect={(id) => { setSel(id); document.getElementById(`pin-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); }} />
          </div>
          <aside>
            {!saved && (
              <form className="sheet" style={{ padding: 14, marginBottom: 14 }} onSubmit={(e) => { e.preventDefault(); localStorage.setItem("mc-crew", code); setSaved(code); }}>
                <label className="field" htmlFor="cc" style={{ marginTop: 0 }}>{t.crewCode}</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input id="cc" className="in" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
                  <button className="chip">{t.save}</button>
                </div>
                <p className="small muted" style={{ margin: "6px 0 0" }}>{t.crewCodeHint}</p>
              </form>
            )}
            {err && <p role="alert" style={{ color: "var(--madder)" }}>{err} <button className="chip" onClick={() => { localStorage.removeItem("mc-crew"); setSaved(""); }}>{t.crewCode}</button></p>}
            <h2 className="h2">{t.open} · {open.length}</h2>
            {open.length === 0 ? <p className="muted">{t.noPins}</p> : <ul className="pinlist">{open.map((p) => <Row key={p.id} p={p} />)}</ul>}
            {cleared.length > 0 && (
              <>
                <h2 className="h2" style={{ marginTop: 24 }}>{t.cleared}</h2>
                <ul className="pinlist">{cleared.map((p) => <Row key={p.id} p={p} />)}</ul>
              </>
            )}
          </aside>
        </div>
      </main>
    </>
  );
}
