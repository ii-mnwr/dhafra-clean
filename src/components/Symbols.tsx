// The survey map symbols (design/IDENTITY.md, public/brand/symbols/): one 24 px grid, square ends.
// `mono` draws them in one ink on the sheet's stock (the printed sign), where the ghaf and ember versions
// become goat and the crest fill becomes the stock itself.
export type SymKind = "crest" | "plot" | "found" | "inuse" | "litter" | "route" | "spot";
export const SYM_KINDS: SymKind[] = ["crest", "plot", "found", "inuse", "litter", "route", "spot"];

export function Sym({ kind, size = 24, mono = false }: { kind: SymKind; size?: number; mono?: boolean }) {
  const ink = "var(--goat)";
  const stock = mono ? "var(--stock, var(--crest))" : "var(--sabkha)";
  const ghaf = mono ? ink : "var(--ghaf)";
  const ember = mono ? ink : "#A8432A";
  const crest = mono ? stock : "var(--crest)";
  const body = {
    crest: (<><path d="M2 20 L22 20 L16 5 Z" fill="none" stroke={ink} strokeWidth="2" /><circle cx="14.5" cy="14.5" r="1.8" fill={ink} /></>),
    plot: (<><rect x="4" y="4" width="16" height="16" fill="none" stroke={ink} strokeWidth="2" /><circle cx="12" cy="12" r="1.8" fill={ink} /></>),
    found: (<><rect x="3" y="3" width="18" height="18" fill={ghaf} /><path d="M12 7 L16 15 L8 15 Z" fill={stock} /><rect x="11" y="15" width="2" height="3" fill={stock} /></>),
    inuse: (<rect x="4" y="4" width="16" height="16" fill={crest} stroke={ink} strokeWidth="2" />),
    litter: (<path d="M12 3 L21 12 L12 21 L3 12 Z" fill={ember} />),
    route: (<><path d="M3 19 L10 12 L15 15 L21 5" fill="none" stroke={ink} strokeWidth="2" strokeDasharray="3 3" /><rect x="8.5" y="10.5" width="3" height="3" fill={ink} /><rect x="13.5" y="13.5" width="3" height="3" fill={ink} /></>),
    spot: (<><circle cx="7" cy="14" r="2" fill={ink} /><text x="11" y="17" fontFamily="var(--m)" fontSize="8" fontWeight="600" fill={ink}>224</text></>),
  }[kind];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block", flex: "none" }}>
      {body}
    </svg>
  );
}
