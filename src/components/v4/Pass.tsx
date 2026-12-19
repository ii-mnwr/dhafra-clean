"use client";
import { fmtDay, fmtNum, fmtParty, fmtTime, sep, type Lang } from "@/lib/fmt";
import { DICTS, fill } from "@/lib/i18n";
import { Stamp } from "./Stamp";
import { WeaveRow } from "./Weave";
import { useSvgId } from "./ids";

export type PassView = {
  plot: string;
  season: number;
  area: string;
  people?: number;
  inAt?: number;
  outAt?: number;
  clean?: boolean;
  past: number[]; // earlier seasons this phone stamped this plot clean
  crewChecked?: boolean; // a crew went back after this camp left and found the plot clean
  early?: boolean; // stamped too soon after arriving: not counted
  crewNot?: boolean; // a crew went back and found litter: the camper is told, plainly, once
  name?: string; // what the camp is called (r8): the pass is theirs, not the same print for everyone
  serial?: number; // "Clean camp No. N", issued with a counted stamp
  test?: boolean; // a test plot: the serial is from the test series and says so
};

function Fibre() {
  const id = useSvgId("fib");
  return (
    <svg className="fibre" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
      <filter id={id}>
        <feTurbulence type="fractalNoise" baseFrequency=".9 .045" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 .54  0 0 0 0 .45  0 0 0 0 .34  0 0 0 -.9 .32" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

export function Perf() {
  const id = useSvgId("pf");
  return (
    <div className="perf" aria-hidden="true">
      <svg width="100%" height="8">
        <defs>
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="2" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="8" fill={`url(#${id})`} />
      </svg>
    </div>
  );
}

function When({ t, lang }: { t?: number; lang: Lang }) {
  if (!t) return <>—<br />&nbsp;</>;
  return (<>{fmtDay(t, lang)}<br />{fmtTime(t, lang)}</>);
}

// The plot pass, printed on card stock. Seasons are woven rows; this season's row weaves in when stamped.
export function Pass({ v, lang, animate = false, compact = false }: { v: PassView; lang: Lang; animate?: boolean; compact?: boolean }) {
  const t = DICTS[lang];
  const ar = lang === "ar";
  const stamped = !!v.outAt && v.clean === true;
  const leftSome = !!v.outAt && v.clean === false && !v.early;
  const yr = (y: number) => (ar ? fmtNum(y, "ar").replace(/٬/g, "") : String(y));
  // Pledge at the gate, stamp at the exit. A checked-in pass has its own pledge row: the promise in words, and
  // an empty dashed outline where the stamp will land. At check-out the stamp lands exactly in that outline,
  // which fades as the ink makes contact (design/TOKENS.md). Nothing in the row overlaps any other text.
  const press = (size: number) => (
    <>
      {stamped && animate && <i className="stamp-shadow" aria-hidden="true" />}
      {/* ink spreading from the impact, once, at contact */}
      {stamped && animate && <i className="inkspread" aria-hidden="true" />}
      {/* The press: the stamp comes down in 3D, squashes on contact, the ink spreads, the card dips. */}
      <div className={`press${stamped && animate ? " land" : ""}`} aria-hidden={!stamped}>
        <div className="ink">
          <Stamp lang={lang} plot={v.plot} season={v.season} size={size} />
        </div>
      </div>
    </>
  );
  // The row: on a pledged pass from check-in; on a pass that never checked in, only once it is stamped.
  const row = !compact && !leftSome && (!!v.inAt || stamped);
  const outline = !!v.inAt && (!stamped || animate);
  const sub = [v.area, v.people ? fmtParty(v.people, lang) : null].filter(Boolean).join(sep(lang));
  return (
    <div className={`pass${compact ? " compact" : ""}${stamped && animate ? " pressing" : ""}`} lang={lang} dir={ar ? "rtl" : "ltr"}>
      <div className="pbg" aria-hidden="true"><Fibre /></div>
      <div className="ph">
        <span className="pname"><bdi>{v.name || t.plotPass}</bdi></span>
        <span>{fill(t.liwa, { y: yr(v.season) })}</span>
      </div>
      <Perf />
      <div className="pcode" dir="ltr">{v.plot}</div>
      <div className="psub">{sub}</div>
      {row && (
        <div className={`prow${stamped ? " kept" : ""}`} data-prow>
          <div className="ptext">
            {/* the surveyor's verb: a mark that was already there is booked "found"; the camper's stamp is "set" */}
            {stamped && <span className="pset">{t.set}</span>}
            <b>{stamped ? (v.inAt ? t.leftAsFound : t.leftClean) : t.pledge}</b>
            {!stamped && <small>{t.pledgeHint}</small>}
          </div>
          <div className="pslot">
            {outline && (
              <svg className={`pledge${stamped ? " inked" : ""}`} viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><circle cx="60" cy="60" r="58" /></svg>
            )}
            <div className={`stamp${stamped ? "" : " wait"}`}>{press(120)}</div>
          </div>
        </div>
      )}
      {compact && <div className={`stamp${stamped ? "" : " wait"}`}>{press(148)}</div>}
      {!compact && (
        <div className="fields">
          <div className="f">
            <small>{t.checkedIn}</small>
            <b>{v.inAt ? <When t={v.inAt} lang={lang} /> : <>{t.noPass}<br />&nbsp;</>}</b>
          </div>
          <div className="f out">
            <small>{t.checkedOut}</small>
            <b data-outt><When t={v.outAt} lang={lang} /></b>
          </div>
        </div>
      )}
      <div className="recw">
        <span className="rt">{t.cleanSeasons}</span>
        <div className="rec">
          {v.past.map((y, i) => (
            <div className="rl" key={y}>
              <span>{fill(t.liwa, { y: yr(y) })}</span>
              <WeaveRow w={232} seed={i * 3} />
            </div>
          ))}
          <div className="rl">
            <span>{fill(t.liwa, { y: yr(v.season) })}</span>
            <div className={`slot${stamped ? " filled" : ""}${animate && stamped ? " anim" : ""}`} data-slot>
              {/* The loom's three beats (design/TOKENS.md, Motion): the warp lifts, the weft crosses in reading
                  direction (the cover slides off right to left in Arabic), and the row is beaten tight. */}
              <div className="wrow">
                <WeaveRow w={232} seed={v.past.length * 3} />
                {animate && stamped && <i className="weft" aria-hidden="true" />}
              </div>
              {animate && stamped && <i className="warp" aria-hidden="true" />}
              {!stamped && <span className="wait">{v.early ? t.earlyPass : leftSome ? t.leftForCrew : t.wovenWhen}</span>}
            </div>
          </div>
        </div>
      </div>
      {stamped && v.serial && (
        <div className="pserial">{v.test ? `${fill(t.cardSerial, { n: (ar ? fmtNum(v.serial, "ar") : String(v.serial).padStart(4, "0")) })} · ${t.cardTest}` : fill(t.cardSerial, { n: ar ? fmtNum(v.serial, "ar") : String(v.serial).padStart(4, "0") })}</div>
      )}
      {v.crewNot && stamped && <p className="crewnot" role="status">{t.crewNot}</p>}
      {v.crewChecked && stamped && (
        <div className="crewok">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M5 8.2l2 1.9L11 6" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          {t.crewMark}
        </div>
      )}
    </div>
  );
}
