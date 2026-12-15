export function ago(t: number, d: { m: string; h: string; d: string; now: string }) {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return d.now;
  if (s < 3600) return `${Math.floor(s / 60)} ${d.m}`;
  if (s < 86400) return `${Math.floor(s / 3600)} ${d.h}`;
  return `${Math.floor(s / 86400)} ${d.d}`;
}

export function safePlot(raw: unknown): string | null {
  let s = String(raw ?? "");
  try { s = decodeURIComponent(s); } catch { return null; }
  s = s.trim().toUpperCase();
  return /^[A-Z0-9]{1,6}-?[A-Z0-9]{1,8}$/.test(s) && s.length <= 16 ? s : null;
}
