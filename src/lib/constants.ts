// Values shared by server routes and client pages. Client code imports from here, never from lib/store
// (which pulls the Redis client into the browser bundle).
export type PinKind = "bags" | "fire" | "glass" | "broken" | "tent" | "buried" | "plastic" | "bulky" | "other";
// The six crew pictograms. "plastic", "bulky" and "other" are older kinds kept so earlier pins still show.
export const PIN_KINDS: PinKind[] = ["bags", "fire", "glass", "broken", "tent", "buried"];
// How long a camper can take back a check-in, a stamp or a pin.
export const UNDO_MS = 30 * 60 * 1000;
// The morning route: a check-in with no stamp for this many hours goes on it. One rule for the crew page,
// the ledger and the public page.
export const ROUTE_HOURS = 12;
// A clean stamp sooner than this after the same phone's check-in is kept but not counted as clean.
export const MIN_STAY_MS = 10 * 60 * 1000;
