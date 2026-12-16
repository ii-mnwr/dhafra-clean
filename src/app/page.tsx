"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Pass, type PassView } from "@/components/v4/Pass";
import { Picto } from "@/components/v4/Picto";
import { ShareCard } from "@/components/v4/ShareCard";
import { WeaveRow } from "@/components/v4/Weave";
import { Qr } from "@/components/v4/Qr";
import { DICTS, fill, useI18n } from "@/lib/i18n";
import { LANDING, TOKENS, WHY_SOURCES } from "@/lib/landing";
import { usePoll, type Checkin, type Checkout, type Pin, type Stats } from "@/lib/api";
import { areaName } from "@/lib/areas";
import { HOUR, resolveCheckins, seasonOf } from "@/lib/season";
import { fmtAgo, fmtDay, fmtNum, fmtTime, fmtWeekday, sep } from "@/lib/fmt";
import { safePlot } from "@/lib/time";
import { useNow } from "@/lib/hooks";
import { PIN_KINDS } from "@/lib/store";

const ESRI = (z: number, y: number, x: number) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
const TICK = <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="2.4" fill="none" /></svg>;

// Static imagery tiles under the real contour drawing. Positions of real items are projected onto it.
function Mosaic({ z, x0, y0, cols, rows, left, top }: { z: number; x0: number; y0: number; cols: number; rows: number; left: number; top: number }) {
  return (
    <div className="mosaic night-img" style={{ left, top, gridTemplateColumns: `repeat(${cols},256px)` }} aria-hidden="true">
      {Array.from({ length: rows * cols }, (_, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} alt="" src={ESRI(z, y0 + Math.floor(i / cols), x0 + (i % cols))} />
      ))}
    </div>
  );
}
function project(lat: number, lng: number, z: number, x0: number, y0: number, left: number, top: number) {
  const n = 2 ** z * 256;
  const x = ((lng + 180) / 360) * n - x0 * 256 + left;
  const r = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n - y0 * 256 + top;
  return { x, y };
}

export default function Landing() {
  const { lang, toggleLang } = useI18n();
  const L = LANDING[lang];
  const T = DICTS[lang];
  const router = useRouter();
  const stats = usePoll<Stats>("/api/stats", 20000);
  const cis = usePoll<{ checkins: Checkin[] }>("/api/checkins", 30000);
  const cos = usePoll<{ checkouts: Checkout[] }>("/api/checkouts", 30000);
  const pins = usePoll<{ pins: Pin[] }>("/api/pins", 30000);
  const now = useNow();
  const [heroOn, setHeroOn] = useState(false);
  const [checks, setChecks] = useState([true, true, false]);
  const [demoOn, setDemoOn] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [code, setCode] = useState("");

  // Hero rule: the latest real stamp when one exists; otherwise a clearly labelled example (TM-014).
  const latest = stats.data?.ledger.latest ?? null;
  const loaded = !!stats.data;
  const heroPlot = latest?.plot ?? "TM-014";
  const season = seasonOf(latest?.t ?? now);
  const heroView: PassView = { plot: heroPlot, season, area: areaName(heroPlot, lang), outAt: heroOn ? latest?.t ?? now : undefined, clean: heroOn ? true : undefined, past: [] };
  useEffect(() => {
    if (!loaded) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setHeroOn(true), reduce ? 0 : 900);
    return () => clearTimeout(id);
  }, [loaded, heroPlot]);
  const replay = () => {
    setHeroOn(false);
    setTimeout(() => setHeroOn(true), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 700);
  };
  const heroPos = latest?.lat != null && latest.lng != null ? project(latest.lat, latest.lng, 14, 10658, 7114, -80, -120) : null;
  const pos = latest ? (heroPos && heroPos.x > 40 && heroPos.x < 760 && heroPos.y > 560 && heroPos.y < 860 ? heroPos : null) : { x: 600, y: 640 };

  const demoView: PassView = { plot: "TM-014", season: seasonOf(now), area: areaName("TM-014", lang), people: 9, inAt: now ? now - 40 * HOUR : undefined, outAt: demoOn ? now : undefined, clean: demoOn ? true : undefined, past: [] };
  const shareView = (l: "en" | "ar"): PassView => ({ plot: "TM-014", season: seasonOf(now), area: areaName("TM-014", l), people: 9, outAt: now || undefined, clean: true, past: [] });

  // The route right now, computed exactly as the crew page does (12 h rule), first four stops.
  const stops = useMemo(() => {
    const res = resolveCheckins(cis.data?.checkins ?? [], cos.data?.checkouts ?? []);
    const s = [
      ...res.filter((r) => !r.out && !r.ci.clearedAt && now - r.ci.t > 12 * HOUR).map((r) => ({ id: r.ci.id, plot: r.ci.plot as string | undefined, t: r.ci.t, kind: null as Pin["kind"] | null, lat: r.ci.lat, lng: r.ci.lng })),
      ...(pins.data?.pins ?? []).filter((p) => p.status === "open").map((p) => ({ id: p.id, plot: p.plot, t: p.t, kind: p.kind, lat: p.lat, lng: p.lng })),
    ];
    return s.sort((a, b) => a.t - b.t);
  }, [cis.data, cos.data, pins.data, now]);

  const lg = stats.data?.ledger;
  const rate = lg && lg.visits ? Math.round((lg.clean / lg.visits) * 100) : null;
  const n = (v: number) => fmtNum(v, lang);
  const ok = safePlot(code);

  return (
    <div className="lp" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="lp-nav">
        <span className="brand">Moreeb Clean · <span lang="ar">مريب نظيف</span></span>
        <nav aria-label="Moreeb Clean">
          <Link href="/pin">{L.nav.pin}</Link>
          <Link href="/pass">{L.nav.passes}</Link>
          <Link href="/crew">{L.nav.crew}</Link>
          <Link href="/plots">{L.nav.signs}</Link>
          <button onClick={toggleLang} lang={lang === "ar" ? "en" : "ar"} style={{ border: "1.5px solid #39424A", fontFamily: lang === "ar" ? "var(--f)" : "var(--a)" }}>{T.lang}</button>
        </nav>
      </header>

      {/* 1 · one true fact, or a labelled example */}
      <section className="sec n hero">
        <div className="map">
          <Mosaic z={14} x0={10658} y0={7114} cols={4} rows={4} left={-80} top={-120} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/terrain/hero-contours.svg" alt="" width={1024} height={1024} style={{ position: "absolute", left: -80, top: -120 }} />
          {loaded && pos && (
            <>
              <i className={`hplot${heroOn ? " ok" : ""}`} style={{ left: pos.x, top: pos.y }} />
              <div className={`hlab${heroOn ? " ok" : ""}`} style={pos.x > 520 ? { left: pos.x - 12, top: pos.y - 20, transform: "translateX(-100%)" } : { left: pos.x + 32, top: pos.y - 20 }}>
                <b dir="ltr">{heroPlot}</b>{sep(lang)}{heroOn ? T.stamped : T.checkedIn}{!latest && `${sep(lang)}${L.exampleMap}`}
              </div>
            </>
          )}
          <div className="credit" style={{ insetInlineStart: 8, bottom: 8 }}>{L.credit}</div>
          <div className="copy">
            {loaded && <span className="kick">{latest ? fill(L.latestTag, { day: fmtDay(latest.t, lang) }) : L.exampleTag}</span>}
            <div className="d1 big" dir="ltr" style={{ fontSize: 176, textAlign: lang === "ar" ? "right" : "left" }}>{loaded ? heroPlot : " "}</div>
            <div className={lang === "ar" ? "mid" : "d1 mid"} style={lang === "ar" ? { fontSize: 64, fontWeight: 700, lineHeight: 1.3, marginTop: 8 } : { fontSize: 72, marginTop: 8 }}>{L.wasLeftClean}</div>
            <p className="lede" style={{ marginTop: 28 }}>
              {loaded && (latest ? fill(L.heroReal, { weekday: fmtWeekday(latest.t, lang), time: fmtTime(latest.t, lang) }) : L.heroExample)}
            </p>
          </div>
        </div>
        <div className="side">
          {loaded && <Pass v={heroView} lang={lang} animate compact />}
          <button className="replay" onClick={replay}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8a5 5 0 109-3M12 1v4H8" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
            {L.replay}
          </button>
        </div>
      </section>

      {/* 2 · the sign */}
      <section className="sec c">
        <div className="two">
          <div>
            <div className="sign" style={{ width: 360, maxWidth: "100%" }} lang="en" dir="ltr">
              <div className="top"><span>{DICTS.en.signPlot}</span><span lang="ar">{DICTS.ar.signPlot}</span></div>
              <div className="d1 scode">TM-014</div>
              {now > 0 && <Qr text={`${location.origin}/p/TM-014`} size={220} label="QR: /p/TM-014" />}
              <div className="l1">{DICTS.en.signIn1}<br />{DICTS.en.signOut1}</div>
              <div className="l2" lang="ar" dir="rtl">{DICTS.ar.signIn1}<br />{DICTS.ar.signOut1}</div>
            </div>
            <div className="signpost" />
          </div>
          <div>
            <h2 className="d2">{L.signH.map((l, i) => <span key={i}>{l}<br /></span>)}</h2>
            <p className="lede">{L.signLede}</p>
            <form className="codeform" onSubmit={(e) => { e.preventDefault(); if (ok) router.push(`/p/${ok}`); }}>
              <label className="sr" htmlFor="lp-code">{L.codeLabel}</label>
              <input id="lp-code" className="in code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="TM-014" dir="ltr" autoComplete="off" />
              <button className="btn" disabled={!ok}>{L.open}</button>
            </form>
            <p style={{ margin: "8px 0 0", fontSize: 16 }}>{L.codeLabel}</p>
          </div>
        </div>
      </section>

      {/* 3 · three checks and a stamp */}
      <section className="sec n">
        <div className="two r">
          <div>
            <h2 className="d2">{L.stampH.map((l, i) => <span key={i}>{l}<br /></span>)}</h2>
            <p className="lede">{L.stampLede}</p>
            <div style={{ marginTop: 32, maxWidth: 480 }}>
              {[T.q1, T.q2, T.q3].map((q, i) => (
                <button key={i} className="chk" role="checkbox" aria-checked={checks[i]} disabled={demoOn} onClick={() => { setNudge(false); setChecks((c) => c.map((v, j) => (j === i ? !v : v))); }}>
                  <span className="bx">{TICK}</span><span>{q}</span>
                </button>
              ))}
              <button className={`btn${demoOn ? " ok" : ""}`} style={{ marginTop: 24 }} onClick={() => {
                if (demoOn) { setDemoOn(false); setChecks([true, true, false]); return; }
                if (!checks.every(Boolean)) return setNudge(true);
                setDemoOn(true);
              }}>
                {demoOn ? <>{TICK}{T.stamped} · {T.undo}</> : nudge ? T.tickAll : T.stampIt}
              </button>
              <p style={{ margin: "12px 0 0", color: "var(--sand-dim)" }}>{L.tryIt}</p>
            </div>
          </div>
          <div style={{ maxWidth: 440 }}><Pass v={demoView} lang={lang} animate /></div>
        </div>
      </section>

      {/* 4 · share */}
      <section className="sec c">
        <div className="sharerow">
          <div>
            <h2 className="d2">{L.shareH}</h2>
            <p className="lede">{L.shareLede}</p>
            <span className="tag">{L.exampleCards}</span>
          </div>
          {now > 0 && <ShareCard v={shareView("en")} lang="en" example />}
          {now > 0 && <ShareCard v={shareView("ar")} lang="ar" example />}
        </div>
      </section>

      {/* 5 · the crews' morning */}
      <section className="sec n" style={{ paddingBottom: 0 }}>
        <div className="two half">
          <h2 className="d2">{L.crewH}</h2>
          <div>
            <p className="lede" style={{ margin: 0 }}>{L.crewLede}</p>
            <div className="pictos">
              {PIN_KINDS.map((k) => (
                <div key={k}><span><Picto kind={k} size={32} /></span>{L.pictos[k as keyof typeof L.pictos]}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="crewband">
          <div style={{ position: "relative", overflow: "hidden", minHeight: 560 }}>
            <Mosaic z={15} x0={21319} y0={14231} cols={4} rows={3} left={-100} top={-88} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/terrain/crew-contours.svg" alt="" width={1024} height={768} style={{ position: "absolute", left: -100, top: -88 }} />
            {stops.filter((s) => s.lat != null && s.lng != null).slice(0, 12).map((s, i) => {
              const p = project(s.lat!, s.lng!, 15, 21319, 14231, -100, -88);
              if (p.x < 0 || p.y < 0 || p.x > 820 || p.y > 560) return null;
              return s.kind ? (
                <span key={s.id} className="pinm" style={{ position: "absolute", left: p.x - 14, top: p.y - 14 }}><Picto kind={s.kind} size={18} /></span>
              ) : (
                <span key={s.id} className="mk" style={{ position: "absolute", left: p.x - 14, top: p.y - 14, width: 28, height: 28, display: "grid", placeItems: "center", color: "var(--goat)", font: "700 16px/1 var(--f)" }}>{i + 1}</span>
              );
            })}
            <div className="credit" style={{ insetInlineStart: 8, bottom: 8 }}>{L.credit}</div>
          </div>
          <div className="crewlist">
            <div style={{ fontSize: 16, color: "var(--sand-dim)" }}>{L.routeNow}</div>
            {stops.length === 0 ? (
              <p style={{ fontSize: 20, marginTop: 16 }}>{L.routeEmpty}</p>
            ) : (
              <ol className="stops" style={{ marginTop: 8 }}>
                {stops.slice(0, 4).map((s, i) => (
                  <li key={s.id} className="stopr" style={{ gridTemplateColumns: "28px minmax(0,1fr)" }}>
                    {s.kind ? <span className="pinm"><Picto kind={s.kind} size={16} /></span> : <i className="mk" style={{ margin: "0 8px" }} />}
                    <div>
                      {fill(L.stop, { n: fmtNum(i + 1, lang) })}{sep(lang)}<span dir="ltr">{s.plot ?? (s.kind ? DICTS[lang].kinds[s.kind] : "")}</span>
                      <span className="meta">{s.kind ? fill(L.pinned, { when: fmtAgo(s.t, lang) }) : fill(L.inNoStamp, { when: fmtDay(s.t, lang) })}</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            <Link className="btn" href="/crew" style={{ marginTop: 24 }}>{L.openCrew}</Link>
          </div>
        </div>
      </section>

      {/* 6 · the ledger: real numbers only */}
      <section className="sec c">
        <h2 className="d2">{L.measureH}</h2>
        <p className="lede">{L.measureLede}</p>
        {lg && lg.visits > 0 ? (
          <>
            <div className="ledger3">
              <div><div className="d1" style={{ fontSize: 80 }}>{n(rate!)}%</div><p>{L.rateP}</p></div>
              <div><div className="d1" style={{ fontSize: 80 }}>{n(lg.unstamped)}</div><p>{L.unstampedP}</p></div>
              <div>
                <div className="d1" style={{ fontSize: 80 }}>{lg.medianClearMin == null ? "—" : fill(L.min, { n: n(lg.medianClearMin) })}</div>
                <p>{lg.medianClearMin == null ? L.noMedian : L.medianP}</p>
              </div>
            </div>
            {lg.areas.length > 0 && (
              <div style={{ marginTop: 72, maxWidth: 720 }}>
                <h3 className="h3" style={{ marginBottom: 8 }}>{L.areasH}</h3>
                {lg.areas.map((a) => {
                  const pct = Math.round((a.clean / a.visits) * 100);
                  return (
                    <div className="area" key={a.en}>
                      <span style={{ fontSize: 20 }}>{a[lang]}<small style={{ display: "block", fontSize: 16, color: "var(--goat-dim)" }}>{fill(L.plotsOf, { a: n(a.clean), b: n(a.visits) })}</small></span>
                      <span>{pct > 85 && <WeaveRow w={172} />}</span>
                      <span className="d1" style={{ fontSize: 40, textAlign: "end" }}>{n(pct)}%</span>
                    </div>
                  );
                })}
                <p style={{ fontSize: 16, color: "var(--goat-dim)", marginTop: 12 }}>{L.areasP}</p>
              </div>
            )}
          </>
        ) : (
          <div className="empty">
            <p className="h3" style={{ fontSize: 32, lineHeight: 1.3 }}>{loaded ? L.emptyH : " "}</p>
            <p style={{ fontSize: 18, margin: "16px 0 0", maxWidth: 640 }}>{loaded && L.emptyP}</p>
          </div>
        )}
      </section>

      {/* 7 · privacy */}
      <section className="sec n" style={{ paddingBlock: 96 }}>
        <h2 className="d2">{L.privacyH}</h2>
        <p className="lede" style={{ maxWidth: 900 }}>{L.privacyP}</p>
      </section>

      {/* 8 · colophon */}
      <section className="sec p">
        <h2 className="d2">{L.whyH}</h2>
        <p className="lede">{L.whyLede}</p>
        <dl className="why">
          {L.why.map(([dt, dd], i) => (
            <div key={i} style={{ display: "contents" }}>
              <dt>{dt}</dt>
              <dd>{dd} <i lang="en" dir="ltr" style={lang === "ar" ? { display: "block", fontSize: 16 } : undefined}>{WHY_SOURCES[i]}</i></dd>
            </div>
          ))}
        </dl>
        <h3 className="h3" style={{ marginTop: 80 }}>{L.tokensH}</h3>
        <div className="tokwrap">
          <table className="tok" lang="en" dir="ltr">
            <thead><tr>{LANDING.en.tokHead.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {TOKENS.map((r, i) =>
                r.length === 1 ? (
                  <tr key={i}><td colSpan={5} style={{ fontWeight: 700, paddingTop: 28 }}>{r[0]}</td></tr>
                ) : (
                  <tr key={i}>
                    <td className="mono">{r[0]}</td>
                    <td style={{ whiteSpace: "nowrap" }}>{r[1].startsWith("#") && <span className="sw" style={{ background: r[1].split(" ")[0] }} />}<span className="mono">{r[1]}</span></td>
                    <td>{r[2]}</td><td>{r[3]}</td><td>{r[4]}</td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
        <p style={{ marginTop: 64, fontSize: 16, color: "var(--goat-dim)" }}>{L.foot}</p>
      </section>
    </div>
  );
}
