import type { Check, Checkin, Checkout, Pin } from "./store";
import { AREAS, areaOf } from "./areas";
import { ROUTE_HOURS } from "./constants";

// The Liwa festival runs from December into January. A season is named by the year it starts in:
// 16 Dec 2026 and 4 Jan 2027 are both "Liwa 2026". All dates are UAE time.
export function seasonOf(t: number) {
  const d = new Date(t + 4 * 3600 * 1000); // UTC+4, no daylight saving
  const y = d.getUTCFullYear();
  return d.getUTCMonth() >= 6 ? y : y - 1;
}

export const HOUR = 3600 * 1000;
// The UAE calendar day of a time, as a number (days since 1970, UTC+4).
export const dayOf = (t: number) => Math.floor((t + 4 * HOUR) / (24 * HOUR));

// A check-in is resolved only by the same camp's own stamp (linked by its check-in id, held on that phone), or by
// a crew clearing it. A stamp with no link never closes anybody's visit: it is listed apart as unverified, so a
// stranger's stamp can neither raise the rate nor take a plot off the crews' route.
export function resolveCheckins(checkins: Checkin[], checkouts: Checkout[]) {
  const byId = new Map(checkouts.filter((c) => c.checkinId).map((c) => [c.checkinId!, c]));
  return checkins.map((ci) => ({ ci, out: byId.get(ci.id) ?? null }));
}

// Still on the crews' route: no stamp of its own, or a stamp that does not count as clean (early, or "left
// something"), and not cleared by a crew.
export const needsCrew = (r: { ci: Checkin; out: Checkout | null }) => !r.ci.clearedAt && (!r.out || !countsClean(r.out));

// A stamp counts as clean unless it came within MIN_STAY of the same phone's check-in (flagged "early").
export function countsClean(c: Checkout) { return c.clean && !c.early; }

export type Ledger = {
  visits: number; // camps that checked in on a plot this season: the rate's base. Stamps with no check-in are not visits.
  clean: number; // of those, left clean: a crew's check decides when there is one, else the camper's stamp.
  // A plot a crew had to clear is NOT clean: the crew cleaned up after the camp.
  // Who says it was clean (the split that makes the rate more than the camper's word):
  stampedClean: number; // visits a camper stamped clean (counted stamps only)
  crewClean: number; // visits a crew checked and found clean
  crewCleared: number; // checked in, never stamped, a crew had to go and clear it (counted as not clean)
  unverified: number; // clean stamps with no check-in before them: shown on their own, never in the rate
  spotChecked: number; // camper-stamped clean visits a crew went back and checked
  spotAgree: number; // of those, the crew found them clean as stamped
  bags: number; // bags crews carried away this season: checked plots, cleared plots and cleared pins
  bagsToday: number; // the same, today (UAE time): the number a crew's manager asks for
  unstamped: number; // checked in more than ROUTE_HOURS ago, no stamp, not walked by a crew
  medianClearMin: number | null; // litter pin to "cleared" by a crew
  areas: { en: string; ar: string; visits: number; clean: number }[];
  // The most recent clean stamp, any season. Its place is rounded to about 100 m: the camp has left, and the
  // public page needs the plot, not the people.
  latest: { plot: string; t: number; lat?: number; lng?: number } | null;
};

// One row per visit: the plot, when it ended (or began, if still open), what the camper said, and what a crew
// found. A crew's check wins over the camper's stamp. A plot a crew had to clear is not clean. Rows from a stamp
// with no check-in are marked loose: they are listed, but they are not visits and never move the rate.
type Row = { plot: string; t: number; stamped: boolean; walked: boolean; check: Check | null; clean: boolean; loose: boolean };
function visitRows(ins: Checkin[], outs: Checkout[], checks: Check[]): Row[] {
  const byCo = new Map(checks.map((k) => [k.checkoutId, k]));
  const res = resolveCheckins(ins, outs);
  const linked = new Set(res.map((r) => r.out?.id).filter(Boolean));
  const loose = outs.filter((c) => !linked.has(c.id));
  const row = (plot: string, t: number, out: Checkout | null, walked: boolean, isLoose: boolean): Row => {
    const stamped = !!out && countsClean(out);
    const check = out ? byCo.get(out.id) ?? null : null;
    return { plot, t, stamped, walked, check, clean: check ? check.clean : stamped && !walked, loose: isLoose };
  };
  return [
    ...res.map((r) => row(r.ci.plot, r.out?.t ?? r.ci.clearedAt ?? r.ci.t, r.out, !r.out && !!r.ci.clearedAt, false)),
    ...loose.map((c) => row(c.plot, c.t, c, false, true)),
  ];
}

const WEEK = 7 * 24 * HOUR;
// The local norm for the Done screen: true when the plot's area had at least 5 visits in the last 7 days and
// at least 60% were left clean. Never a negative norm: below the bar the screen says nothing.
export function areaNorm(plot: string, checkins: Checkin[], checkouts: Checkout[], checks: Check[], now = Date.now()) {
  const a = areaOf(plot);
  if (!a) return false;
  const inArea = (p: string) => areaOf(p) === a;
  const rows = visitRows(checkins.filter((c) => inArea(c.plot)), checkouts.filter((c) => inArea(c.plot)), checks).filter((r) => !r.loose && now - r.t <= WEEK);
  const clean = rows.filter((r) => r.clean).length;
  return rows.length >= 5 && clean / rows.length >= 0.6;
}

export function ledger(checkins: Checkin[], checkouts: Checkout[], pins: Pin[], checks: Check[] = [], now = Date.now()): Ledger {
  const season = seasonOf(now);
  const ins = checkins.filter((c) => seasonOf(c.t) === season);
  const outs = checkouts.filter((c) => seasonOf(c.t) === season);
  const res = resolveCheckins(ins, outs);
  const all = visitRows(ins, outs, checks);
  const rows = all.filter((r) => !r.loose);
  const unstamped = res.filter((r) => needsCrew(r) && now - r.ci.t > ROUTE_HOURS * HOUR).length;
  const mins = pins
    .filter((p) => p.status === "cleared" && p.clearedAt)
    .map((p) => (p.clearedAt! - p.t) / 60000)
    .sort((a, b) => a - b);
  const medianClearMin = mins.length ? Math.round(mins[Math.floor((mins.length - 1) / 2)]) : null;
  const areas = AREAS.map((a) => {
    const rs = rows.filter((r) => {
      const m = /^([A-Z]+)-?(\d+)$/.exec(r.plot);
      return m && m[1] === a.prefix && +m[2] >= a.from && +m[2] <= a.to;
    });
    return { en: a.en, ar: a.ar, visits: rs.length, clean: rs.filter((r) => r.clean).length };
  }).filter((a) => a.visits > 0);
  // The hero shows only a camp's own counted stamp (linked to its check-in), never an unverified one.
  const last = checkouts.filter((c) => c.checkinId && countsClean(c) && checkins.some((ci) => ci.id === c.checkinId)).sort((a, b) => b.t - a.t)[0];
  const bagsOf = (when: (t: number) => boolean) =>
    checks.filter((k) => when(k.t)).reduce((n, k) => n + k.bags, 0) +
    checkins.filter((c) => c.clearedAt && when(c.clearedAt)).reduce((n, c) => n + (c.clearedBags ?? 0), 0) +
    pins.filter((p) => p.status === "cleared" && p.clearedAt && when(p.clearedAt)).reduce((n, p) => n + (p.bags ?? 0), 0);
  const r3 = (v?: number) => (v == null ? undefined : Math.round(v * 1000) / 1000);
  return {
    visits: rows.length,
    clean: rows.filter((r) => r.clean).length,
    stampedClean: rows.filter((r) => r.stamped).length,
    crewClean: rows.filter((r) => r.check?.clean).length,
    crewCleared: rows.filter((r) => r.walked).length,
    unverified: all.filter((r) => r.loose && r.stamped).length,
    spotChecked: rows.filter((r) => r.stamped && r.check).length,
    spotAgree: rows.filter((r) => r.stamped && r.check?.clean).length,
    bags: bagsOf((t) => seasonOf(t) === season),
    bagsToday: bagsOf((t) => dayOf(t) === dayOf(now)),
    unstamped,
    medianClearMin,
    areas,
    latest: last ? { plot: last.plot, t: last.t, lat: r3(last.lat), lng: r3(last.lng) } : null,
  };
}

// The public view of the morning route: plot codes and the day they checked in, nothing else
// (no places, no head counts, no litter pins). The crew page has the full route.
export function publicRoute(checkins: Checkin[], checkouts: Checkout[], now = Date.now()) {
  return resolveCheckins(checkins, checkouts)
    .filter((r) => needsCrew(r) && now - r.ci.t >= ROUTE_HOURS * HOUR)
    .map((r) => ({ plot: r.ci.plot, t: r.ci.t }))
    .sort((a, b) => a.t - b.t)
    .slice(0, 4);
}

// The public sweep: for each plot used this season, where its latest visit stands. "ok" when that visit counted
// clean (a crew found it clean, or the camp's own counted stamp); "open" when the camp checked in and has not
// (yet) left it as found. Stamps with no check-in are not visits and mark nothing. Plot codes only: no times,
// no places, no head counts.
export type PlotMark = "open" | "ok";
export function plotMarks(checkins: Checkin[], checkouts: Checkout[], checks: Check[] = [], now = Date.now()) {
  const season = seasonOf(now);
  const rows = visitRows(checkins.filter((c) => seasonOf(c.t) === season), checkouts.filter((c) => seasonOf(c.t) === season), checks)
    .filter((r) => !r.loose)
    .sort((a, b) => a.t - b.t);
  const out: Record<string, PlotMark> = {};
  for (const r of rows) out[r.plot] = r.clean ? "ok" : "open";
  return out;
}
