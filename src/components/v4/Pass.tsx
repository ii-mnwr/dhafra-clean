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
  const leftSome = !!v.outAt && v.clean === false;
  const yr = (y: number) => (ar ? fmtNum(y, "ar").replace(/٬/g, "") : String(y));
  const sub = [v.area, v.people ? fmtParty(v.people, lang) : null].filter(Boolean).join(sep(lang));
  return (
    <div className={`pass${compact ? " compact" : ""}${stamped && animate ? " pressing" : ""}`} lang={lang} dir={ar ? "rtl" : "ltr"}>
      <div className="pbg" aria-hidden="true"><Fibre /></div>
      <div className="ph">
        <span>{t.plotPass}</span>
        <span>{fill(t.liwa, { y: yr(v.season) })}</span>
      </div>
      <Perf />
      <div className="pcode" dir="ltr">{v.plot}</div>
      <div className="psub">{sub}</div>
      {!compact && (
        <div className="fields">
          <div className="f">
            <small>{t.checkedIn}</small>
            <b>{v.inAt ? <When t={v.inAt} lang={lang} /> : <>{t.noPass}<br />&nbsp;</>}</b>
          </div>
          <div className="f">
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
            <div className={`slot${stamped ? " filled" : ""}${animate ? " anim" : ""}`} data-slot>
              <div className="wrow"><WeaveRow w={232} seed={v.past.length * 3} weave={animate && stamped} rtl={ar} /></div>
              {!stamped && <span className="wait">{leftSome ? t.leftForCrew : t.wovenWhen}</span>}
            </div>
          </div>
        </div>
      </div>
      {/* The press: the stamp comes down in 3D, squashes on contact, the ink spreads, the card dips. */}
      <div className={`stamp${stamped ? "" : " wait"}`} aria-hidden={!stamped}>
        {stamped && animate && <i className="stamp-shadow" aria-hidden="true" />}
        <div className={`press${stamped && animate ? " land" : ""}`}>
          <div className="ink">
            <Stamp lang={lang} plot={v.plot} season={v.season} size={148} />
          </div>
        </div>
      </div>
    </div>
  );
}
