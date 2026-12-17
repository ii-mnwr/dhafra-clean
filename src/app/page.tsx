"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pass, type PassView } from "@/components/v4/Pass";
import { Picto } from "@/components/v4/Picto";
import { ShareCard } from "@/components/v4/ShareCard";
import { WeaveRow } from "@/components/v4/Weave";
import { Qr } from "@/components/v4/Qr";
import { HeroDune, HERO_ORIGIN } from "@/components/v4/HeroDune";
import { Tilt } from "@/components/v4/Tilt";
import { DICTS, fill, useI18n } from "@/lib/i18n";
import { LANDING } from "@/lib/landing";
import { usePoll, type Pin, type Stats } from "@/lib/api";
import { areaName } from "@/lib/areas";
import { HOUR, seasonOf } from "@/lib/season";
import { fmtAgo, fmtDay, fmtDayWord, fmtNum, fmtPct, sep } from "@/lib/fmt";
import { safePlot } from "@/lib/time";
import { useNow } from "@/lib/hooks";
import { PIN_KINDS, ROUTE_HOURS } from "@/lib/constants";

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

// The crews' preview map: imagery and real contours around Tal Moreeb (tiles z15 x21278–21281, y14233–14235; the crest
// near (420, 203), the festival site below it),
// the live route drawn along its stops when it scrolls into view (600 ms), each stop arriving as the line reaches it.
const CP = { z: 15, x0: 21278, y0: 14233, left: -35, top: -4, w: 820, h: 560 };
type PreviewStop = { id: string; plot?: string; t: number; kind: Pin["kind"] | null; lat?: number; lng?: number };
function CrewPreview({ stops, credit }: { stops: PreviewStop[]; credit: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.classList.add("armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("drawn"); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const pts = stops
    .map((s, i) => ({ s, n: i + 1, ...(s.lat != null && s.lng != null ? project(s.lat, s.lng, CP.z, CP.x0, CP.y0, CP.left, CP.top) : { x: -1, y: -1 }) }))
    .filter((p) => p.x >= 0 && p.y >= 0 && p.x <= CP.w && p.y <= CP.h)
    .slice(0, 12);
  const seg = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  const total = seg.reduce((a, b) => a + b, 0) || 1;
  let run = 0;
  const at = pts.map((_, i) => { if (i) run += seg[i - 1]; return run / total; });
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  return (
    <div ref={box} className="cp" style={{ position: "relative", overflow: "hidden", minHeight: CP.h }}>
      <Mosaic z={CP.z} x0={CP.x0} y0={CP.y0} cols={4} rows={3} left={CP.left} top={CP.top} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/terrain/crew-contours.svg" alt="" width={1024} height={768} style={{ position: "absolute", left: CP.left, top: CP.top }} />
      {pts.length > 1 && (
        <svg className="cproute" width={CP.w} height={CP.h} aria-hidden="true">
          <defs>
            <mask id="cpmask" maskUnits="userSpaceOnUse" x="0" y="0" width={CP.w} height={CP.h}>
              <path className="cpdraw" d={d} pathLength={1} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            </mask>
          </defs>
          <path d={d} mask="url(#cpmask)" fill="none" stroke="#E2A65B" strokeWidth="2.5" strokeDasharray="8 8" />
        </svg>
      )}
      {pts.map((p, i) =>
        p.s.kind ? (
          <span key={p.s.id} className="pinm cpm" style={{ position: "absolute", left: p.x - 14, top: p.y - 14, "--d": `${Math.round(at[i] * 600)}ms` } as React.CSSProperties}><Picto kind={p.s.kind} size={18} /></span>
        ) : (
          <span key={p.s.id} className="mk cpm" style={{ position: "absolute", left: p.x - 14, top: p.y - 14, width: 28, height: 28, display: "grid", placeItems: "center", color: "var(--goat)", font: "700 16px/1 var(--f)", "--d": `${Math.round(at[i] * 600)}ms` } as React.CSSProperties}>{p.n}</span>
        ),
      )}
      <div className="credit" style={{ insetInlineStart: 8, bottom: 8 }}>{credit}</div>
    </div>
  );
}

export default function Landing() {
  const { lang, toggleLang } = useI18n();
  const L = LANDING[lang];
  const T = DICTS[lang];
  const router = useRouter();
  const stats = usePoll<Stats>("/api/stats", 20000);
  const now = useNow();
  const [heroOn, setHeroOn] = useState(false);
  const [checks, setChecks] = useState([true, true, false]);
  const [demoOn, setDemoOn] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [code, setCode] = useState("");

  // Hero rule: the latest real stamp when one exists; otherwise the how-it-works story on plot TM-014.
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
  const heroPos = latest?.lat != null && latest.lng != null ? project(latest.lat, latest.lng, HERO_ORIGIN.z, HERO_ORIGIN.x0, HERO_ORIGIN.y0, HERO_ORIGIN.left, HERO_ORIGIN.top) : null;
  // The example plot (TM-014) is a camp on the sand just east of the festival site, so its label leaves the crest clear.
  const pos = latest ? (heroPos && heroPos.x > 40 && heroPos.x < 870 && heroPos.y > 480 && heroPos.y < 860 ? heroPos : null) : { x: 590, y: 700 };

  const demoView: PassView = { plot: "TM-014", season: seasonOf(now), area: areaName("TM-014", lang), inAt: now ? now - 40 * HOUR : undefined, outAt: demoOn ? now : undefined, clean: demoOn ? true : undefined, past: [] };
  const shareView = (l: "en" | "ar"): PassView => ({ plot: "TM-014", season: seasonOf(now), area: areaName("TM-014", l), outAt: now || undefined, clean: true, past: [] });

  // The route right now, by the same rule as the crew page (ROUTE_HOURS), first four stops. The public page gets
  // plot codes only: where camps are, how many people, and litter pins stay on the crew page.
  const stops: PreviewStop[] = useMemo(
    () => (stats.data?.route ?? []).map((r) => ({ id: `${r.plot}-${r.t}`, plot: r.plot, t: r.t, kind: null })),
    [stats.data],
  );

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

      {/* 1 · one true fact, or the how-it-works story */}
      <section className="sec n hero">
        <div className="map">
          <HeroDune>
          {loaded && pos && (
            <>
              <i className="hfoot" style={{ left: pos.x, top: pos.y }} />
              <i className={`hplot${heroOn ? " ok" : ""}`} style={{ left: pos.x, top: pos.y }} />
              <div className={`hlab${heroOn ? " ok" : ""}`} style={pos.x > 520 ? { left: pos.x + 20, top: pos.y + 28, transform: "translateX(-100%)" } : { left: pos.x + 32, top: pos.y - 20 }}>
                <b dir="ltr">{heroPlot}</b>{sep(lang)}{heroOn ? T.stamped : T.checkedIn}
              </div>
            </>
          )}
          </HeroDune>
          <div className="credit" style={{ insetInlineStart: 8, bottom: 8 }}>{L.credit}</div>
          <div className="copy">
            {/* The problem first, in words. The one number on this screen is the festival's 700,000 visitors:
                dates are said in words, and the plot code is a name, not a count. */}
            <p className="prob enter">{L.problem} <b>{L.problemAsk}</b></p>
            {loaded && latest && <span className="kick">{fill(L.latestTag, { day: fmtDayWord(latest.t, lang, now || latest.t) })}</span>}
            <div className="d1 big enter" dir="ltr" style={{ fontSize: 176, textAlign: lang === "ar" ? "right" : "left" }}>{loaded ? heroPlot : " "}</div>
            <div className={lang === "ar" ? "mid enter e2" : "d1 mid enter e2"} style={lang === "ar" ? { fontSize: 64, fontWeight: 700, lineHeight: 1.3, marginTop: 8 } : { fontSize: 72, marginTop: 8 }}>{latest ? L.wasLeftClean : L.heroAsk}</div>
            <p className="lede enter e3" style={{ marginTop: 28 }}>
              {loaded && (latest ? L.heroReal : L.heroExample)}
            </p>
          </div>
        </div>
        <div className="side">
          {loaded && <div className="enter e4" style={{ width: "100%", display: "flex", justifyContent: "center" }}><Tilt><Pass v={heroView} lang={lang} animate compact /></Tilt></div>}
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
            <div className="sign reveal r2" style={{ width: 360, maxWidth: "100%" }} lang="en" dir="ltr">
              <div className="top"><span>{DICTS.en.signPlot}</span><span lang="ar">{DICTS.ar.signPlot}</span></div>
              <div className="d1 scode">TM-014</div>
              {now > 0 && <Qr text={`${location.origin}/p/TM-014`} size={220} label="QR: /p/TM-014" />}
              <div className="l1">{DICTS.en.signIn1}<br />{DICTS.en.signOut1}</div>
              <div className="l2" lang="ar" dir="rtl">{DICTS.ar.signIn1}<br />{DICTS.ar.signOut1}</div>
            </div>
            <div className="signpost" />
          </div>
          <div>
            <h2 className="d2 reveal">{L.signH.map((l, i) => <span key={i}>{l}<br /></span>)}</h2>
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
            <h2 className="d2 reveal">{L.stampH.map((l, i) => <span key={i}>{l}<br /></span>)}</h2>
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
          <div className="reveal r2" style={{ maxWidth: 440 }}><Pass v={demoView} lang={lang} animate /></div>
        </div>
      </section>

      {/* 6 · the ledger: real numbers only */}
      <section className="sec c">
        <h2 className="d2 reveal">{L.measureH}</h2>
        <p className="lede">{L.measureLede}</p>
        {lg && lg.visits > 0 ? (
          <>
            <div className="ledger3 reveal r2">
              {/* The crew's own look leads: it is the number a camper cannot make up. */}
              {lg.spotChecked > 0 && <div><div className="d1" style={{ fontSize: 80 }}>{fill(L.ofN, { a: n(lg.spotAgree), b: n(lg.spotChecked) })}</div><p>{L.spotP}</p></div>}
              <div><div className="d1" style={{ fontSize: 80 }}>{fmtPct(rate!, lang)}</div><p>{L.rateP}</p></div>
              {/* A lone zero in Arabic-Indic digits (٠) reads as a dot, so zero is said in words. */}
              <div><div className="d1" style={{ fontSize: 80 }}>{lg.unstamped ? n(lg.unstamped) : L.none}</div><p>{fill(lg.unstamped ? L.unstampedP : L.unstampedNoneP, { h: fmtNum(ROUTE_HOURS, lang) })}</p></div>
              {!lg.spotChecked && <div>
                <div className="d1" style={{ fontSize: 80 }}>{lg.medianClearMin == null ? "—" : lg.medianClearMin < 1 ? L.underMin : fill(L.min, { n: n(lg.medianClearMin) })}</div>
                <p>{lg.medianClearMin == null ? L.noMedian : L.medianP}</p>
              </div>}
            </div>
            {/* Who says it was clean: the camper's stamp and the crew's own look, side by side. */}
            <div className="split reveal" style={{ marginTop: 72, maxWidth: 720 }}>
              <h3 className="h3" style={{ marginBottom: 8 }}>{L.splitH}</h3>
              <dl>
                {([
                  [L.splitStamped, lg.stampedClean],
                  [L.splitCrew, lg.crewClean],
                  [L.splitCleared, lg.crewCleared],
                  [L.splitSpot, lg.spotChecked],
                  ...(lg.spotChecked ? [[L.splitAgree, fill(L.ofN, { a: n(lg.spotAgree), b: n(lg.spotChecked) })] as [string, string]] : []),
                  [L.splitBags, lg.bags],
                  ...(lg.unverified ? [[L.splitLoose, lg.unverified] as [string, number]] : []),
                  ...(lg.spotChecked && lg.medianClearMin != null ? [[L.medianShort, lg.medianClearMin < 1 ? L.underMin : fill(L.min, { n: n(lg.medianClearMin) })] as [string, string]] : []),
                ] as [string, number | string][]).map(([k, v]) => (
                  <div key={k}><dt>{k}</dt><dd className="d1">{typeof v === "string" ? v : v ? n(v) : L.none}</dd></div>
                ))}
              </dl>
              <p style={{ fontSize: 16, color: "var(--goat-dim)", marginTop: 12 }}>{L.splitP}</p>
            </div>
            {lg.areas.length > 0 && (
              <div style={{ marginTop: 72, maxWidth: 720 }}>
                <h3 className="h3" style={{ marginBottom: 8 }}>{L.areasH}</h3>
                {lg.areas.map((a) => {
                  const pct = Math.round((a.clean / a.visits) * 100);
                  return (
                    <div className="area" key={a.en}>
                      <span style={{ fontSize: 20 }}>{a[lang]}<small style={{ display: "block", fontSize: 16, color: "var(--goat-dim)" }}>{fill(a.clean ? L.plotsOf : L.plotsNone, { a: n(a.clean), b: n(a.visits) })}</small></span>
                      <span>{pct > 85 && <WeaveRow w={172} />}</span>
                      <span className="d1" style={{ fontSize: 40, textAlign: "end" }}>{fmtPct(pct, lang)}</span>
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

      {/* 5 · the crews' morning */}
      <section className="sec n" style={{ paddingBottom: 0 }}>
        <div className="two half">
          <h2 className="d2 reveal">{L.crewH}</h2>
          <div>
            <p className="lede" style={{ margin: 0 }}>{L.crewLede}</p>
            <div className="pictos">
              {PIN_KINDS.map((k) => (
                <div key={k}><span><Picto kind={k} size={32} /></span>{L.pictos[k as keyof typeof L.pictos]}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="crewband reveal r2">
          <CrewPreview stops={stops} credit={L.credit} />
          <div className="crewlist">
            <div style={{ fontSize: 16, color: "var(--sand-dim)" }}>{L.routeNow}</div>
            {stops.length === 0 ? (
              <p style={{ fontSize: 20, marginTop: 16 }}>{fill(L.routeEmpty, { h: fmtNum(ROUTE_HOURS, lang) })}</p>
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

      {/* 4 · share */}
      <section className="sec c">
        <div className="sharerow">
          <div>
            <h2 className="d2 reveal">{L.shareH}</h2>
            <p className="lede">{L.shareLede}</p>
          </div>
          {now > 0 && <ShareCard v={shareView("en")} lang="en" />}
          {now > 0 && <ShareCard v={shareView("ar")} lang="ar" />}
        </div>
      </section>

      {/* 7 · privacy */}
      <section className="sec n" style={{ paddingBlock: 96 }}>
        <h2 className="d2 reveal">{L.privacyH}</h2>
        <p className="lede" style={{ maxWidth: 900 }}>{L.privacyP}</p>
      </section>

      <footer className="sec n" style={{ paddingBlock: 32, borderTop: "1px solid var(--rule)" }}>
        <p style={{ margin: 0, fontSize: 16, color: "var(--sand-dim)" }}>{L.foot}</p>
      </footer>
    </div>
  );
}
