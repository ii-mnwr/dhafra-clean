"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { TopBar } from "@/components/TopBar";
import { useI18n } from "@/lib/i18n";
import { usePoll, type Checkout, type Pin, type Stats } from "@/lib/api";
import { ago } from "@/lib/time";

const CrewMap = dynamic(() => import("@/components/CrewMap").then((m) => m.CrewMap), { ssr: false });

export default function Crew() {
  const { t } = useI18n();
  const pins = usePoll<{ pins: Pin[] }>("/api/pins", 8000);
  const cos = usePoll<{ checkouts: Checkout[] }>("/api/checkouts", 15000);
  const stats = usePoll<Stats>("/api/stats", 15000);
  const [code, setCode] = useState("");
  const [saved, setSaved] = useState("");
  const [checking, setChecking] = useState(false);
  const [err, setErr] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [tab, setTab] = useState<"pins" | "plots">("pins");
  useEffect(() => setSaved(localStorage.getItem("mc-crew") ?? ""), []);

  const list = pins.data?.pins ?? [];
  const open = list.filter((p) => p.status === "open");
  const cleared = list
    .filter((p) => p.status === "cleared")
    .sort((a, b) => (b.clearedAt ?? 0) - (a.clearedAt ?? 0))
    .slice(0, 30);
  const recent = (cos.data?.checkouts ?? []).slice(0, 50);

  async function saveCode(e: React.FormEvent) {
    e.preventDefault();
    setChecking(true);
    setErr("");
    const r = await fetch("/api/crew", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
    setChecking(false);
    if (r?.ok) { localStorage.setItem("mc-crew", code); setSaved(code); setCode(""); }
    else setErr(r ? t.wrongCode : t.failed);
  }
  function signOut() { localStorage.removeItem("mc-crew"); setSaved(""); }

  async function call(url: string, method: string, body?: object) {
    setErr("");
    const r = await fetch(url, {
      method,
      headers: { "content-type": "application/json", "x-crew-code": saved },
      body: body ? JSON.stringify(body) : undefined,
    }).catch(() => null);
    if (!r) setErr(t.failed);
    else if (r.status === 401) { setErr(t.wrongCode); signOut(); }
    pins.reload(); cos.reload(); stats.reload();
  }

  const Row = ({ p }: { p: Pin }) => (
    <li id={`pin-${p.id}`} style={sel === p.id ? { background: "var(--sand2)" } : undefined}>
      <span className={`dot ${p.status}`} />
      <div style={{ minWidth: 0 }}>
        <strong>{t.kinds[p.kind]}</strong>
        {p.plot && <span className="muted small" dir="ltr"> · {p.plot}</span>}
        {p.note && <div className="small" style={{ overflowWrap: "anywhere" }}>{p.note}</div>}
        <div className="small muted">
          {ago(p.status === "cleared" && p.clearedAt ? p.clearedAt : p.t, t.ago)} ·{" "}
          {p.lat != null && p.lng != null ? (
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`} target="_blank" rel="noopener" dir="ltr">{p.lat.toFixed(4)}, {p.lng.toFixed(4)}</a>
          ) : (
            <span>{t.noLoc}</span>
          )}
        </div>
      </div>
      {saved && (
        <div style={{ display: "grid", gap: 6, justifyItems: "end" }}>
          {p.status === "open" ? (
            <button className="chip" onClick={() => call(`/api/pins/${p.id}`, "PATCH", { status: "cleared" })}>{t.markCleared}</button>
          ) : (
            <button className="chip" onClick={() => call(`/api/pins/${p.id}`, "PATCH", { status: "open" })}>{t.reopen}</button>
          )}
          <button className="chip" style={{ borderStyle: "dashed" }} onClick={() => confirm(t.confirmRemove) && call(`/api/pins/${p.id}`, "DELETE")}>{t.remove}</button>
        </div>
      )}
    </li>
  );

  return (
    <>
      <TopBar back="/" />
      <main className="wrap wide" style={{ paddingBlock: "20px 64px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
          <h1 className="h1" style={{ fontSize: 36, margin: 0 }}>{t.crewTitle}</h1>
          <p className="muted small" style={{ margin: 0 }}>
            <b style={{ color: "var(--madder)" }}>{stats.data?.pinsOpen ?? "–"}</b> {t.pinsOpen} · <b style={{ color: "var(--palm)" }}>{stats.data?.pinsCleared ?? "–"}</b> {t.pinsCleared} · <b dir="ltr">{stats.data?.cleanPlots ?? "–"}/{stats.data?.plots ?? "–"}</b> {t.leftClean}
          </p>
        </div>
        <div className="crew-grid" style={{ marginTop: 16 }}>
          <div className="mapbox">
            <CrewMap failText={t.mapFail} pins={list} checkouts={cos.data?.checkouts ?? []} onSelect={(id) => { setTab("pins"); setSel(id); setTimeout(() => document.getElementById(`pin-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50); }} />
          </div>
          <aside style={{ minWidth: 0 }}>
            {!saved ? (
              <form className="sheet" style={{ padding: 14, marginBottom: 14 }} onSubmit={saveCode}>
                <label className="field" htmlFor="cc" style={{ marginTop: 0 }}>{t.crewCode}</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input id="cc" className="in" type="password" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
                  <button className="chip" disabled={!code || checking}>{checking ? t.checking : t.save}</button>
                </div>
                <p className="small muted" style={{ margin: "6px 0 0" }}>{t.crewCodeHint}</p>
              </form>
            ) : (
              <p className="small" style={{ display: "flex", justifyContent: "flex-end", margin: "0 0 10px" }}>
                <button className="chip" onClick={signOut}>{t.signOut}</button>
              </p>
            )}
            {err && <p role="alert" style={{ color: "var(--madder)" }}>{err}</p>}
            <div className="seg" role="tablist" style={{ marginBottom: 12 }}>
              <button role="tab" className="opt" aria-pressed={tab === "pins"} aria-selected={tab === "pins"} onClick={() => setTab("pins")}>{t.open} · {open.length}</button>
              <button role="tab" className="opt" aria-pressed={tab === "plots"} aria-selected={tab === "plots"} onClick={() => setTab("plots")}>{t.checkouts}</button>
            </div>
            {tab === "pins" ? (
              <>
                {open.length === 0 ? <p className="muted">{t.noPins}</p> : <ul className="pinlist">{open.map((p) => <Row key={p.id} p={p} />)}</ul>}
                {cleared.length > 0 && (
                  <>
                    <h2 className="h2" style={{ marginTop: 24 }}>{t.cleared}</h2>
                    <ul className="pinlist">{cleared.map((p) => <Row key={p.id} p={p} />)}</ul>
                  </>
                )}
              </>
            ) : (
              <ul className="pinlist">
                {recent.map((c) => (
                  <li key={c.id}>
                    <span className={`dot ${c.clean ? "cleared" : ""}`} />
                    <div>
                      <strong dir="ltr">{c.plot}</strong> <span className="small">· {c.clean ? t.clean : t.notClean}</span>
                      <div className="small muted">{ago(c.t, t.ago)}{c.lat == null ? ` · ${t.noLoc}` : ""}</div>
                    </div>
                    {saved && <button className="chip" style={{ borderStyle: "dashed" }} onClick={() => confirm(t.confirmRemoveCo) && call(`/api/checkouts/${c.id}`, "DELETE")}>{t.remove}</button>}
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </main>
    </>
  );
}
