export function safePlot(raw: unknown): string | null {
  let s = String(raw ?? "");
  try { s = decodeURIComponent(s); } catch { return null; }
  s = s.trim().toUpperCase();
  return /^[A-Z0-9]{1,6}-?[A-Z0-9]{1,8}$/.test(s) && s.length <= 16 ? s : null;
}
