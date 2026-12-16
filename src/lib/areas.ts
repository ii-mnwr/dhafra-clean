// Areas are derived from the plot code, nothing else. The names below are working names until the
// festival's own plot map is known: edit this list, and every screen and the ledger follow.
// A plot whose code matches no range is shown as "Tal Moreeb".
export type Area = { prefix: string; from: number; to: number; en: string; ar: string };

export const AREAS: Area[] = [
  { prefix: "TM", from: 0, to: 99, en: "Moreeb North", ar: "شمال مريب" },
  { prefix: "TM", from: 100, to: 199, en: "Hill Camp", ar: "مخيم التل" },
  { prefix: "TM", from: 200, to: 399, en: "Festival Road", ar: "طريق المهرجان" },
];

export const FALLBACK_AREA = { en: "Tal Moreeb", ar: "تل مريب" };

export function areaOf(plot: string): Area | null {
  const m = /^([A-Z]+)-?(\d+)$/.exec(plot);
  if (!m) return null;
  const n = Number(m[2]);
  return AREAS.find((a) => a.prefix === m[1] && n >= a.from && n <= a.to) ?? null;
}

export function areaName(plot: string, lang: "en" | "ar") {
  return (areaOf(plot) ?? FALLBACK_AREA)[lang];
}
