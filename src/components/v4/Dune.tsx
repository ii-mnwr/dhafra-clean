import { DUNE } from "@/lib/dune";

// The success screen's ground: a calm drawn dune from real contour lines, no imagery under the stamp.
export function Dune({ className = "" }: { className?: string }) {
  return (
    <svg className={`dune ${className}`} viewBox={`0 0 ${DUNE.w} ${DUNE.h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path className="dl" d={DUNE.lines} />
      <path className="di" d={DUNE.index} />
    </svg>
  );
}
