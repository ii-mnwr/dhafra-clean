"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Picto } from "@/components/v4/Picto";
import { Lockup } from "@/components/Brand";
import { DICTS, fill, useI18n } from "@/lib/i18n";
import { BOTH, CREST_M, FESTIVAL, LANDING, SUNSET_MIN } from "@/lib/landing";
import { usePoll, type Stats } from "@/lib/api";
import { AREAS, areaOf, canonPlot, registerRanges } from "@/lib/areas";
import { dayOf } from "@/lib/season";
import { fmtNum, fmtTime, sep } from "@/lib/fmt";
import { useNow } from "@/lib/hooks";
import { reduced } from "@/lib/motion";
import { PROFILE_NS } from "@/lib/profile";

type WallList = { named: { name: string; en: string; ar: string; t: number }[]; unnamed: number; total: number };
type Wall = { real: WallList; test: WallList; area: { en: string; ar: string } | null };

// "Clean camps tonight": the camps that stamped clean tonight and chose to show their name, newest first; the rest
// are counted, never named. Test plots are listed apart and say so.
function CampWall({ lang }: { lang: "en" | "ar" }) {
  const t = DICTS[lang];
  const wall = usePoll<Wall>("/api/wall", 30000).data;
  const n = (v: number) => fmtNum(v, lang);
  const list = (w: WallList) => (
    <ol>
      {w.named.map((c, i) => (
        <li key={`${c.t}-${i}`}><b><bdi>{c.name}</bdi></b><span>{c[lang]}{sep(lang)}{fmtTime(c.t, lang)}</span></li>
      ))}
      {w.unnamed > 0 && w.named.length > 0 && <li><span style={{ whiteSpace: "normal" }}>{fill(t.wallMore, { n: n(w.unnamed) })}</span></li>}
    </ol>
  );
  return (
    <section className="w lm-wall" aria-labelledby="wall-h">
      <h2 className="lm-h2" id="wall-h">
        <span className="en" lang="en" dir="ltr">{DICTS.en.wallTitle}</span>
        <span className="ar" lang="ar" dir="rtl">{DICTS.ar.wallTitle}</span>
      </h2>
      <p className="lm-lede">{t.wallWhy}</p>
      {!wall ? null : wall.real.total === 0 ? (
        <p className="lm-count">{t.wallEmpty}</p>
      ) : wall.real.named.length === 0 ? (
        <p className="lm-count">{fill(t.wallOnly, { n: n(wall.real.total) })}</p>
      ) : (
        list(wall.real)
      )}
      {wall?.area && <p className="area">{fill(t.wallArea, { area: wall.area[lang] })}</p>}
      {wall && wall.test.named.length > 0 && (
        <div className="test">
          <h3>{t.wallTest}</h3>
          {list(wall.test)}
        </div>
      )}
    </section>
  );
}

// The front page is a survey sheet of Tal Moreeb: the dune drawn from its own elevation data, a section through
// the crest, and the sweep (every plot on the register, filled from real check-ins and stamps). One number, one
// verb, one interaction: typing a plot code finds its square.

const pad = (n: number) => String(n).padStart(3, "0");
const TOTAL = AREAS.reduce((n, a) => n + a.to - a.from + 1, 0);

// Festival night and sunset, UAE calendar days. Outside the festival: the season dates and no sunset.
function festivalNight(now: number) {
  const d = dayOf(now), a = dayOf(FESTIVAL.start - 4 * 3600e3), b = dayOf(FESTIVAL.end - 4 * 3600e3);
  if (d < a || d > b) return null;
  const n = d - a + 1, total = b - a + 1;
  const min = Math.round(SUNSET_MIN.first + ((SUNSET_MIN.last - SUNSET_MIN.first) * (d - a)) / (b - a));
  // The sunset minute as a UAE clock time, written by the app's own time format (Arabic: ٥:٤٤ م).
  const sunset = Date.UTC(2026, 0, 1, 0, min) - 4 * 3600e3;
  return { n, total, sunset };
}

// A typed code: as on the sign ("TM-044", "tm44"), or just the number when the register has one prefix.
const PREFIXES = [...new Set(AREAS.map((a) => a.prefix))];
function readCode(v: string) {
  const s = v.replace(/\s+/g, "");
  if (!s) return null;
  return canonPlot(s) ?? (/^\d{1,3}$/.test(s) && PREFIXES.length === 1 ? canonPlot(`${PREFIXES[0]}-${s}`) : null);
}

// A code that is not on the register, written the way a sign would write it ("tm 999" is TM-999).
function shownCode(v: string) {
  const s = v.replace(/\s+/g, "").toUpperCase().slice(0, 16);
  const m = /^([A-Z]{1,6})-?(\d{1,5})$/.exec(s);
  if (m) return `${m[1]}-${m[2].padStart(3, "0")}`;
  if (/^\d{1,5}$/.test(s) && PREFIXES.length === 1) return `${PREFIXES[0]}-${s.padStart(3, "0")}`;
  return s || "—";
}

// The section through the crest: drawn in a 900 x 150 box stretched to the column; labels are HTML so they
// keep their size on a phone.
const W = 900, H = 150, LO = 70, HI = 240, BASE = H - 14;
const X0 = PROFILE_NS[0][0], X1 = PROFILE_NS[PROFILE_NS.length - 1][0];
const px = (d: number) => ((d - X0) / (X1 - X0)) * W;
const py = (e: number) => H - 18 - ((e - LO) / (HI - LO)) * (H - 34);
const LINE = PROFILE_NS.map(([d, e], i) => `${i ? "L" : "M"}${px(d).toFixed(1)} ${py(e).toFixed(1)}`).join("");
const TICKS = [-900, -600, -300, 0, 300, 600, 900];

function Section({ lang }: { lang: "en" | "ar" }) {
  const L = LANDING[lang];
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || reduced() || !("IntersectionObserver" in window)) return;
    el.classList.add("armed");
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("drawn"); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(2)}%`;
  const tick = (m: number) => (m === 0 ? L.tickCrest : fill(m < 0 ? L.tickN : L.tickS, { d: fmtNum(Math.abs(m), lang) }));
  return (
    <div className="w lm-sec">
      <div className="lm-chart" ref={box} role="img" aria-label={L.sectionAria} dir="ltr">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={`${LINE} L${W} ${BASE} L0 ${BASE}Z`} fill="var(--crest)" fillOpacity=".35" />
          <path d={LINE} fill="none" stroke="var(--goat)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          <line x1="0" x2={W} y1={BASE} y2={BASE} stroke="var(--goat)" strokeOpacity=".4" vectorEffect="non-scaling-stroke" />
          {TICKS.map((m) => <line key={m} x1={px(m)} x2={px(m)} y1={BASE} y2={BASE + 6} stroke="var(--goat)" vectorEffect="non-scaling-stroke" />)}
        </svg>
        {TICKS.map((m) => (
          <span key={m} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`lm-tick${Math.abs(m) % 900 ? " minor" : ""}${m === X0 ? " first" : m === X1 ? " last" : ""}`} style={{ left: pct(px(m), W) }}>{tick(m)}</span>
        ))}
        <span className="lm-plab" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} style={{ left: `calc(${pct(px(0), W)} + 8px)`, top: `calc(${pct(py(CREST_M), H)} - 22px)` }}>{fill(lang === "ar" ? "{m} م" : "{m} m", { m: fmtNum(CREST_M, lang) })}</span>
        <span className="lm-plab" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} style={{ left: pct(px(250), W), top: `calc(${pct(py(150), H)} - 16px)` }}>{L.slipFace}</span>
        <i className="lm-wipe" aria-hidden="true" />
      </div>
      <dl>
        {L.facts.map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
    </div>
  );
}

export default function Landing() {
  const { lang, toggleLang } = useI18n();
  const L = LANDING[lang];
  const other = lang === "ar" ? "en" : "ar";
  const router = useRouter();
  const stats = usePoll<Stats>("/api/stats", 20000);
  const now = useNow();
  const [code, setCode] = useState("");
  // The code as typed, after Open was pressed on a code that is not on the register.
  const [missed, setMissed] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const night = now ? festivalNight(now) : null;
  const marks = stats.data?.marks ?? {};
  const okCount = Object.values(marks).filter((m) => m === "ok").length;
  const plot = readCode(code);
  const me = plot ? Number(plot.split("-")[1]) : -1;
  const mePrefix = plot?.split("-")[0];
  const n = (v: number) => fmtNum(v, lang);

  const go = (leave: boolean) => {
    if (!plot) {
      setMissed(shownCode(code));
      return input.current?.focus();
    }
    router.push(`/p/${plot}${leave ? "?leave=1" : ""}`);
  };

  return (
    <div className="lm" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="lm-strip">
        <div className="w">
          <span lang="en">{BOTH.place.en}</span>
          <span lang="ar">{BOTH.place.ar}</span>
          <span className="hs" dir="ltr">{BOTH.coords}</span>
          {now > 0 && <span>{night ? fill(L.night, { n: n(night.n), total: n(night.total) }) : L.season}</span>}
          {night && <span>{fill(L.sunset, { t: fmtTime(night.sunset, lang) })}</span>}
        </div>
      </div>

      <header className="lm-nav">
        <div className="w">
          <span className="brand" role="img" aria-label={`${BOTH.brand.ar} · ${BOTH.brand.en}`}><Lockup /></span>
          <nav aria-label={BOTH.brand[lang]}>
            <Link href="/pass">{L.nav.passes}</Link>
            <Link href="/pin">{L.nav.pin}</Link>
            <Link href="/crew">{L.nav.crew}</Link>
            <Link href="/plots">{L.nav.signs}</Link>
            <button className="lang" onClick={toggleLang} lang={other} aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}>{DICTS[lang].lang}</button>
          </nav>
        </div>
      </header>

      {/* Why the page exists, said once before the drawing: the sweep below starts empty, the problem does not. */}
      <div className="lm-why">
        <p className="w lm-fest">{DICTS[lang].festival}</p>
        <p className="w">{L.why}</p>
        <p className="w lm-who"><b>{L.who}</b> <Link href="/p/TM-901">{L.tryLink}</Link></p>
      </div>

      {/* The dune drawn from its own survey; the two scripts composed on either side of the crest. */}
      <section className="lm-hero">
        <div className="lm-sheet">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/terrain/tanaka.svg" alt={L.sheetAlt} width={1280} height={1024} fetchPriority="high" />
        </div>
        <div className="lm-frame">
          <h1 className="lm-arlead" lang="ar" dir="rtl">
            {/* the place name never breaks across lines */}
            {BOTH.arLead.split(BOTH.place.ar).flatMap((part, i) => (i ? [<span key={i} className="nb">{BOTH.place.ar}</span>, part] : [part]))}
          </h1>
          <div className="lm-low">
            <p className="lm-enlead" lang="en" dir="ltr">{BOTH.enLead}</p>
            <p className="lm-cap" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>{L.caption}</p>
          </div>
        </div>
        <div className="lm-crest">
          <span lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}><b>{fill(L.crest, { m: n(CREST_M) })}</b>{L.crestSub}</span>
        </div>
      </section>

      <Section lang={lang} />

      <div className="w lm-sweep">
        <div>
          <h2 className="lm-h2">
            <span className="en" lang="en" dir="ltr">{BOTH.sweep.en}</span>
            <span className="ar" lang="ar" dir="rtl">{BOTH.sweep.ar}</span>
          </h2>
          <p className="lm-lede">{L.sweepLede}</p>
          <div className="lm-reg" role="img" aria-label={fill(L.registerAria, { total: n(TOTAL), areas: n(AREAS.length) })}>
            {AREAS.map((a) => (
              <div className="lm-area" key={`${a.prefix}${a.from}`}>
                <div className="hd">
                  <span lang="en" dir="ltr">{a.en.toUpperCase()} · {a.prefix}-{pad(a.from)}–{pad(a.to)}</span>
                  <span lang="ar">{a.ar}</span>
                </div>
                <div className="cells" aria-hidden="true">
                  {Array.from({ length: a.to - a.from + 1 }, (_, i) => {
                    const c = `${a.prefix}-${pad(a.from + i)}`;
                    const m = marks[c];
                    const isMe = mePrefix === a.prefix && me === a.from + i;
                    return <i key={c} title={c} className={`${m ?? ""}${isMe ? " me" : ""}`} />;
                  })}
                </div>
              </div>
            ))}
          </div>
          <div className="lm-key">
            <span><i />{L.keyNone}</span>
            <span><i className="ok" />{L.keyOk}</span>
            <span><i className="me" />{L.keyMe}</span>
          </div>
          <p className="lm-count">{stats.data ? fill(okCount ? L.count : L.countNone, { n: n(okCount), total: n(TOTAL) }) : " "}</p>
        </div>

        <div className="lm-act">
          <form className="lm-entry" onSubmit={(e) => { e.preventDefault(); go(false); }}>
            <label htmlFor="lm-code"><span lang="en">{BOTH.codeLabel.en}</span><span lang="ar">{BOTH.codeLabel.ar}</span></label>
            <div className="row">
              <input id="lm-code" ref={input} value={code} onChange={(e) => { setCode(e.target.value); setMissed(""); }} aria-invalid={!!missed || undefined} placeholder="TM-___" dir="ltr" autoCapitalize="characters" autoComplete="off" spellCheck={false} aria-describedby="lm-found" />
              <button type="submit">{L.open}</button>
            </div>
          </form>
          <div className="lm-doors">
            <button type="button" onClick={() => go(false)}><b lang="en">{BOTH.arrive.en}</b><span lang="ar">{BOTH.arrive.ar}</span></button>
            <button type="button" onClick={() => go(true)}><b lang="en">{BOTH.leave.en}</b><span lang="ar">{BOTH.leave.ar}</span></button>
          </div>
          <p className="lm-found" id="lm-found" aria-live="polite">
            {plot ? (
              <><b dir="ltr">{plot}</b>{sep(lang)}{areaOf(plot)?.[lang]}{sep(lang)}{L.found[marks[plot] === "ok" ? "ok" : "none"]}</>
            ) : missed ? (
              <span className="miss" role="alert">{fill(L.noPlot, { code: missed })}</span>
            ) : code.trim().length >= 2 ? (
              fill(L.notPrinted, { ranges: registerRanges() })
            ) : null}
          </p>
          <p className="lm-note">{L.note}</p>
          <div className="lm-rules">
            {L.rules.map((r, i) => (
              <div key={r.kind}>
                <Picto kind={r.kind} size={28} />
                <span>{r.text}<small lang={other} dir={other === "ar" ? "rtl" : "ltr"}>{LANDING[other].rules[i].text}</small></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <CampWall lang={lang} />

      <footer className="lm-foot">
        <div className="w">
          <span className="links">
            <Link href="/pass">{L.nav.passes}</Link>
            <Link href="/pin">{L.nav.pin}</Link>
            <Link href="/crew">{L.nav.crew}</Link>
            <Link href="/plots">{L.footSigns}</Link>
          </span>
          <span>{L.foot}</span>
        </div>
      </footer>
    </div>
  );
}
