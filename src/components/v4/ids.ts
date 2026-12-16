import { useId } from "react";
// SVG ids must be safe inside url(#…): strip the punctuation React puts in useId values.
export function useSvgId(prefix: string) {
  return prefix + useId().replace(/[^a-zA-Z0-9]/g, "");
}
