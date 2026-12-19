"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AppFoot, PageWhy, TopBar, TryLink } from "@/components/TopBar";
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
import { campAuth, refreshCamp, downloadIcs, editCamp, leaveTime, openCamp, passLink, readCamp, useCamp, waLink } from "@/lib/camp-client";
import { fmtEntries, fmtParty } from "@/lib/fmt";
import { isDemo } from "@/lib/areas";

type Mode = "loading" | "arrive" | "ask" | "arrived" | "leave" | "stamped" | "done";
type Ask = "name" | "people" | "phone";

// Sentence case for a short label reused as a line ("stamped too soon" -> "Stamped too soon"); Arabic is unchanged.
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" stroke="currentColor" strokeWidth="2.4" fill="none" /></svg>
);

// The pilot reward, said honestly: shown only where a reward is shown at all (a test plot, or REWARDS_LIVE on the
// server, which only then sends the code). One entry for the stamp, one for each camp this camp brought.
function Reward({ code, brought }: { code?: string; brought: number }) {
  const { t, lang } = useI18n();
  if (!code) return null;
  return (
    <div className="reward" role="note">
      <p className="rk">{t.rewardK}</p>
      <p className="rwl">{t.rewardLine}</p>
      <p className="rc" dir="ltr">{code}</p>
      <p className="re">{fill(t.rewardEntries, { n: fmtEntries(1 + brought, lang) })}</p>
    </div>
  );
}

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
  const camp = useCamp();
  // The arrival conversation: which questions are left, and where we are in them.
  const [asks, setAsks] = useState<Ask[]>([]);
  const [askI, setAskI] = useState(0);
  const [nameIn, setNameIn] = useState("");
  const [showIn, setShowIn] = useState(false);
  const [phoneIn, setPhoneIn] = useState("");
  const [askErr, setAskErr] = useState("");
  const [welcome, setWelcome] = useState("");
  // Leaving: one question at a time.
  const [qi, setQi] = useState(0);
  const [notYet, setNotYet] = useState(false);
  const [when, setWhen] = useState<"tonight" | "tomorrow" | "pick">("tonight");
  const [day, setDay] = useState("");
  const [cfg, setCfg] = useState<{ phone: boolean; rewardsLive: boolean } | null>(null);
  useEffect(() => {
    let off = false;
    fetch("/api/config", { cache: "no-store" }).then((r) => r.json()).then((d) => { if (!off) setCfg(d); }).catch(() => {});
    return () => { off = true; };
  }, []);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [checks, setChecks] = useState([false, false, false]);
  const [prevStamp, setPrevStamp] = useState<Checkout | null>(null);
  const [early, setEarly] = useState(false);
  // The server already held a stamp for this check-in: it sent that first stamp back, and that is the one that counts.
  const [repeatAt, setRepeatAt] = useState(0);
  // Why the last check-in or stamp is waiting on this phone: no signal, or the network was busy (write limit).
  const [held, setHeld] = useState<"offline" | "busy" | null>(null);
  // The local norm on the Done screen: said in words, only when the area's week was mostly clean.
  const [norm, setNorm] = useState(false);
  // The camp's seasons and invites, fresh from the server once the stamp is in.
  useEffect(() => { if (mode === "done") void refreshCamp(); }, [mode]);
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
    name: camp?.name || undefined,
    serial: pass?.serial,
    test: isDemo(plot),
  };

  // One tap: the camp (made now if this phone has none, nameless until they say) and the check-in.
  async function checkIn() {
    setBusy(true);
    setErr("");
    let c = readCamp();
    const fresh = !c;
    if (!c) { const r = await openCamp({}); if (r.ok) c = r.camp; }
    const l = await maybeLocation(4000);
    const ppl = c?.people;
    const body = { plot, ...(ppl ? { people: ppl } : {}), ...campAuth(), ...(l ?? {}) };
    const r = await send<{ checkin: Checkin; token: string }>("/api/checkins", body);
    setBusy(false);
    let p: PassRec;
    if (r.ok) {
      const d = r.data;
      p = { ...newPass(plot!, d.checkin.t), people: ppl, inAt: d.checkin.t, checkinId: d.checkin.id, checkinToken: d.token, ...(l ? { at: l } : {}) };
      setHeld(null);
    } else if (r.why === "offline" || r.why === "busy") {
      // No signal, or the network is busy (too many sends): the check-in waits on this phone with its own time
      // and goes out by itself; nothing is lost.
      const now = Date.now();
      p = { ...newPass(plot!, now), people: ppl, inAt: now, inPending: true, ...(l ? { at: l } : {}) };
      queue("/api/checkins", body, p.id);
      setHeld(r.why);
    } else return setErr(t.failed);
    savePass(p);
    setPass(p);
    // Then the conversation, only what this camp has not told us yet; every question can be skipped.
    const q: Ask[] = [];
    // A camp this phone opened by number (limited) cannot be renamed here; the count is still asked.
    if ((fresh || !c?.name) && !c?.limited) q.push("name");
    if (!ppl) q.push("people");
    if (c && !c.hasPhone && cfg?.phone) q.push("phone");
    setNameIn(c?.name ?? "");
    setShowIn(!!c?.show);
    setPeople(ppl ?? 4);
    setAsks(q);
    setAskI(0);
    setAskErr("");
    setWelcome("");
    setMode(q.length && c ? "ask" : "arrived");
  }

  function nextAsk() {
    setAskErr("");
    if (askI + 1 < asks.length) setAskI(askI + 1);
    else setMode("arrived");
  }

  async function answer(kind: Ask) {
    setBusy(true);
    setAskErr("");
    try {
      if (kind === "name") {
        const r = await editCamp({ name: nameIn, show: showIn });
        if (!r.ok && r.why === "name") return setAskErr(t.nameBlocked);
        if (!r.ok && r.why === "offline") return setAskErr(t.failed);
      } else if (kind === "people") {
        if (!readCamp()?.limited) await editCamp({ people });
        const cur = pass && getPass(pass.id);
        if (cur) {
          if (cur.checkinId && cur.checkinToken)
            await fetch(`/api/checkins/${cur.checkinId}`, { method: "PATCH", headers: { "content-type": "application/json", "x-undo-token": cur.checkinToken }, body: JSON.stringify({ people }) }).catch(() => null);
          const next = { ...cur, people };
          savePass(next);
          setPass(next);
        }
      } else {
        if (!phoneIn.trim()) return nextAsk();
        const r = await editCamp({ phone: phoneIn });
        if (!r.ok && r.why === "phone") return setAskErr(t.phoneBad);
        if (!r.ok && r.why === "taken") {
          // This number already has a camp (an earlier night or season): this phone joins that camp, and the empty
          // one made by the tap a moment ago is removed. The stamp will carry the remembered camp.
          const temp = readCamp();
          const back = await openCamp({ phone: phoneIn });
          if (!back.ok) return setAskErr(back.why === "phone" ? t.phoneBad : t.failed);
          if (temp && temp.id !== back.camp.id && !temp.stamps.length)
            await fetch("/api/camps", { method: "DELETE", headers: { "x-camp-id": temp.id, "x-camp-token": temp.token } }).catch(() => null);
          // Knowing the number gives this phone the limited token: counts only, no name. Said plainly.
          const n = back.camp.seasons.length;
          setWelcome(fill(t.welcomeLimited, { n: n === 0 ? t.cleanSeasons0 : n === 1 ? t.cleanSeasons1 : fill(t.cleanSeasonsN, { n: fmtNum(n, lang) }) }));
        } else if (!r.ok) return setAskErr(t.failed);
      }
      nextAsk();
    } finally {
      setBusy(false);
    }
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

  async function stampIt() {
    setBusy(true);
    setErr("");
    setSentNow(false);
    const l = await Promise.race([loc.current ?? Promise.resolve(null), new Promise<null>((r) => setTimeout(() => r(null), 3000))]);
    const body = { plot, clean: true, checkinId: pass?.checkinId, ...campAuth(), ...(l ?? {}) };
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
      p = { ...(pass ?? newPass(plot!, d.checkout.t)), outAt: d.checkout.t, clean: d.checkout.clean && !d.checkout.early, early: soon || undefined, checkoutId: d.checkout.id, checkoutToken: d.token, serial: (d.checkout as Checkout & { serial?: number }).serial, reward: (d.checkout as Checkout & { reward?: string }).reward, ...(at ? { at } : {}) };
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
    setQi(0);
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
        <div style={{ padding: "0 24px" }}><Reward code={pass.reward} brought={(isDemo(plot) ? camp?.broughtTest : camp?.brought) ?? 0} /></div>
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
          {pass.clean && !tooSoon && <Reward code={pass.reward} brought={(isDemo(plot) ? camp?.broughtTest : camp?.brought) ?? 0} />}
          {pass.clean && !tooSoon && !pass.pending && <Link className="btn" style={{ marginTop: 24 }} href={`/pass/share?id=${pass.id}`}>{t.shareCard}</Link>}
          <button className={`btn${pass.clean && !tooSoon && !pass.pending ? " quiet" : ""}`} style={{ marginTop: pass.clean && !tooSoon && !pass.pending ? 12 : 24 }} onClick={() => router.push("/pass")}>{t.done}</button>
          {(pass.checkoutToken || pass.pending) && now - pass.outAt < UNDO_MS && (
            <button className="lnk dim" style={{ marginTop: 0 }} onClick={undoDone}>{fill(t.undoUntil, { time: fmtTime(pass.outAt + UNDO_MS, lang) })}</button>
          )}
        </div>
      </main>
    );

  // ---------- arriving: "Marhaba. You're at TM-014." One tap and the pass is theirs ----------
  if (mode === "arrive")
    return (
      <main className="screen">
        <TopBar lead={<span>{t.arriving}{sep(lang)}{fmtDay(now, lang)}</span>} />
        <p className="hello">{camp?.name ? fill(t.marhabaName, { name: camp.name }) : t.marhaba}</p>
        <p style={{ margin: "12px 0 0", fontSize: lang === "ar" ? 20 : 17 }}>{t.youreAt}</p>
        <h1 className="d1 code-xl" dir="ltr" style={{ margin: "4px 0 0", textAlign: lang === "ar" ? "right" : "left" }}>{plot}</h1>
        <p style={{ fontSize: lang === "ar" ? 22 : 19, margin: "6px 0 0" }}>{area}</p>
        <p className="fest">{t.festival}</p>
        {/* Someone opening a link with no sign in front of them needs the story first (testers, 18 Dec). */}
        <PageWhy style={{ marginTop: 16 }}>{t.arriveWhat}</PageWhy>
        {note && <p className="note" role="status">{note}</p>}
        {leftRecently && (
          <p className="note" role="status">
            {fill(leftRecently.clean ? t.leftCleanAt : t.leftAt, { time: fmtTime(leftRecently.outAt!, lang) })}{" "}
            <Link href="/pass" style={{ color: "inherit", fontWeight: 650 }}>{t.seePass}</Link>
          </p>
        )}
        {err && <p className="err" role="alert">{err}</p>}
        <div style={{ marginTop: "auto", paddingTop: 24 }}>
          <button className="btn" onClick={checkIn} disabled={busy}>{busy ? t.saving : camp?.people ? fill(t.checkInAs, { party: fmtParty(camp.people, lang) }) : t.getPass}</button>
          <p className="dim" style={{ textAlign: "center", margin: "8px 0 0" }}>{t.noSignup}</p>
          {/* Many camps only scan when they leave: the way out is a real button, not a small link. */}
          <button className="btn quiet" style={{ marginTop: 16 }} onClick={() => { setNote(""); setQi(0); setMode("leave"); }}>{t.leavingNow}</button>
        </div>
        <div style={{ marginTop: 8 }}><AppFoot /></div>
      </main>
    );

  // ---------- the conversation: one question per screen, each one skippable ----------
  if (mode === "ask" && asks[askI]) {
    const kind = asks[askI];
    const stepn = fill(t.stepOf, { n: fmtNum(askI + 1, lang), total: fmtNum(asks.length, lang) });
    return (
      <main className="screen">
        <TopBar lead={<span dir="ltr">{plot}</span>} />
        <form className="ask lq-q" key={kind} onSubmit={(e) => { e.preventDefault(); void answer(kind); }}>
          <p className="stepn">{stepn}</p>
          {kind === "name" && (
            <>
              <h1><label htmlFor="cname">{t.qName}</label></h1>
              <p className="hint">{t.qNameHint}</p>
              <input id="cname" className="in" style={{ marginTop: 16, fontSize: 20 }} value={nameIn} maxLength={32} onChange={(e) => setNameIn(e.target.value)} placeholder={t.qNamePh} autoComplete="off" enterKeyHint="next" />
              <label className="optin">
                <input type="checkbox" checked={showIn} onChange={(e) => setShowIn(e.target.checked)} />
                <span>{t.qShow}<small>{t.qShowHint}</small></span>
              </label>
            </>
          )}
          {kind === "people" && (
            <>
              <h1 id="ppl">{t.qPeople}</h1>
              <div className="step" style={{ marginTop: 24 }}>
                <span>{t.people}</span>
                <span className="b" role="group" aria-labelledby="ppl">
                  <button type="button" aria-label={t.fewer} onClick={() => setPeople((n) => Math.max(1, n - 1))}>−</button>
                  {/* Big camps are common (14 people, three cars): the number can be typed as well as stepped. */}
                  <input className="ppl-in" type="text" inputMode="numeric" aria-label={t.people} value={fmtNum(people, lang)}
                    onChange={(e) => { const d = e.target.value.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, ""); setPeople(Math.min(60, Math.max(1, Number(d) || 1))); }}
                    onFocus={(e) => e.target.select()} />
                  <button type="button" aria-label={t.more} onClick={() => setPeople((n) => Math.min(60, n + 1))}>+</button>
                </span>
              </div>
            </>
          )}
          {kind === "phone" && (
            <>
              <h1><label htmlFor="cphone">{t.qPhone}</label></h1>
              <p className="hint">{t.qPhoneHint}</p>
              <input id="cphone" className="in" style={{ marginTop: 16, fontSize: 20 }} dir="ltr" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={phoneIn} onChange={(e) => setPhoneIn(e.target.value)} placeholder={t.qPhonePh} aria-invalid={!!askErr || undefined} />
            </>
          )}
          {askErr && <p className="err" role="alert">{askErr}</p>}
          <div className="acts">
            <button className="btn" disabled={busy}>{busy ? t.saving : askI + 1 < asks.length ? t.next : t.save}</button>
            <button type="button" className="lnk" onClick={nextAsk}>{t.skip}</button>
          </div>
        </form>
      </main>
    );
  }

  // ---------- the pass is theirs: send it to themselves, set a reminder, or leave now ----------
  if (mode === "ask" || mode === "arrived") {
    const link = pass ? passLink(plot, pass.id) : "";
    return (
      <main className="screen">
        <TopBar lead={<span>{t.arriving}{sep(lang)}{fmtDay(pass?.inAt ?? now, lang)}</span>} />
        <div style={{ marginTop: 16 }}><Tilt><Pass v={view} lang={lang} /></Tilt></div>
        <h1 style={{ margin: "20px 0 0", fontSize: lang === "ar" ? 26 : 26, lineHeight: 1.3, fontWeight: 750 }}>{welcome || t.ready}</h1>
        <p style={{ margin: "6px 0 0", fontSize: lang === "ar" ? 18 : 16 }}>{t.passSavedHint}</p>
        {pass?.inPending && <p className="note" role="status">{held === "busy" ? t.busyCheckin : t.offlineCheckin}</p>}
        {sentNow && !pass?.inPending && <p className="note" role="status">{t.sentCheckin}</p>}
        {note && <p className="note" role="status">{note}</p>}
        {err && <p className="err" role="alert">{err}</p>}
        {pass && (
          <>
            <a className="btn quiet" style={{ marginTop: 20 }} href={waLink(fill(t.waText, { plot, url: link }))} target="_blank" rel="noopener noreferrer" data-wa>{t.waBtn}</a>
            <p className="dim" style={{ margin: "8px 0 0", fontSize: 14 }}>{t.waHint}</p>
          </>
        )}
        <div className="when">
          <p className="k" style={{ margin: 0, fontWeight: 650 }} id="whenk">{t.whenK}</p>
          <div className="seg" role="group" aria-labelledby="whenk">
            <button type="button" aria-pressed={when === "tonight"} onClick={() => setWhen("tonight")}>{t.whenTonight}</button>
            <button type="button" aria-pressed={when === "tomorrow"} onClick={() => setWhen("tomorrow")}>{t.whenTomorrow}</button>
            <button type="button" aria-pressed={when === "pick"} onClick={() => setWhen("pick")}>{t.whenPick}</button>
          </div>
          {when === "pick" && <input className="in" type="date" aria-label={t.whenPick} value={day} min={new Date(now + 4 * 3600e3).toISOString().slice(0, 10)} onChange={(e) => setDay(e.target.value)} dir="ltr" />}
          <button type="button" className="btn quiet" style={{ marginTop: 8 }} disabled={when === "pick" && !day}
            onClick={() => { const at = leaveTime(when === "pick" ? day : when); downloadIcs(plot, at, fill(t.icsTitle, { plot }), fill(t.icsBody, { url: link || `${location.origin}/p/${plot}` }), link || `${location.origin}/p/${plot}`); setNote(t.whenSaved); }}>{t.whenAdd}</button>
        </div>
        {/* The way to the leaving screen is a button here too, not only "scan the sign again" (testers had no sign). */}
        <p className="k" style={{ margin: "24px 0 0", fontWeight: 650 }}>{t.nextK}</p>
        <button className="btn" style={{ marginTop: 8 }} onClick={() => { setNote(""); setQi(0); setNotYet(false); setMode("leave"); }}>{t.leaveNowBtn}</button>
        {pass && <button className="lnk" onClick={undoCheckin}>{t.undoCheckin}</button>}
        <div style={{ marginTop: "auto" }}><AppFoot /></div>
      </main>
    );
  }

  // ---------- leaving: three questions said like a person, one at a time, each a big yes ----------
  const qs = [[t.lq1, t.lq1y], [t.lq2, t.lq2y], [t.lq3, t.lq3y]] as const;
  const stamped = mode === "stamped";
  function yes() {
    // Ask for the location early, while the camp is still answering, so the stamp is instant.
    if (!loc.current) loc.current = getLocation().catch(() => null);
    setNotYet(false);
    setChecks((c) => c.map((v, j) => (j === qi ? true : v)));
    if (qi < 2) setQi(qi + 1);
    else void stampIt();
  }
  return (
    <main className="screen">
      <TopBar lead={<span>{t.leaving}{sep(lang)}{fmtDay(pass?.outAt ?? now, lang)}</span>} />
      <div style={{ marginTop: 8 }}>
        <Pass v={view} lang={lang} animate={stamped} />
      </div>
      {note && !stamped && <p className="note" role="status">{note}</p>}
      {prevStamp && !stamped && <p className="note" role="status">{fill(t.alreadyStamped, { when: fmtAgo(prevStamp.t, lang) })}</p>}
      {!stamped && (
        <div className="lq">
          {qi === 0 && <p style={{ margin: "0 0 8px", fontSize: lang === "ar" ? 18 : 16, fontWeight: 650 }}>{t.leaveHi}</p>}
          <div className="dots" aria-hidden="true">{qs.map((_, i) => <i key={i} className={checks[i] || i < qi ? "on" : ""} />)}</div>
          <div className="lq-q" key={qi}>
            <p className="stepn" style={{ marginTop: 10 }}>{fill(t.stepOf, { n: fmtNum(qi + 1, lang), total: fmtNum(3, lang) })}</p>
            <h2>{qs[qi][0]}</h2>
          </div>
          {notYet && <p className="note" role="status">{t.notYetLine}</p>}
        </div>
      )}
      {err && <p className="err" role="alert">{err}</p>}
      <div style={{ marginTop: "auto", paddingTop: 16 }}>
        {stamped ? (
          <div className="btn ok" role="status"><Tick />{t.stamped}</div>
        ) : (
          <button className="btn" onClick={yes} disabled={busy} data-yes={qi}>
            {busy ? t.stamping : (<><Tick />{qs[qi][1]}</>)}
          </button>
        )}
        {!stamped && (
          <div style={{ display: "flex", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
            {qi > 0 && <button className="lnk" style={{ margin: 0 }} onClick={() => { setQi(qi - 1); setNotYet(false); }}>{t.back1}</button>}
            <button className="lnk" style={{ margin: 0 }} onClick={() => setNotYet(true)}>{t.notYet}</button>
          </div>
        )}
        {!stamped && (
          <Link className="lnk" href={`/pin?plot=${encodeURIComponent(plot)}&co=1${pass ? `&pass=${pass.id}` : ""}`}>{t.leftSomething}</Link>
        )}
      </div>
    </main>
  );
}
