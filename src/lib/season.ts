import type { Checkin, Checkout, Pin } from "./store";
import { AREAS } from "./areas";
import { ROUTE_HOURS } from "./constants";

// The Liwa festival runs from December into January. A season is named by the year it starts in:
// 16 Dec 2026 and 4 Jan 2027 are both "Liwa 2026". All dates are UAE time.
export function seasonOf(t: number) {
  const d = new Date(t + 4 * 3600 * 1000); // UTC+4, no daylight saving
  const y = d.getUTCFullYear();
  return d.getUTCMonth() >= 6 ? y : y - 1;
}

export const HOUR = 3600 * 1000;

// A check-in is resolved when the same camp stamped it (linked by id) or anybody checked the plot out
// after it, or a crew walked it and marked it cleared.
export function resolveCheckins(checkins: Checkin[], checkouts: Checkout[]) {
  const byId = new Map(checkouts.filter((c) => c.checkinId).map((c) => [c.checkinId!, c]));
  return checkins.map((ci) => {
    const out = byId.get(ci.id) ?? checkouts.find((c) => !c.checkinId && c.plot === ci.plot && c.t >= ci.t);
    return { ci, out: out ?? null };
  });
}

// A stamp counts as clean unless it came within MIN_STAY of the same phone's check-in (flagged "early").
export const countsClean = (c: Checkout) => c.clean && !c.early;

export type Ledger = {
  visits: number; // camps that used a plot this season (check-ins, plus check-outs that never checked in)
  clean: number; // of those, stamped clean or found clean by a crew
  unstamped: number; // checked in more than ROUTE_HOURS ago, no stamp, not walked by a crew
  medianClearMin: number | null; // litter pin to "cleared" by a crew
  areas: { en: string; ar: string; visits: number; clean: number }[];
  // The most recent clean stamp, any season. Its place is rounded to about 100 m: the camp has left, and the
  // public page needs the plot, not the people.
  latest: { plot: string; t: number; lat?: number; lng?: number } | null;
};

export function ledger(checkins: Checkin[], checkouts: Checkout[], pins: Pin[], now = Date.now()): Ledger {
  const season = seasonOf(now);
  const ins = checkins.filter((c) => seasonOf(c.t) === season);
  const outs = checkouts.filter((c) => seasonOf(c.t) === season);
  const res = resolveCheckins(ins, outs);
  const linked = new Set(res.map((r) => r.out?.id).filter(Boolean));
  const loose = outs.filter((c) => !linked.has(c.id));
  const rows = [
    ...res.map((r) => ({ plot: r.ci.plot, clean: !!((r.out && countsClean(r.out)) || r.ci.clearedAt) })),
    ...loose.map((c) => ({ plot: c.plot, clean: countsClean(c) })),
  ];
  const unstamped = res.filter((r) => !r.out && !r.ci.clearedAt && now - r.ci.t > ROUTE_HOURS * HOUR).length;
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
  const last = checkouts.filter(countsClean).sort((a, b) => b.t - a.t)[0];
  const r3 = (v?: number) => (v == null ? undefined : Math.round(v * 1000) / 1000);
  return {
    visits: rows.length,
    clean: rows.filter((r) => r.clean).length,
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
    .filter((r) => !r.out && !r.ci.clearedAt && now - r.ci.t >= ROUTE_HOURS * HOUR)
    .map((r) => ({ plot: r.ci.plot, t: r.ci.t }))
    .sort((a, b) => a.t - b.t)
    .slice(0, 4);
}
