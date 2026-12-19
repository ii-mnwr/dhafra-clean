// Dates and numbers, always in UAE time. Arabic uses Arabic-Indic digits, as on the printed pass.
export type Lang = "en" | "ar";
const TZ = "Asia/Dubai";
const loc = (l: Lang) => (l === "ar" ? "ar-AE-u-nu-arab" : "en-GB");

export function fmtDay(t: number, l: Lang) {
  return new Intl.DateTimeFormat(loc(l), { timeZone: TZ, weekday: l === "ar" ? "long" : "short", day: "numeric", month: "short" }).format(t).replace(",", "");
}
export function fmtWeekday(t: number, l: Lang) {
  return new Intl.DateTimeFormat(loc(l), { timeZone: TZ, weekday: "long" }).format(t);
}
export function fmtDate(t: number, l: Lang) {
  return new Intl.DateTimeFormat(loc(l), { timeZone: TZ, day: "numeric", month: "long" }).format(t);
}
export function fmtTime(t: number, l: Lang) {
  // English is 24-hour and zero-padded (00:47); Arabic keeps the 12-hour clock with ص/م.
  return new Intl.DateTimeFormat(loc(l), { timeZone: TZ, hour: l === "ar" ? "numeric" : "2-digit", minute: "2-digit", hour12: l === "ar" }).format(t);
}
export function fmtNum(n: number, l: Lang) {
  return new Intl.NumberFormat(loc(l)).format(n);
}
// Percent with the sign each script uses: 42% and ٤٢٪.
export function fmtPct(n: number, l: Lang) {
  return `${fmtNum(n, l)}${l === "ar" ? "٪" : "%"}`;
}
export function fmtAgo(t: number, l: Lang, now = Date.now()) {
  const rtf = new Intl.RelativeTimeFormat(loc(l), { numeric: "auto" });
  const s = (t - now) / 1000;
  if (s > -60) return rtf.format(0, "second");
  if (s > -3600) return rtf.format(Math.round(s / 60), "minute");
  if (s > -86400) return rtf.format(Math.round(s / 3600), "hour");
  return rtf.format(Math.round(s / 86400), "day");
}
// A middle dot next to Arabic-Indic digits reads as zero (٠), so Arabic lists use the Arabic comma.
export const sep = (l: Lang) => (l === "ar" ? "، " : " · ");

// Arabic counts people with the dual and the 3–10 plural; English says "party of n".
export function fmtParty(n: number, l: Lang) {
  if (l === "en") return n === 1 ? "one person" : `party of ${n}`;
  const d = fmtNum(n, "ar");
  if (n === 1) return "شخص واحد";
  if (n === 2) return "شخصان";
  if (n <= 10) return `${d} أشخاص`;
  return `${d} شخصاً`;
}

// Bags a crew carried away. Arabic counts with the dual and the 3–10 plural, like people.
export function fmtBags(n: number, l: Lang) {
  if (l === "en") return n === 0 ? "no bags" : n === 1 ? "1 bag" : `${n} bags`;
  if (n === 0) return "دون أكياس";
  if (n === 1) return "كيس واحد";
  if (n === 2) return "كيسان";
  const d = fmtNum(n, "ar");
  return n <= 10 ? `${d} أكياس` : `${d} كيساً`;
}

// A day said in words, never digits (public screens carry at most one number): today, yesterday,
// the weekday within the last week, else the month.
export function fmtDayWord(t: number, l: Lang, now = Date.now()) {
  const day = (x: number) => Math.floor((x + 4 * 3600 * 1000) / 86400000); // UAE calendar day
  const d = day(now) - day(t);
  if (d <= 1) return new Intl.RelativeTimeFormat(loc(l), { numeric: "auto" }).format(-Math.max(0, d), "day");
  if (d < 7) return fmtWeekday(t, l);
  return new Intl.DateTimeFormat(loc(l), { timeZone: TZ, month: "long" }).format(t);
}

// "19 Dec" / "١٩ ديسمبر": a short date for tight places (the share card's fact row).
export function fmtDateShort(t: number, l: Lang) {
  return new Intl.DateTimeFormat(loc(l), { timeZone: TZ, day: "numeric", month: "short" }).format(t);
}

// Draw entries for the pilot reward. Arabic: one, the dual, 3–10, then 11 and up.
export function fmtEntries(n: number, l: Lang) {
  if (l === "en") return n === 1 ? "1 entry" : `${n} entries`;
  if (n === 1) return "فرصة واحدة";
  if (n === 2) return "فرصتان";
  return n <= 10 ? `${fmtNum(n, "ar")} فرص` : `${fmtNum(n, "ar")} فرصة`;
}
