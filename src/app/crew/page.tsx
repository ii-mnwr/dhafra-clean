"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { useMounted, useNow } from "@/lib/hooks";
import { TopBar } from "@/components/TopBar";
import { Picto } from "@/components/v4/Picto";
import { fill, useI18n } from "@/lib/i18n";
import { getLocation, usePoll, type Checkin, type Checkout, type Pin } from "@/lib/api";
import { HOUR, resolveCheckins } from "@/lib/season";
import { ROUTE_HOURS } from "@/lib/constants";
import { fmtAgo, fmtBags, fmtDay, fmtNum, fmtParty, sep } from "@/lib/fmt";
import type { MapPin, MapPlot } from "@/components/CrewMap";

// Crews see their own check next to each visit (GET /api/checkouts with the crew code).
type CrewCheckout = Checkout & { check?: { clean: boolean; bags: number; t: number } | null };

const CrewMap = dynamic(() => import("@/components/CrewMap").then((m) => m.CrewMap), { ssr: false });

type Stop =
  | { type: "plot"; id: string; plot: string; t: number; lat?: number; lng?: number; ci: Checkin }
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
  const [tab, setTab] = useState<"route" | "pins" | "plots">("route");
  const [minH, setMinH] = useState(ROUTE_HOURS);
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null);
  const [locBusy, setLocBusy] = useState(false);
  const now = useNow();

  const pinList = useMemo(() => pins.data?.pins ?? [], [pins.data]);
  const coList = useMemo(() => cos.data?.checkouts ?? [], [cos.data]);
  const ciList = useMemo(() => cis.data?.checkins ?? [], [cis.data]);
  const resolved = useMemo(() => resolveCheckins(ciList, coList), [ciList, coList]);

  // The morning route: plots checked in and never stamped (older than the chosen hours, not walked by a crew),
  // and every open litter pin. Nearest first from the crew's own location when they share it, else oldest first.
  const stops: Stop[] = useMemo(() => {
    const s: Stop[] = [
      ...resolved
        .filter((r) => !r.out && !r.ci.clearedAt && now - r.ci.t >= minH * HOUR)
        .map((r) => ({ type: "plot" as const, id: r.ci.id, plot: r.ci.plot, t: r.ci.t, lat: r.ci.lat, lng: r.ci.lng, ci: r.ci })),
      ...pinList.filter((p) => p.status === "open").map((p) => ({ type: "pin" as const, id: p.id, plot: p.plot, t: p.t, lat: p.lat, lng: p.lng, pin: p })),
    ];
    return s.sort((a, b) => (me ? km(me, a) - km(me, b) || a.t - b.t : a.t - b.t));
  }, [resolved, pinList, now, minH, me]);

  // Map: latest state of every located plot, plus pins. Route stops carry their number.
  const mapPlots: MapPlot[] = useMemo(() => {
    const num = new Map(stops.map((s, i) => [s.id, i + 1]));
    const out: MapPlot[] = [];
    for (const r of resolved) {
      const lat = r.ci.lat ?? r.out?.lat, lng = r.ci.lng ?? r.out?.lng;
      if (lat == null || lng == null) continue;
      out.push({ id: r.ci.id, plot: r.ci.plot, lat, lng, clean: !!(r.out?.clean || r.ci.clearedAt), n: num.get(r.ci.id) });
    }
    const linked = new Set(resolved.map((r) => r.out?.id));
    for (const c of coList) if (!linked.has(c.id) && c.lat != null && c.lng != null) out.push({ id: c.id, plot: c.plot, lat: c.lat, lng: c.lng, clean: c.clean });
    return out;
  }, [resolved, coList, stops]);
  const num = useMemo(() => new Map(stops.map((s, i) => [s.id, i + 1])), [stops]);
  const mapPins: MapPin[] = useMemo(() => pinList.filter((p) => p.lat != null && p.lng != null).map((p) => ({ id: p.id, kind: p.kind, lat: p.lat!, lng: p.lng!, open: p.status === "open", n: num.get(p.id) })), [pinList, num]);
  const route: [number, number][] = useMemo(() => stops.filter((s) => s.lat != null && s.lng != null).map((s) => [s.lng!, s.lat!]), [stops]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setChecking(true);
    setErr("");
    const r = await fetch("/api/crew", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
    setChecking(false);
    if (r?.ok) { localStorage.setItem("mc-crew", code); setSaved(code); setCode(""); }
    else setErr(!r ? t.failed : r.status === 429 ? t.busy : t.wrongCode);
  }
  function signOut() { localStorage.removeItem("mc-crew"); setSaved(""); }

  async function call(url: string, method: string, body?: object) {
    setErr("");
    const r = await fetch(url, { method, headers: { "content-type": "application/json", "x-crew-code": saved }, body: body ? JSON.stringify(body) : undefined }).catch(() => null);
    if (!r) setErr(t.failed);
    else if (r.status === 401) { setErr(t.wrongCode); signOut(); }
    pins.reload(); cos.reload(); cis.reload();
  }
  const remove = (url: string) => confirm(t.confirmRemove) && call(url, "DELETE");

  // Arrow keys move between tabs (WAI-ARIA tabs pattern); direction follows the reading direction.
  function onTabKey(e: React.KeyboardEvent) {
    const order = ["route", "pins", "plots"] as const;
    const fwd = lang === "ar" ? "ArrowLeft" : "ArrowRight", back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
    if (e.key !== fwd && e.key !== back) return;
    const next = order[(order.indexOf(tab) + (e.key === fwd ? 1 : 2)) % 3];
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
        <p className="dim">{t.routeEmpty}</p>
      ) : (
        <ol className="stops">
          {stops.map((s, i) => (
            <li key={s.id} id={`row-${s.id}`} className={`stopr${sel === s.id ? " sel" : ""}`}>
              {s.type === "pin" ? <Marker pin={s.pin} /> : <Marker />}
              <div style={{ minWidth: 0 }}>
                <b>{fill(t.stop, { n: fmtNum(i + 1, lang) })}{S}<span dir="ltr">{s.plot ?? (s.type === "pin" ? t.kinds[s.pin.kind] : "")}</span></b>
                {s.type === "pin" && s.plot && <span className="meta">{t.kinds[s.pin.kind]}</span>}
                <span className="meta">
                  {s.type === "plot" ? `${fill(t.inNoStamp, { when: fmtDay(s.t, lang) })}${S}${fmtParty(s.ci.people, lang)}` : fill(t.pinnedWhen, { when: fmtAgo(s.t, lang) })}
                  {!mark(s) && `${S}${t.noLoc}`}
                </span>
                {s.type === "pin" && s.pin.note && <span className="note2">{s.pin.note}</span>}
              </div>
              <div className="acts">
                {saved && (
                  <button className="clr" onClick={() => (s.type === "plot" ? call(`/api/checkins/${s.id}`, "PATCH", { cleared: true }) : call(`/api/pins/${s.id}`, "PATCH", { status: "cleared" }))}>
                    {t.markCleared}
                  </button>
                )}
                {mark(s) && <a className="clr plain" href={dirUrl(s.lat!, s.lng!)} target="_blank" rel="noopener">{t.directions}</a>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </>
  );

  const openPins = pinList.filter((p) => p.status === "open");
  const clearedPins = pinList.filter((p) => p.status === "cleared").sort((a, b) => (b.clearedAt ?? 0) - (a.clearedAt ?? 0)).slice(0, 40);
  const PinRow = ({ p }: { p: Pin }) => (
    <li id={`row-${p.id}`} className={`stopr${sel === p.id ? " sel" : ""}`}>
      <Marker pin={p} />
      <div style={{ minWidth: 0 }}>
        <b>{t.kinds[p.kind]}{p.plot && <>{S}<span dir="ltr">{p.plot}</span></>}</b>
        <span className="meta">{p.status === "cleared" && p.clearedAt ? `${t.cleared} ${fmtAgo(p.clearedAt, lang)}` : fill(t.pinnedWhen, { when: fmtAgo(p.t, lang) })}{p.lat == null && `${S}${t.noLoc}`}</span>
        {p.note && <span className="note2">{p.note}</span>}
      </div>
      {saved && (
        <div className="acts">
          {p.status === "open" ? (
            <button className="clr" onClick={() => call(`/api/pins/${p.id}`, "PATCH", { status: "cleared" })}>{t.markCleared}</button>
          ) : (
            <button className="clr plain" onClick={() => call(`/api/pins/${p.id}`, "PATCH", { status: "open" })}>{t.reopen}</button>
          )}
          <button className="clr danger" onClick={() => remove(`/api/pins/${p.id}`)}>{t.remove}</button>
        </div>
      )}
    </li>
  );

  return (
    <main className="screen wide">
      <TopBar home />
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap", margin: "8px 0 16px" }}>
        <h1 className="d1" style={{ fontSize: 56, margin: 0 }}>{t.crew}</h1>
        {saved && <button className="clr plain" onClick={signOut}>{t.signOut}</button>}
      </div>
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
      {err && <p className="err" role="alert">{err}</p>}
      <div className="crew-grid">
        <div className="mapbox">
          <CrewMap plots={mapPlots} pins={mapPins} route={route} onSelect={select} failText={t.mapFail} legend={{ open: t.legendOpen, clean: t.legendClean, litter: t.legendLitter }} />
        </div>
        <section style={{ minWidth: 0 }}>
          <div className="seg" role="tablist" aria-label={t.crew} style={{ marginBottom: 8 }}>
            <button role="tab" id="tab-route" aria-controls="panel-route" aria-selected={tab === "route"} tabIndex={tab === "route" ? 0 : -1} onClick={() => setTab("route")} onKeyDown={onTabKey}>{t.routeTab}{stops.length > 0 && <>{S}{fmtNum(stops.length, lang)}</>}</button>
            <button role="tab" id="tab-pins" aria-controls="panel-pins" aria-selected={tab === "pins"} tabIndex={tab === "pins" ? 0 : -1} onClick={() => setTab("pins")} onKeyDown={onTabKey}>{t.pinsTab}</button>
            <button role="tab" id="tab-plots" aria-controls="panel-plots" aria-selected={tab === "plots"} tabIndex={tab === "plots" ? 0 : -1} onClick={() => setTab("plots")} onKeyDown={onTabKey}>{t.plotsTab}</button>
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
          {tab === "plots" && saved && (
            <>
              <h2 className="h3" style={{ margin: "16px 0 0" }}>{t.checkins}</h2>
              <ul className="stops">
                {resolved.slice(0, 80).map(({ ci, out }) => (
                  <li key={ci.id} id={`row-${ci.id}`} className={`stopr${sel === ci.id ? " sel" : ""}`}>
                    <Marker clean={!!(out?.clean || ci.clearedAt)} />
                    <div style={{ minWidth: 0 }}>
                      <b dir="ltr">{ci.plot}</b>
                      <span className="meta">
                        {fmtParty(ci.people, lang)}{S}{out ? fill(out.clean ? t.stampedWhen : t.leftWhen, { when: fmtAgo(out.t, lang) }) + (out.early ? `${S}${t.stampedEarly}` : "") : ci.clearedAt ? fill(t.walked, { when: fmtAgo(ci.clearedAt, lang) }) : fill(t.inNoStamp, { when: fmtAgo(ci.t, lang) })}
                      </span>
                    </div>
                    {saved && (
                      <div className="acts">
                        {!out && !ci.clearedAt && <button className="clr" onClick={() => call(`/api/checkins/${ci.id}`, "PATCH", { cleared: true })}>{t.markCleared}</button>}
                        {!out && ci.clearedAt && <button className="clr plain" onClick={() => call(`/api/checkins/${ci.id}`, "PATCH", { cleared: false })}>{t.reopen}</button>}
                        <button className="clr danger" onClick={() => remove(`/api/checkins/${ci.id}`)}>{t.remove}</button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <h2 className="h3" style={{ margin: "24px 0 0" }}>{t.checkouts}</h2>
              <ul className="stops">
                {coList.slice(0, 80).map((c) => (
                  <li key={c.id} id={`row-${c.id}`} className={`stopr${sel === c.id ? " sel" : ""}`}>
                    <Marker clean={c.check ? c.check.clean : c.clean} />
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
                        <button className="clr danger" onClick={() => remove(`/api/checkouts/${c.id}`)}>{t.remove}</button>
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
