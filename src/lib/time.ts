import { canonPlot } from "./areas";

// A plot code from a URL or a text box: decoded, then checked against the plot register.
export function safePlot(raw: unknown): string | null {
  let s = String(raw ?? "");
  try { s = decodeURIComponent(s); } catch { return null; }
  return canonPlot(s);
}
