// Areas are derived from the plot code, nothing else. The names below are working names until the
// festival's own plot map is known: edit this list, and every screen and the ledger follow.
// This table is also the plot register: only codes inside a range are real printed codes, and the server
// refuses any other (canonPlot). A plot is always written as on the sign: prefix, dash, three digits.
export type Area = { prefix: string; from: number; to: number; en: string; ar: string };

export const AREAS: Area[] = [
  { prefix: "TM", from: 0, to: 99, en: "Moreeb North", ar: "شمال مرعب" },
  { prefix: "TM", from: 100, to: 199, en: "Hill Camp", ar: "مخيم التل" },
  { prefix: "TM", from: 200, to: 399, en: "Festival Road", ar: "طريق المهرجان" },
];

// Judges' demo plots: real codes that scan, check in, stamp, pin and walk like any other, but are stored apart in
// effect: no public number (/api/stats, the sweep, the area figures, /api/geo) and no real crew list ever counts
// them. They are not in AREAS, so the register and its total stay the printed plots only.
export const DEMO: Area = { prefix: "TM", from: 900, to: 949, en: "Judges' demo plot · not counted", ar: "قطعة تجريبية للحكّام · لا تُحتسب" };
export const isDemo = (plot: string | null | undefined) => {
  const m = /^([A-Z]+)-?(\d+)$/.exec(String(plot ?? ""));
  return !!m && m[1] === DEMO.prefix && +m[2] >= DEMO.from && +m[2] <= DEMO.to;
};
// Drop demo records from anything that is published or shown to the real crews.
export const notDemo = <T extends { plot?: string }>(list: T[]) => list.filter((x) => !isDemo(x.plot));
export const onlyDemo = <T extends { plot?: string }>(list: T[]) => list.filter((x) => isDemo(x.plot));

export const FALLBACK_AREA = { en: "Tal Moreeb", ar: "تل مرعب" };

export function areaOf(plot: string): Area | null {
  const m = /^([A-Z]+)-?(\d+)$/.exec(plot);
  if (!m) return null;
  const n = Number(m[2]);
  return AREAS.find((a) => a.prefix === m[1] && n >= a.from && n <= a.to) ?? (isDemo(plot) ? DEMO : null);
}

export function areaName(plot: string, lang: "en" | "ar") {
  return (areaOf(plot) ?? FALLBACK_AREA)[lang];
}

// The one spelling of a plot code: "tm14", "TM014" and "TM-014" are all TM-014. Null when no printed range holds it.
export function canonPlot(raw: unknown): string | null {
  const s = String(raw ?? "").trim().toUpperCase();
  if (s.length > 16) return null;
  const m = /^([A-Z]{1,6})-?(\d{1,5})$/.exec(s);
  if (!m) return null;
  const n = Number(m[2]);
  const a = [...AREAS, DEMO].find((x) => x.prefix === m[1] && n >= x.from && n <= x.to);
  return a ? `${a.prefix}-${String(n).padStart(3, "0")}` : null;
}

// The register as people read it: "TM-000–TM-399" (touching ranges of one prefix are joined).
export function registerRanges() {
  const out: { prefix: string; from: number; to: number }[] = [];
  for (const a of [...AREAS].sort((x, y) => x.prefix.localeCompare(y.prefix) || x.from - y.from)) {
    const last = out[out.length - 1];
    if (last && last.prefix === a.prefix && a.from <= last.to + 1) last.to = Math.max(last.to, a.to);
    else out.push({ prefix: a.prefix, from: a.from, to: a.to });
  }
  const c = (p: string, n: number) => `${p}-${String(n).padStart(3, "0")}`;
  return out.map((r) => `${c(r.prefix, r.from)}–${c(r.prefix, r.to)}`).join(", ");
}
