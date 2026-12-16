import type { PinKind } from "@/lib/constants";

// Crew pictograms on one 24 px grid, 2 px square-ended stroke (after Otl Aicher's Munich 1972 set).
// They must read without words, from the cab of a truck.
const P: Record<string, React.ReactNode> = {
  bags: (<><path d="M6 10h12l1 10H5z" /><path d="M9 10c0-2.5 1.2-4 3-4s3 1.5 3 4" /><path d="M10 4l2 2 2-2" /></>),
  fire: (<><path d="M3 20h18" /><path d="M6 20l12-5" /><path d="M18 20L6 15" /><path d="M12 13c-2.4-1.6-2-4.4 0-7.5 .6 2 2.6 3 2.2 5.6" /></>),
  glass: (<><path d="M10 2.5h4v4l2 3v12H8v-12l2-3z" /><path d="M8 13h8" /></>),
  broken: (<><path d="M7 3v18" /><path d="M7 12h10" /><path d="M17 12v3.5" /><path d="M17 18v3" /><path d="M15 16.5l4 1" /></>),
  tent: (<><path d="M2.5 20L12 4l9.5 16z" /><path d="M12 4v16" /><path d="M21.5 20l1.5 2" /></>),
  buried: (<><path d="M3 20c2.5-4 15.5-4 18 0z" /><path d="M12 16V6" /><path d="M9 6h6" /><path d="M15 9l3-3" /></>),
  sign: (<><path d="M5 3h14v12H5z" /><path d="M12 15v6" /><path d="M8 6h3v3H8zM13 10h3v2h-3z" /></>),
};
// Older pin kinds borrow the nearest pictogram.
const ALIAS: Record<string, string> = { plastic: "bags", bulky: "broken", other: "broken" };

export type PictoKind = PinKind | "sign";

export function Picto({ kind, size = 24, stroke = 2 }: { kind: PictoKind; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true" style={{ display: "block", flex: "none" }}>
      {P[kind] ?? P[ALIAS[kind]] ?? P.broken}
    </svg>
  );
}
