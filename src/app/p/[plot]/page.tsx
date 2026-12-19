"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppFoot, TopBar, TryLink } from "@/components/TopBar";
import { Pass, type PassView } from "@/components/v4/Pass";
import { Picto } from "@/components/v4/Picto";
import { Stamp } from "@/components/v4/Stamp";
import { Dune } from "@/components/v4/Dune";
import { SetMark } from "@/components/Brand";
import { fill, useI18n } from "@/lib/i18n";
import { getLocation, maybeLocation, send, type Checkin, type Checkout } from "@/lib/api";
import { flush, OUTBOX_EVENT, queue } from "@/lib/outbox";
import { cleanSeasons, getPass, newPass, openPassFor, readPasses, savePass, undoCheckin as undoCheckinPass, undoStamp, type Pass as PassRec } from "@/lib/passes";
import { UNDO_MS } from "@/lib/constants";
import { areaName } from "@/lib/areas";
import { fmtAgo, fmtDay, fmtNum, fmtTime, fmtWeekday, sep } from "@/lib/fmt";
import { useMounted, useNow } from "@/lib/hooks";
import { hapticOnContact } from "@/lib/motion";
import { Tilt } from "@/components/v4/Tilt";
import { TracksMap } from "@/components/v4/TracksMap";
import { safePlot } from "@/lib/time";

type Mode = "loading" | "arrive" | "arrived" | "leave" | "stamped" | "done";

// Sentence case for a short label reused as a line ("stamped too soon" -> "Stamped too soon"); Arabic is unchanged.
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="2.4" fill="none" /></svg>
);

function BadPlot() {
  const { t } = useI18n();
  const router = useRouter();
  const [code, setCode] = useState("");
  const ok = safePlot(code);
  return (
    <main className="screen">
      <TopBar home />
      <div style={{ marginTop: 40 }}>
        <Picto kind="sign" size={48} />
        <h1 className="h3" style={{ marginTop: 24, fontSize: 32, lineHeight: 1.3 }}>{t.badPlot}</h1>
        <p className="lede" style={{ marginTop: 12 }}>{t.badPlotHint}</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (ok) router.push(`/p/${ok}`); }} style={{ marginTop: 32 }}>
        <label className="field" htmlFor="code">{t.enterPlot}</label>
        <input id="code" className="in code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="TM-014" dir="ltr" autoCapitalize="characters" autoComplete="off" />
        <button className="btn" style={{ marginTop: 16 }} disabled={!ok}>{t.go}</button>
      </form>
      <div style={{ marginTop: 24 }}><TryLink /></div>
      <div style={{ marginTop: "auto" }}><AppFoot /></div>
    </main>
  );
}

export default function PlotPage() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const plot = safePlot(useParams().plot);
  const mounted = useMounted();
  const now = useNow();
  const [modeState, setMode] = useState<Mode | null>(null);
  const [passState, setPass] = useState<PassRec | null | undefined>(undefined);
  // What this phone already holds for the plot: an open pass means the camp is leaving.
  const stored = mounted && plot ? openPassFor(plot) : null;
  const pass = passState === undefined ? stored : passState;
  // "I'm leaving" on the front page opens /p/<code>?leave=1: straight to the leaving screen even without a pass.
  const wantLeave = mounted && new URLSearchParams(window.location.search).get("leave") === "1";
  const mode: Mode = modeState ?? (!mounted ? "loading" : stored || wantLeave ? "leave" : "arrive");
  const past = useMemo(() => (mounted && plot ? cleanSeasons(plot) : []), [mounted, plot]);
  const [people, setPeople] = useState(4);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [checks, setChecks] = useState([false, false, false]);
  const [nudge, setNudge] = useState(false);
  const [prevStamp, setPrevStamp] = useState<Checkout | null>(null);
  const [early, setEarly] = useState(false);
  // The server already held a stamp for this check-in: it sent that first stamp back, and that is the one that counts.
  const [repeatAt, setRepeatAt] = useState(0);
  // Why the last check-in or stamp is waiting on this phone: no signal, or the network was busy (write limit).
  const [held, setHeld] = useState<"offline" | "busy" | null>(null);
  // The local norm on the Done screen: said in words, only when the area's week was mostly clean.
  const [norm, setNorm] = useState(false);
  useEffect(() => {
    if (mode !== "done" || !plot) return;
    let off = false;
    fetch(`/api/norm?plot=${encodeURIComponent(plot)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (!off) setNorm(!!d?.norm); })
      .catch(() => {});
    return () => { off = true; };
  }, [mode, plot]);
  const loc = useRef<Promise<{ lat: number; lng: number } | null> | null>(null);
  // A stamp saved offline: when the outbox sends it, the screen says so instead of "will send" forever.
  const [sentNow, setSentNow] = useState(false);
  const waiting = !!(pass?.pending || pass?.inPending);
  useEffect(() => {
    if (!waiting || !pass) return;
    const id = pass.id;
    const check = () => setTimeout(() => {
      const p = getPass(id);
      if (p && !p.pending && !p.inPending) { setPass(p); setSentNow(true); setHeld(null); }
      else if (p) setPass(p);
    }, 80);
    window.addEventListener(OUTBOX_EVENT, check);
    return () => window.removeEventListener(OUTBOX_EVENT, check);
  }, [waiting, pass]);
  // This phone already left this plot in the last 18 hours: the arrival screen says so first.
  const leftRecently = useMemo(() => (mounted && plot ? readPasses().filter((p) => p.plot === plot && p.outAt && now - p.outAt < 18 * 3600 * 1000).sort((a, b) => b.outAt! - a.outAt!)[0] ?? null : null), [mounted, plot, now]);

  // Repeat notice: someone already stamped this plot after this camp arrived (or in the last 3 days, without a pass).
  useEffect(() => {
    if (!plot || mode !== "leave") return;
    fetch(`/api/checkouts?plot=${encodeURIComponent(plot)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const last = (d.checkouts as Checkout[] | undefined)?.find((c) => c.clean);
        if (!last) return;
        const since = pass?.inAt ?? Date.now() - 3 * 86400 * 1000;
        if (last.t > since && last.t !== pass?.outAt) setPrevStamp(last);
      })
      .catch(() => {});
  }, [plot, mode, pass?.inAt, pass?.outAt]);

  if (!plot) return <BadPlot />;
  if (mode === "loading") return <main className="screen" aria-busy="true" />;

  const area = areaName(plot, lang);
  const season = pass?.season ?? newPass(plot).season;
  const view: PassView = {
    plot,
    season,
    area,
    people: pass?.people,
    inAt: pass?.inAt,
    outAt: pass?.outAt,
    clean: pass?.clean,
    early: pass?.early,
    past: past.filter((y) => y !== season),
  };

  async function checkIn() {
    setBusy(true);
    setErr("");
    const l = await maybeLocation(4000);
    const body = { plot, people, ...(l ?? {}) };
    const r = await send<{ checkin: Checkin; token: string }>("/api/checkins", body);
    setBusy(false);
    let p: PassRec;
    if (r.ok) {
      const d = r.data;
      p = { ...newPass(plot!, d.checkin.t), people, inAt: d.checkin.t, checkinId: d.checkin.id, checkinToken: d.token, ...(l ? { at: l } : {}) };
      setHeld(null);
    } else if (r.why === "offline" || r.why === "busy") {
      // No signal, or the network is busy (too many sends): the check-in waits on this phone with its own time
      // and goes out by itself; nothing is lost.
      const now = Date.now();
      p = { ...newPass(plot!, now), people, inAt: now, inPending: true, ...(l ? { at: l } : {}) };
      queue("/api/checkins", body, p.id);
      setHeld(r.why);
    } else return setErr(t.failed);
    savePass(p);
    setPass(p);
    setMode("arrived");
  }

  async function undoCheckin() {
    if (!pass) return;
    if (await undoCheckinPass(pass)) {
      setPass(null);
      setHeld(null);
      setNote(t.undone);
      setMode("arrive");
    } else setErr(t.failed);
  }

  function tick(i: number) {
    // Ask for the location early, while the camper is still ticking, so the stamp is instant.
    if (!loc.current) loc.current = getLocation().catch(() => null);
    setNudge(false);
    setChecks((c) => c.map((v, j) => (j === i ? !v : v)));
  }

  async function stampIt() {
    if (!checks.every(Boolean)) {
      setNudge(true);
      return;
    }
    setBusy(true);
    setErr("");
    setSentNow(false);
    const l = await Promise.race([loc.current ?? Promise.resolve(null), new Promise<null>((r) => setTimeout(() => r(null), 3000))]);
    const body = { plot, clean: true, checkinId: pass?.checkinId, ...(l ?? {}) };
    // A check-in still waiting on this phone goes first: the stamp waits behind it, so it links to that check-in.
    const r = pass?.inPending ? ({ ok: false, why: "busy" } as const) : await send<{ checkout: Checkout; token: string; repeat?: boolean }>("/api/checkouts", body);
    setBusy(false);
    // Where the plot is, for the Done screen's map: the stamp's own location, else the one from check-in.
    const at = l ?? pass?.at;
    let p: PassRec;
    if (r.ok) {
      const d = r.data;
      // An early stamp is kept but not clean: no stamp, no sadu row and no share card on the pass. The pass shows
      // what the server holds (for a repeat, the first stamp), so it says what the ledger counts.
      const soon = !!(d.checkout.clean && d.checkout.early);
      p = { ...(pass ?? newPass(plot!, d.checkout.t)), outAt: d.checkout.t, clean: d.checkout.clean && !d.checkout.early, early: soon || undefined, checkoutId: d.checkout.id, checkoutToken: d.token, ...(at ? { at } : {}) };
      setEarly(soon);
      setRepeatAt(d.repeat ? d.checkout.t : 0);
    } else if (r.why === "offline" || r.why === "busy") {
      // No signal, or the network is busy (too many sends): the stamp is kept on this phone and sent by the
      // outbox with this time, so a refusal never loses it.
      const now = Date.now();
      p = { ...(pass ?? newPass(plot!, now)), outAt: now, clean: true, pending: true, ...(at ? { at } : {}) };
      queue("/api/checkouts", body, p.id);
      setHeld(r.why);
      if (pass?.inPending) void flush();
    } else return setErr(t.failed);
    savePass(p);
    setPass(p);
    setMode("stamped");
    hapticOnContact();
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // strike (0–510 ms) and weave (420–1520 ms) on the pass, then the Done screen
    setTimeout(() => setMode("done"), reduce ? 1200 : 1700);
  }

  // Undo from the success screen: back to the leaving screen with the pass open again.
  async function undoDone() {
    if (!pass) return;
    const r = await undoStamp(pass);
    if (r === false) return setErr(t.failed);
    setPass(r);
    setChecks([false, false, false]);
    setPrevStamp(null);
    setEarly(false);
    setRepeatAt(0);
    setNote(t.undone);
    setMode("leave");
  }

  // ---------- success with a location: the dune clears and the plot turns green on the crews' map ----------
  // Only for a clean stamp the server has: an early stamp, a stamp still waiting for signal, or a phone that
  // gave no location keeps the stamp screen below (the crews' map would not show the plot green yet).
  // A stamp within MIN_STAY of check-in (now, or read back from this phone's pass): kept, not counted, said plainly.
  const tooSoon = early || !!pass?.early;
  if (mode === "done" && pass?.outAt && pass.clean && !pass.pending && !tooSoon && pass.at) {
    const undo = !!pass.checkoutToken && now - pass.outAt < UNDO_MS;
    return (
      <main className="dd">
        <TopBar lead={<span>{t.leaving}{sep(lang)}{fmtDay(pass.outAt, lang)}</span>} />
        <div className="dd-head">
          {/* the trig is set, once, after a clean stamp; "Set." is the surveyor's small line above "Left as found" */}
          <div className="setline"><SetMark width={64} label={fill(t.setAria, { plot })} /><p className="set-k">{t.set}</p></div>
          <p className="k">{pass.inAt ? t.leftAsFound : t.leftClean} {fmtWeekday(pass.outAt, lang)}{lang === "ar" ? "، " : ", "}{fmtTime(pass.outAt, lang)}</p>
          <h1 className="d1">{t.tracksGone}</h1>
          <p>{fill(t.tracksLine, { plot })}</p>
        </div>
        <TracksMap lat={pass.at.lat} lng={pass.at.lng} plot={plot} checkedIn={!!pass.inAt} rtl={lang === "ar"}
          labelIn={t.mapIn} labelOut={t.mapOut} label={fill(t.mapAria, { plot })} credit={t.mapCredit} />
        {norm && <p className="norm">{fill(t.normLine, { area })}</p>}
        {sentNow && <p className="note" role="status">{t.sentNow}</p>}
        {repeatAt > 0 && <p className="note" role="status">{fill(t.repeatStamp, { time: fmtTime(repeatAt, lang) })}</p>}
        <div className="dd-acts">
          <Link className="btn" href={`/pass/share?id=${pass.id}`}>{t.shareCard}</Link>
          <Link className="btn quiet" href="/pass">{t.myPasses}</Link>
          {undo && <button className="lnk dim" style={{ marginTop: 0 }} onClick={undoDone}>{fill(t.undoUntil, { time: fmtTime(pass.outAt + UNDO_MS, lang) })}</button>}
        </div>
      </main>
    );
  }

  // ---------- success: the plot, the stamp, "Left clean", done ----------
  if (mode === "done" && pass?.outAt)
    return (
      <main className="done">
        <div className="ground pressing">
          <Dune />
          {/* Only a stamp that counts lands and turns the plot green. A stamp offline lands too: it counts once sent. */}
          <i className={`dplot${pass.clean || pass.pending ? "" : " hold"}`} aria-hidden="true" />
          {(pass.clean || pass.pending) && (
            <div className="dstamp">
              <div className="press land">
                <div className="ink"><Stamp lang={lang} plot={plot} season={pass.season} size={232} /></div>
              </div>
            </div>
          )}
          <div style={{ position: "absolute", top: 0, insetInline: 0, padding: "0 24px" }}>
            <TopBar lead={<span>{t.leaving}{sep(lang)}{fmtDay(pass.outAt, lang)}</span>} />
          </div>
        </div>
        <div className="low">
          <div className="setline" style={{ justifyContent: "space-between" }}>
            <h1 className="d1 code-l" dir="ltr" style={{ margin: 0, textAlign: lang === "ar" ? "right" : "left" }}>{plot}</h1>
            {pass.clean && !tooSoon && <SetMark width={64} label={fill(t.setAria, { plot })} />}
          </div>
          {pass.clean && !tooSoon && <p className="set-k" style={{ marginTop: 4 }}>{t.set}</p>}
          <p className="when" style={{ margin: 0 }}>
            {tooSoon ? `${cap(t.stampedEarly)}.` : pass.clean || pass.pending ? (pass.inAt ? t.leftAsFound : t.leftClean) : `${cap(t.leftForCrew)}.`} {fmtWeekday(pass.outAt, lang)}{lang === "ar" ? "، " : ", "}{fmtTime(pass.outAt, lang)}.
          </p>
          {norm && <p className="norm" style={{ margin: "4px 0 0" }}>{fill(t.normLine, { area })}</p>}
          {pass.pending && <p className="note" role="status" style={{ margin: "12px 0 0" }}>{held === "busy" ? t.busyStamp : t.savedOffline}</p>}
          {sentNow && !pass.pending && <p className="note" role="status" style={{ margin: "12px 0 0" }}>{t.sentNow}</p>}
          {/* The first stamp of a visit is the one that counts, so an early one stays early unless it is undone:
              while Undo is still there, say what to do. */}
          {tooSoon && !pass.pending && (
            <p className="note" role="status" style={{ margin: "12px 0 0" }}>
              {t.tooSoon}
              {!!pass.checkoutToken && now - pass.outAt < UNDO_MS && <b style={{ display: "block", marginTop: 8, fontWeight: 600 }}>{t.tooSoonFix}</b>}
            </p>
          )}
          {repeatAt > 0 && <p className="note" role="status" style={{ margin: "12px 0 0" }}>{fill(t.repeatStamp, { time: fmtTime(repeatAt, lang) })}</p>}
          <button className="btn" style={{ marginTop: 24 }} onClick={() => router.push("/pass")}>{t.done}</button>
          {(pass.checkoutToken || pass.pending) && now - pass.outAt < UNDO_MS && (
            <button className="lnk dim" style={{ marginTop: 0 }} onClick={undoDone}>{fill(t.undoUntil, { time: fmtTime(pass.outAt + UNDO_MS, lang) })}</button>
          )}
        </div>
      </main>
    );

  // ---------- arriving: get a plot pass ----------
  if (mode === "arrive" || mode === "arrived")
    return (
      <main className="screen">
        <TopBar lead={<span>{t.arriving}{sep(lang)}{fmtDay(pass?.inAt ?? now, lang)}</span>} />
        {mode === "arrive" ? (
          <>
            <h1 className="d1 code-xl" dir="ltr" style={{ margin: "32px 0 0", textAlign: lang === "ar" ? "right" : "left" }}>{plot}</h1>
            <p style={{ fontSize: lang === "ar" ? 24 : 20, margin: "8px 0 0" }}>{fill(t.yourPlot, { area })}</p>
            {/* Someone opening a link with no sign in front of them needs the story first (testers, 18 Dec). */}
            <div className="about-plot" style={{ marginTop: 20 }}>
              <p className="k" style={{ margin: 0, fontWeight: 650 }}>{t.aboutK}</p>
              <p style={{ margin: "4px 0 0", fontSize: lang === "ar" ? 17 : 15, lineHeight: 1.55 }}>{t.aboutLine}</p>
            </div>
            {note && <p className="note" role="status">{note}</p>}
            {leftRecently && (
              <p className="note" role="status">
                {fill(leftRecently.clean ? t.leftCleanAt : t.leftAt, { time: fmtTime(leftRecently.outAt!, lang) })}{" "}
                <Link href="/pass" style={{ color: "inherit", fontWeight: 650 }}>{t.seePass}</Link>
              </p>
            )}
            <div style={{ marginTop: "auto", paddingTop: 32 }}>
              <div className="info"><Picto kind="fire" size={28} /><span>{t.info1}<small>{t.info1h}</small></span></div>
              <div className="info"><Picto kind="bags" size={28} /><span>{t.info2}<small>{t.info2h}</small></span></div>
              <div className="info"><Picto kind="sign" size={28} /><span>{t.info3}<small>{t.info3h}</small></span></div>
            </div>
            <div className="step" style={{ marginTop: 24 }}>
              <span id="ppl">{t.people}</span>
              <span className="b" role="group" aria-labelledby="ppl">
                <button type="button" aria-label={t.fewer} onClick={() => setPeople((n) => Math.max(1, n - 1))}>−</button>
                {/* Big camps are common (14 people, three cars): the number can be typed as well as stepped. */}
                <input className="ppl-in" type="text" inputMode="numeric" aria-label={t.people} value={fmtNum(people, lang)}
                  onChange={(e) => { const d = e.target.value.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, ""); setPeople(Math.min(60, Math.max(1, Number(d) || 1))); }}
                  onFocus={(e) => e.target.select()} />
                <button type="button" aria-label={t.more} onClick={() => setPeople((n) => Math.min(60, n + 1))}>+</button>
              </span>
            </div>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn" style={{ marginTop: 24 }} onClick={checkIn} disabled={busy}>{busy ? t.saving : t.getPass}</button>
            <p className="dim" style={{ textAlign: "center", margin: "8px 0 0" }}>{t.noSignup}</p>
            {/* Many camps only scan when they leave: the way out is a real button, not a small link. */}
            <button className="btn quiet" style={{ marginTop: 16 }} onClick={() => { setNote(""); setMode("leave"); }}>{t.leavingNow}</button>
          </>
        ) : (
          <>
            <div style={{ marginTop: 16 }}><Tilt><Pass v={view} lang={lang} /></Tilt></div>
            <div className="btn ok" role="status" style={{ marginTop: 24 }}><Tick />{t.passSaved}</div>
            <p style={{ margin: "12px 0 0", fontSize: lang === "ar" ? 20 : 16 }}>{t.passSavedHint}</p>
            {pass?.inPending && <p className="note" role="status">{held === "busy" ? t.busyCheckin : t.offlineCheckin}</p>}
            {sentNow && !pass?.inPending && <p className="note" role="status">{t.sentCheckin}</p>}
            {err && <p className="err" role="alert">{err}</p>}
            {/* The way to the leaving screen is a button here too, not only "scan the sign again" (testers had no sign). */}
            <p className="k" style={{ margin: "20px 0 0", fontWeight: 650 }}>{t.nextK}</p>
            <button className="btn quiet" style={{ marginTop: 8 }} onClick={() => { setNote(""); setChecks([false, false, false]); setMode("leave"); }}>{t.leaveNowBtn}</button>
            <button className="lnk" onClick={undoCheckin}>{t.undoCheckin}</button>
          </>
        )}
        <div style={{ marginTop: mode === "arrived" ? "auto" : 8 }}><AppFoot /></div>
      </main>
    );

  // ---------- leaving: three checks and a stamp (designed Arabic-first) ----------
  const qs = [t.q1, t.q2, t.q3];
  const stamped = mode === "stamped";
  return (
    <main className="screen">
      <TopBar lead={<span>{t.leaving}{sep(lang)}{fmtDay(pass?.outAt ?? now, lang)}</span>} />
      <div style={{ marginTop: 8 }}>
        <Pass v={view} lang={lang} animate={stamped} />
      </div>
      {note && !stamped && <p className="note" role="status">{note}</p>}
      {prevStamp && !stamped && <p className="note" role="status">{fill(t.alreadyStamped, { when: fmtAgo(prevStamp.t, lang) })}</p>}
      {!stamped && <h2 style={{ margin: "16px 0 0", fontSize: lang === "ar" ? 20 : 18, lineHeight: 1.4, fontWeight: 650 }}>{fill(t.leaveHead, { plot })}</h2>}
      <div style={{ marginTop: 12 }} role="group" aria-label={t.stampIt}>
        {qs.map((q, i) => (
          <button key={i} className="chk" role="checkbox" aria-checked={checks[i]} onClick={() => tick(i)} disabled={stamped}>
            <span className="bx"><Tick /></span>
            <span>{q}</span>
          </button>
        ))}
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div style={{ marginTop: "auto", paddingTop: 16 }}>
        <button className={`btn${stamped ? " ok" : ""}`} onClick={stampIt} disabled={busy || stamped} aria-live="polite">
          {stamped ? (<><Tick />{t.stamped}</>) : busy ? t.stamping : nudge ? t.tickAll : t.stampIt}
        </button>
        {!stamped && (
          <Link className="lnk" href={`/pin?plot=${encodeURIComponent(plot)}&co=1${pass ? `&pass=${pass.id}` : ""}`}>{t.leftSomething}</Link>
        )}
      </div>
    </main>
  );
}
