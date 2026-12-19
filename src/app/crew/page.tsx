"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useMounted, useNow } from "@/lib/hooks";
import Link from "next/link";
import { PageWhy, TopBar } from "@/components/TopBar";
import { Picto } from "@/components/v4/Picto";
import { fill, useI18n } from "@/lib/i18n";
import { getLocation, usePoll, type Checkin, type Checkout, type Pin } from "@/lib/api";
import { HOUR, needsCrew, resolveCheckins } from "@/lib/season";
import { ROUTE_HOURS } from "@/lib/constants";
import { fmtAgo, fmtBags, fmtDay, fmtEntries, fmtNum, fmtParty, fmtTime, sep } from "@/lib/fmt";
import type { MapPin, MapPlot } from "@/components/CrewMap";

// Crews see their own check next to each visit (GET /api/checkouts with the crew code).
type CrewCheckout = Checkout & { check?: { clean: boolean; bags: number; t: number } | null };

const CrewMap = dynamic(() => import("@/components/CrewMap").then((m) => m.CrewMap), { ssr: false });

// One stop per plot: every unstamped check-in on it and every open pin that names it are one visit for the crew.
// A pin with no plot (or on a plot with no open check-in) is its own stop.
type Stop =
  | { type: "plot"; id: string; plot: string; t: number; lat?: number; lng?: number; cis: Checkin[]; pins: Pin[] }
  | { type: "pin"; id: string; plot?: string; t: number; lat?: number; lng?: number; pin: Pin };

function km(a: { lat: number; lng: number }, b: { lat?: number; lng?: number }) {
  if (b.lat == null || b.lng == null) return Infinity;
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const dirUrl = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

export default function Crew() {
  const { t, lang } = useI18n();
  const S = sep(lang);
  const [code, setCode] = useState("");
  const [savedState, setSaved] = useState<string | null>(null);
  const mounted = useMounted();
  const saved = savedState ?? (mounted ? localStorage.getItem("mc-crew") ?? "" : "");
  // Signed in with the judges' code: the server shows and changes the demo plots only (TM-900–TM-949).
  const [judgeState, setJudge] = useState<boolean | null>(null);
  const judge = !!saved && (judgeState ?? (mounted ? localStorage.getItem("mc-crew-judge") === "1" : false));
  // Crew-only data: sent with the saved crew code, nothing is fetched before sign-in.
  const pins = usePoll<{ pins: Pin[] }>("/api/pins", 8000, saved);
  const cos = usePoll<{ checkouts: CrewCheckout[] }>("/api/checkouts", 10000, saved);
  // The plot check: which visit is open for checking, and the bag count on the stepper.
  const [checking2, setChecking2] = useState<string | null>(null);
  const [bags, setBags] = useState(0);
  const cis = usePoll<{ checkins: Checkin[] }>("/api/checkins", 10000, saved);
  const [checking, setChecking] = useState(false);
  const [err, setErr] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [tab, setTab] = useState<"route" | "pins" | "plots" | "draw">("route");
  const [drawAll, setDrawAll] = useState(false);
  const [minHState, setMinH] = useState<number | null>(null);
  // Judges' test visits are minutes old, so their route starts at "any age".
  const minH = minHState ?? (judge ? 0 : ROUTE_HOURS);
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null);
  const [locBusy, setLocBusy] = useState(false);
  const now = useNow();

  const pinList = useMemo(() => pins.data?.pins ?? [], [pins.data]);
  const coList = useMemo(() => cos.data?.checkouts ?? [], [cos.data]);
  const ciList = useMemo(() => cis.data?.checkins ?? [], [cis.data]);
  const resolved = useMemo(() => resolveCheckins(ciList, coList), [ciList, coList]);

  // The morning route: plots checked in and never stamped (older than the chosen hours, not walked by a crew),
  // and every open litter pin. Nearest first from the crew's own location when they share it, else oldest first.
  const openCis = useMemo(() => resolved.filter(needsCrew).map((r) => r.ci), [resolved]);
  const stops: Stop[] = useMemo(() => {
    const byPlot = new Map<string, Extract<Stop, { type: "plot" }>>();
    for (const ci of openCis.filter((c) => now - c.t >= minH * HOUR).sort((a, b) => a.t - b.t)) {
      const st = byPlot.get(ci.plot);
      if (st) { st.cis.push(ci); if (st.lat == null && ci.lat != null) { st.lat = ci.lat; st.lng = ci.lng; } }
      else byPlot.set(ci.plot, { type: "plot", id: ci.id, plot: ci.plot, t: ci.t, lat: ci.lat, lng: ci.lng, cis: [ci], pins: [] });
    }
    const loose: Stop[] = [];
    for (const p of pinList.filter((x) => x.status === "open")) {
      const st = p.plot ? byPlot.get(p.plot) : undefined;
      if (st) { st.pins.push(p); if (st.lat == null && p.lat != null) { st.lat = p.lat; st.lng = p.lng; } }
      else loose.push({ type: "pin", id: p.id, plot: p.plot, t: p.t, lat: p.lat, lng: p.lng, pin: p });
    }
    const s: Stop[] = [...byPlot.values(), ...loose];
    return s.sort((a, b) => (me ? km(me, a) - km(me, b) || a.t - b.t : a.t - b.t));
  }, [openCis, pinList, now, minH, me]);
  // Unstamped plots the hours filter hides right now: the empty route says so instead of "nothing to do".
  const hiddenN = useMemo(() => new Set(openCis.filter((c) => now - c.t < minH * HOUR).map((c) => c.plot)).size, [openCis, now, minH]);
  const stats = usePoll<{ ledger: { bagsToday: number } }>("/api/stats", 15000, saved);
  // The pilot reward's draw list: codes and entries only.
  // Tonight's wall with stamp ids (crew only), so a rude or wrong name can be taken off.
  type WallE = { name: string; t: number; id?: string };
  const wall = usePoll<{ real: { named: WallE[] }; test: { named: WallE[] } }>("/api/wall", 20000, saved);
  async function hideName(id: string) {
    const r = await fetch("/api/wall", { method: "POST", headers: { "content-type": "application/json", "x-crew-code": saved }, body: JSON.stringify({ id, hide: true }) }).catch(() => null);
    if (!r?.ok) setErr(t.failed);
    void wall.reload();
  }
  const draw = usePoll<{ draw: { code: string; entries: number; t: number }[]; entries: number }>(`/api/draw${drawAll ? "?all=1" : ""}`, 20000, saved);
  // Litter hotspots: every located report this season, open or cleared.
  const [showHeat, setShowHeat] = useState(false);
  const heat: [number, number][] = useMemo(() => pinList.filter((p) => p.lat != null && p.lng != null).map((p) => [p.lng!, p.lat!]), [pinList]);
  // Clearing a stop or a pin asks how many bags first.
  const [clearing, setClearing] = useState<string | null>(null);

  // Map: latest state of every located plot, plus pins. Route stops carry their number.
  const mapPlots: MapPlot[] = useMemo(() => {
    const num = new Map(stops.map((s, i) => [s.id, i + 1]));
    const out: MapPlot[] = [];
    for (const r of resolved) {
      const lat = r.ci.lat ?? r.out?.lat, lng = r.ci.lng ?? r.out?.lng;
      if (lat == null || lng == null || (!r.out && r.ci.clearedAt)) continue; // cleared by a crew: off the map
      out.push({ id: r.ci.id, plot: r.ci.plot, lat, lng, clean: !!(r.out?.clean && !r.out.early), n: num.get(r.ci.id) });
    }
    const linked = new Set(resolved.map((r) => r.out?.id));
    for (const c of coList) if (!linked.has(c.id) && c.lat != null && c.lng != null) out.push({ id: c.id, plot: c.plot, lat: c.lat, lng: c.lng, clean: c.clean });
    return out;
  }, [resolved, coList, stops]);
  const num = useMemo(() => {
    const m = new Map<string, number>();
    stops.forEach((s, i) => { m.set(s.id, i + 1); if (s.type === "plot") { s.cis.forEach((c) => m.set(c.id, i + 1)); s.pins.forEach((p) => m.set(p.id, i + 1)); } });
    return m;
  }, [stops]);
  const mapPins: MapPin[] = useMemo(() => pinList.filter((p) => p.lat != null && p.lng != null).map((p) => ({ id: p.id, kind: p.kind, lat: p.lat!, lng: p.lng!, open: p.status === "open", n: num.get(p.id) })), [pinList, num]);
  const route: [number, number][] = useMemo(() => stops.filter((s) => s.lat != null && s.lng != null).map((s) => [s.lng!, s.lat!]), [stops]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setChecking(true);
    setErr("");
    const r = await fetch("/api/crew", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
    setChecking(false);
    if (r?.ok) {
      const isJudge = !!(await r.json().catch(() => null))?.judge;
      if (isJudge) localStorage.setItem("mc-crew-judge", "1"); else localStorage.removeItem("mc-crew-judge");
      localStorage.setItem("mc-crew", code); setJudge(isJudge); setSaved(code); setCode("");
    }
    else setErr(!r ? t.failed : r.status === 429 ? t.busy : t.wrongCode);
  }
  function signOut() { localStorage.removeItem("mc-crew"); localStorage.removeItem("mc-crew-judge"); setJudge(null); setSaved(""); }

  async function call(url: string, method: string, body?: object) {
    setErr("");
    const r = await fetch(url, { method, headers: { "content-type": "application/json", "x-crew-code": saved }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    if (!r) setErr(t.failed);
    else if (r.status === 401) { setErr(t.wrongCode); signOut(); }
    pins.reload(); cos.reload(); cis.reload(); stats.reload();
  }
  const remove = (url: string) => confirm(t.confirmRemove) && call(url, "DELETE");
  // Clear a whole stop: every check-in and pin on it, with the bags counted once (on the first item).
  async function clearStop(cis: Checkin[], ps: Pin[], n: number) {
    setClearing(null);
    let left = n;
    for (const c of cis) { await call(`/api/checkins/${c.id}`, "PATCH", { cleared: true, bags: left }); left = 0; }
    for (const p of ps) { await call(`/api/pins/${p.id}`, "PATCH", { status: "cleared", bags: left }); left = 0; }
  }
  const BagForm = ({ label, onDone }: { label: string; onDone: (n: number) => void }) => (
    <div className="ccheck" role="group" aria-label={label}>
      <p style={{ margin: 0, fontWeight: 650 }}>{label}</p>
      <div className="step">
        <span>{t.bagsLabel}</span>
        <span className="b" role="group" aria-label={t.bagsLabel}>
          <button type="button" aria-label={t.fewerBags} disabled={bags <= 0} onClick={() => setBags((n) => Math.max(0, n - 1))}>−</button>
          <output aria-live="polite">{fmtNum(bags, lang)}</output>
          <button type="button" aria-label={t.moreBags} disabled={bags >= 20} onClick={() => setBags((n) => Math.min(20, n + 1))}>+</button>
        </span>
      </div>
      <div className="ccheck-acts">
        <button className="clr fill" onClick={() => onDone(bags)}>{t.markCleared}</button>
        <button className="clr plain" onClick={() => setClearing(null)}>{t.cancel}</button>
      </div>
    </div>
  );

  // Arrow keys move between tabs (WAI-ARIA tabs pattern); direction follows the reading direction.
  function onTabKey(e: React.KeyboardEvent) {
    const order = ["route", "pins", "plots", "draw"] as const;
    const fwd = lang === "ar" ? "ArrowLeft" : "ArrowRight", back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
    if (e.key !== fwd && e.key !== back) return;
    const next = order[(order.indexOf(tab) + (e.key === fwd ? 1 : order.length - 1)) % order.length];
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  async function nearest() {
    setLocBusy(true);
    try { setMe(await getLocation()); } catch { setErr(t.gpsFail); }
    setLocBusy(false);
  }

  function select(id: string) {
    setSel(id);
    const inRoute = stops.some((s) => s.id === id);
    setTab(inRoute ? "route" : pinList.some((p) => p.id === id) ? "pins" : "plots");
    setTimeout(() => document.getElementById(`row-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  }

  const mark = (s: { lat?: number; lng?: number }) => s.lat != null && s.lng != null;
  const Marker = ({ pin, clean }: { pin?: Pin; clean?: boolean }) =>
    pin ? <span className={`pinm${pin.status === "open" ? "" : " ok"}`}><Picto kind={pin.kind} size={18} /></span> : <i className={`mk${clean ? " ok" : ""}`} style={{ margin: "0 8px" }} />;

  const routeList = (
    <>
      <div className="toolbar">
        <span>{t.unstampedFor}</span>
        <div className="seg" role="group" aria-label={t.unstampedFor}>
          {[0, 6, 12].map((h) => (
            <button key={h} aria-pressed={minH === h} onClick={() => setMinH(h)}>{h ? fill(t.hours, { n: fmtNum(h, lang) }) : t.anyAge}</button>
          ))}
        </div>
        <button className="clr plain" onClick={() => (me ? setMe(null) : nearest())} aria-pressed={!!me} disabled={locBusy}>
          {locBusy ? t.locating : t.sortNear}
        </button>
      </div>
      {!saved ? (
        <p className="dim">{t.crewSignInFirst}</p>
      ) : stops.length === 0 ? (
        <p className="dim">{hiddenN ? fill(t.routeHidden, { n: fmtNum(hiddenN, lang), h: fmtNum(minH, lang) }) : t.routeEmpty}</p>
      ) : (
        <ol className="stops">
          {stops.map((s, i) => (
            <li key={s.id} id={`row-${s.id}`} className={`stopr${sel === s.id ? " sel" : ""}`}>
              {s.type === "pin" ? <Marker pin={s.pin} /> : <Marker />}
              <div style={{ minWidth: 0 }}>
                <b>{fill(t.stop, { n: fmtNum(i + 1, lang) })}{S}<span dir="ltr">{s.plot ?? (s.type === "pin" ? t.kinds[s.pin.kind] : "")}</span></b>
                {s.type === "pin" && s.plot && <span className="meta">{t.kinds[s.pin.kind]}</span>}
                <span className="meta">
                  {s.type === "plot" ? `${fill(t.inNoStamp, { when: fmtDay(s.t, lang) })}${S}${s.cis.some((c) => c.people) ? fmtParty(s.cis.reduce((n, c) => n + (c.people ?? 0), 0), lang) : t.partyUnknown}${s.cis.length > 1 ? `${S}${fill(t.campsN, { n: fmtNum(s.cis.length, lang) })}` : ""}` : fill(t.pinnedWhen, { when: fmtAgo(s.t, lang) })}
                  {!mark(s) && `${S}${t.noLoc}`}
                </span>
                {s.type === "plot" && s.pins.map((p) => <span key={p.id} className="meta"><Picto kind={p.kind} size={14} /> {t.kinds[p.kind]}{p.note && `${S}${p.note}`}</span>)}
                {s.type === "pin" && s.pin.note && <span className="note2">{s.pin.note}</span>}
              </div>
              <div className="acts">
                {saved && clearing !== s.id && <button className="clr" onClick={() => { setClearing(s.id); setBags(0); }}>{t.markCleared}</button>}
                {mark(s) && <a className="clr plain" href={dirUrl(s.lat!, s.lng!)} target="_blank" rel="noopener">{t.directions}</a>}
              </div>
              {saved && clearing === s.id && (
                <BagForm label={fill(t.clearH, { plot: s.plot ?? t.kinds[s.type === "pin" ? s.pin.kind : "other"] })} onDone={(n) => (s.type === "plot" ? clearStop(s.cis, s.pins, n) : clearStop([], [s.pin], n))} />
              )}
            </li>
          ))}
        </ol>
      )}
    </>
  );

  const openPins = pinList.filter((p) => p.status === "open");
  // Cleared pins stay in view: clearing books a line above the entry, it never removes it (field-book rule).
  const clearedPins = pinList.filter((p) => p.status === "cleared").sort((a, b) => (b.clearedAt ?? 0) - (a.clearedAt ?? 0));
  const PinRow = ({ p }: { p: Pin }) => {
    const struck = p.status === "cleared";
    return (
    <li id={`row-${p.id}`} className={`stopr${sel === p.id ? " sel" : ""}${struck ? " struck" : ""}`}>
      <Marker pin={p} />
      <div style={{ minWidth: 0 }}>
        {/* the correction is booked above the entry; the entry gets one line through it and stays readable */}
        {struck && <span className="booked">{p.clearedAt ? fill(t.clearedBooked, { time: `${fmtDay(p.clearedAt, lang)} ${fmtTime(p.clearedAt, lang)}` }) : t.cleared}{/* bags of a whole stop are counted once, on its first item, so a pin with 0 says nothing rather than "no bags" */}{!!p.bags && `${S}${fmtBags(p.bags, lang)}`}</span>}
        {struck ? (
          <>
            <b><s>{t.kinds[p.kind]}{p.plot && <>{S}<span dir="ltr">{p.plot}</span></>}{S}{fmtTime(p.t, lang)}</s></b>
            <span className="meta"><s>{fill(t.pinnedWhen, { when: fmtAgo(p.t, lang) })}{p.lat == null && `${S}${t.noLoc}`}</s></span>
            {p.note && <span className="note2"><s>{p.note}</s></span>}
          </>
        ) : (
          <>
            <b>{t.kinds[p.kind]}{p.plot && <>{S}<span dir="ltr">{p.plot}</span></>}</b>
            <span className="meta">{fill(t.pinnedWhen, { when: fmtAgo(p.t, lang) })}{p.lat == null && `${S}${t.noLoc}`}</span>
            {p.note && <span className="note2">{p.note}</span>}
          </>
        )}
      </div>
      {saved && (
        <div className="acts">
          {p.status === "open" ? (
            clearing !== p.id && <button className="clr" onClick={() => { setClearing(p.id); setBags(0); }}>{t.markCleared}</button>
          ) : (
            <button className="clr plain" onClick={() => call(`/api/pins/${p.id}`, "PATCH", { status: "open" })}>{t.reopen}</button>
          )}
          {clearing !== p.id && <button className="clr danger" onClick={() => remove(`/api/pins/${p.id}`)}>{t.remove}</button>}
        </div>
      )}
      {saved && clearing === p.id && <BagForm label={fill(t.clearH, { plot: p.plot ?? t.kinds[p.kind] })} onDone={(n) => clearStop([], [p], n)} />}
    </li>
    );
  };

  return (
    <main className="screen wide">
      <TopBar home />
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap", margin: "8px 0 16px" }}>
        <h1 className="d1" style={{ fontSize: 56, margin: 0 }}>{t.crew}</h1>
        {saved && !judge && <span className="bagsday">{fill(t.bagsToday, { n: fmtNum(stats.data?.ledger.bagsToday ?? 0, lang) })}</span>}
        {saved && <button className="clr plain" onClick={signOut}>{t.signOut}</button>}
      </div>
      {!saved && (
        <div style={{ maxWidth: 480, marginBottom: 16 }}>
          <PageWhy style={{ marginTop: 0 }}>{t.crewWhy}</PageWhy>
          <p className="dim" style={{ margin: "8px 0 0" }}><Link href="/" style={{ color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 }}>{t.crewNotCamper}</Link></p>
        </div>
      )}
      {!saved && (
        <form onSubmit={signIn} style={{ marginBottom: 16, maxWidth: 480 }}>
          <label className="field" htmlFor="cc" style={{ marginTop: 0 }}>{t.crewCode}</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input id="cc" className="in" type="password" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
            <button className="btn" style={{ width: "auto", minHeight: 52, fontSize: 20, padding: "0 20px" }} disabled={!code || checking}>{checking ? t.checking : t.signIn}</button>
          </div>
          <p className="dim" style={{ margin: "8px 0 0" }}>{t.crewCodeHint}</p>
        </form>
      )}
      {judge && <p className="note" role="status" style={{ margin: "0 0 16px" }}>{t.judgeNote}</p>}
      {err && <p className="err" role="alert">{err}</p>}
      <div className="crew-grid">
        <div className="mapbox">
          <CrewMap plots={mapPlots} pins={mapPins} route={route} onSelect={select} failText={t.mapFail} legend={{ open: t.legendOpen, clean: t.legendClean, litter: t.legendLitter }} heat={heat} showHeat={showHeat} />
        </div>
        <section style={{ minWidth: 0 }}>
          {saved && (
            <div className="toolbar" style={{ marginBottom: 8 }}>
              <button className="clr plain" aria-pressed={showHeat} onClick={() => setShowHeat((v) => !v)}>{showHeat ? t.heatOff : t.heatOn}</button>
              <a className="clr plain" href="/api/geo" target="_blank" rel="noopener">{t.geoFeed}</a>
            </div>
          )}
          <div className="seg" role="tablist" aria-label={t.crew} style={{ marginBottom: 8 }}>
            <button role="tab" id="tab-route" aria-controls="panel-route" aria-selected={tab === "route"} tabIndex={tab === "route" ? 0 : -1} onClick={() => setTab("route")} onKeyDown={onTabKey}>{t.routeTab}{stops.length > 0 && <>{S}{fmtNum(stops.length, lang)}</>}</button>
            <button role="tab" id="tab-pins" aria-controls="panel-pins" aria-selected={tab === "pins"} tabIndex={tab === "pins" ? 0 : -1} onClick={() => setTab("pins")} onKeyDown={onTabKey}>{t.pinsTab}</button>
            <button role="tab" id="tab-plots" aria-controls="panel-plots" aria-selected={tab === "plots"} tabIndex={tab === "plots" ? 0 : -1} onClick={() => setTab("plots")} onKeyDown={onTabKey}>{t.plotsTab}</button>
            <button role="tab" id="tab-draw" aria-controls="panel-draw" aria-selected={tab === "draw"} tabIndex={tab === "draw" ? 0 : -1} onClick={() => setTab("draw")} onKeyDown={onTabKey}>{t.drawTab}</button>
          </div>
          <div role="tabpanel" id="panel-draw" aria-labelledby="tab-draw" hidden={tab !== "draw"}>
            {tab === "draw" && (
              <>
                <h2 className="h3" style={{ margin: "16px 0 0" }}>{t.wallH}</h2>
                {(() => {
                  const names = [...(wall.data?.real.named ?? []), ...(wall.data?.test.named ?? [])].filter((e) => e.id);
                  return names.length ? (
                    <ol className="drawlist" data-wallmod>
                      {names.map((e) => (
                        <li key={e.id}><b style={{ overflowWrap: "anywhere", minWidth: 0 }}><bdi>{e.name}</bdi></b><button className="lnk" style={{ margin: 0, minHeight: 32 }} onClick={() => hideName(e.id!)}>{t.wallHide}</button></li>
                      ))}
                    </ol>
                  ) : <p className="dim" style={{ marginTop: 8 }}>{t.wallNone}</p>;
                })()}
                <h2 className="h3" style={{ margin: "24px 0 0" }}>{t.drawTab}</h2>
                <p className="dim" style={{ margin: "8px 0 0" }}>{t.drawWhy}</p>
                <div className="seg" role="group" aria-label={t.drawTab} style={{ marginTop: 12 }}>
                  <button aria-pressed={!drawAll} onClick={() => setDrawAll(false)}>{t.drawTonight}</button>
                  <button aria-pressed={drawAll} onClick={() => setDrawAll(true)}>{t.drawSeason}</button>
                </div>
                {!draw.data?.draw.length ? (
                  <p className="dim" style={{ marginTop: 16 }}>{t.drawEmpty}</p>
                ) : (
                  <>
                    <p style={{ margin: "16px 0 0", fontWeight: 650 }}>{fmtEntries(draw.data.entries, lang)}</p>
                    <ol className="drawlist" data-draw>
                      {draw.data.draw.map((r) => (
                        <li key={r.code}><span className="mono" dir="ltr">{r.code}</span><span>{fmtEntries(r.entries, lang)}</span></li>
                      ))}
                    </ol>
                  </>
                )}
              </>
            )}
          </div>
          <div role="tabpanel" id="panel-route" aria-labelledby="tab-route" hidden={tab !== "route"}>{tab === "route" && routeList}</div>
          <div role="tabpanel" id="panel-pins" aria-labelledby="tab-pins" hidden={tab !== "pins"}>
          {tab === "pins" && !saved && <p className="dim">{t.crewSignInFirst}</p>}
          {tab === "pins" && saved && (
            <>
              <h2 className="h3" style={{ margin: "16px 0 0" }}>{t.openPins}{openPins.length > 0 && <>{S}{fmtNum(openPins.length, lang)}</>}</h2>
              {openPins.length === 0 ? <p className="dim">{t.noPins}</p> : <ul className="stops">{openPins.map((p) => <PinRow key={p.id} p={p} />)}</ul>}
              <h2 className="h3" style={{ margin: "24px 0 0" }}>{t.clearedPins}</h2>
              {clearedPins.length === 0 ? <p className="dim">{t.noPins}</p> : <ul className="stops">{clearedPins.map((p) => <PinRow key={p.id} p={p} />)}</ul>}
            </>
          )}
          </div>
          <div role="tabpanel" id="panel-plots" aria-labelledby="tab-plots" hidden={tab !== "plots"}>
          {tab === "plots" && !saved && <p className="dim">{t.crewSignInFirst}</p>}
          {tab === "plots" && saved && resolved.length + coList.length === 0 && <p className="dim" style={{ marginTop: 16 }}>{t.ledgerEmpty}</p>}
          {tab === "plots" && saved && resolved.length + coList.length > 0 && (
            <>
              <h2 className="h3" style={{ margin: "16px 0 0" }}>{t.checkins}</h2>
              <ul className="stops">
                {resolved.slice(0, 80).map(({ ci, out }) => (
                  <li key={ci.id} id={`row-${ci.id}`} className={`stopr${sel === ci.id ? " sel" : ""}`}>
                    <Marker clean={!!(out && out.clean && !out.early)} />
                    <div style={{ minWidth: 0 }}>
                      <b dir="ltr">{ci.plot}</b>
                      <span className="meta">
                        {ci.people ? fmtParty(ci.people, lang) : t.partyUnknown}{S}{out ? fill(out.clean ? t.stampedWhen : t.leftWhen, { when: fmtAgo(out.t, lang) }) + (out.early ? `${S}${t.stampedEarly}` : "") : ci.clearedAt ? fill(t.walked, { when: fmtAgo(ci.clearedAt, lang) }) : fill(t.inNoStamp, { when: fmtAgo(ci.t, lang) })}
                      </span>
                    </div>
                    {saved && (
                      <div className="acts">
                        {!out && !ci.clearedAt && clearing !== ci.id && <button className="clr" onClick={() => { setClearing(ci.id); setBags(0); }}>{t.markCleared}</button>}
                        {!out && ci.clearedAt && <button className="clr plain" onClick={() => call(`/api/checkins/${ci.id}`, "PATCH", { cleared: false })}>{t.reopen}</button>}
                        {clearing !== ci.id && <button className="clr danger" onClick={() => remove(`/api/checkins/${ci.id}`)}>{t.remove}</button>}
                      </div>
                    )}
                    {saved && clearing === ci.id && <BagForm label={fill(t.clearH, { plot: ci.plot })} onDone={(n) => clearStop([ci], [], n)} />}
                  </li>
                ))}
              </ul>
              <h2 className="h3" style={{ margin: "24px 0 0" }}>{t.checkouts}</h2>
              <ul className="stops">
                {coList.slice(0, 80).map((c) => (
                  <li key={c.id} id={`row-${c.id}`} className={`stopr${sel === c.id ? " sel" : ""}`}>
                    <Marker clean={c.check ? c.check.clean : c.clean && !c.early} />
                    <div style={{ minWidth: 0 }}>
                      <b dir="ltr">{c.plot}</b>
                      <span className="meta">{fill(c.clean ? t.stampedWhen : t.leftWhen, { when: fmtAgo(c.t, lang) })}{c.early && `${S}${t.stampedEarly}`}{c.lat == null && `${S}${t.noLoc}`}</span>
                      {c.check && (
                        <span className={`meta chk-${c.check.clean ? "ok" : "no"}`}>
                          {fill(c.check.clean ? t.checkedCleanWhen : t.notCleanWhen, { when: fmtAgo(c.check.t, lang) })}{S}{fmtBags(c.check.bags, lang)}
                        </span>
                      )}
                    </div>
                    {saved && (
                      <div className="acts">
                        {checking2 !== c.id && <button className="clr" onClick={() => { setChecking2(c.id); setBags(c.check?.bags ?? 0); }}>{t.crewCheck}</button>}
                        {c.check && checking2 !== c.id && <button className="clr plain" onClick={() => call(`/api/checks/${c.id}`, "DELETE")}>{t.clearCheck}</button>}
                        {checking2 !== c.id && <button className="clr danger" onClick={() => remove(`/api/checkouts/${c.id}`)}>{t.remove}</button>}
                      </div>
                    )}
                    {saved && checking2 === c.id && (
                      <div className="ccheck" role="group" aria-label={fill(t.checkH, { plot: c.plot })}>
                        <p style={{ margin: 0, fontWeight: 650 }}>{fill(t.checkH, { plot: c.plot })}</p>
                        <div className="step">
                          <span id={`bags-${c.id}`}>{t.bagsLabel}</span>
                          <span className="b" role="group" aria-labelledby={`bags-${c.id}`}>
                            <button type="button" aria-label={t.fewerBags} disabled={bags <= 0} onClick={() => setBags((n) => Math.max(0, n - 1))}>−</button>
                            <output aria-live="polite">{fmtNum(bags, lang)}</output>
                            <button type="button" aria-label={t.moreBags} disabled={bags >= 20} onClick={() => setBags((n) => Math.min(20, n + 1))}>+</button>
                          </span>
                        </div>
                        <div className="ccheck-acts">
                          <button className="clr fill" onClick={() => { setChecking2(null); call("/api/checks", "POST", { checkoutId: c.id, clean: true, bags }); }}>{t.checkedCleanBtn}</button>
                          <button className="clr warn" onClick={() => { setChecking2(null); call("/api/checks", "POST", { checkoutId: c.id, clean: false, bags }); }}>{t.notCleanBtn}</button>
                          <button className="clr plain" onClick={() => setChecking2(null)}>{t.cancel}</button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
          </div>
        </section>
      </div>
    </main>
  );
}
