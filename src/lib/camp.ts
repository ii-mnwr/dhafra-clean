import { createHmac } from "node:crypto";
import { kv, kvDirty, listChecks, newId, newToken, storeKind, type Checkout } from "./store";
import { isDemo } from "./areas";
import { dayOf, HOUR, seasonOf } from "./season";

// A camp: what a family calls itself, kept across nights and seasons without an account.
// - No number: the camp lives on one phone (its id and token in localStorage), exactly like the passes.
// - With a UAE mobile number: the server keeps only HMAC-SHA256(number, CAMP_SALT) as a lookup key. The number
//   itself is never stored, logged or returned. The same number on any phone, any season, opens the same camp.
// Nothing here is public except, by choice, the camp name on tonight's wall and on a card the camp shares itself.

export type CampStamp = {
  co: string; // check-out id
  plot: string;
  t: number;
  inAt?: number;
  people?: number;
  serial?: number;
  counted: boolean; // counted clean when stamped (not early, linked to its own check-in)
  test: boolean; // a test plot: never counted in any public number
  reward?: string;
};
export type Camp = {
  id: string;
  token: string;
  key?: string; // HMAC of the normalised number; absent when the camp gave none
  name: string;
  show: boolean; // the family ticked "show our camp name on tonight's wall"
  invite: string; // random public code carried by the camp's share link (?from=)
  from?: string; // the invite code this camp arrived with
  people?: number;
  created: number;
  stamps: CampStamp[];
  brought: number; // invited camps whose stamp counted on a real plot
  broughtTest: number; // the same on test plots (shown only on a test-plot card)
  creditCo?: string; // the stamp that credited the inviter (undo or a crew's "not clean" takes the credit back)
  creditTest?: boolean;
  // A second, LIMITED token: what a phone gets when it opens the camp by number. It can add this phone's passes
  // and stamps to the camp (so seasons carry over) and see counts only. Rename, the wall opt-in, the number, the
  // invite code and removal need the full token (the first phone, or the link the camp sent to its WhatsApp).
  limToken?: string;
  // A crew took the name off tonight's wall (rude or someone else's name). The family cannot put it back.
  wallBlocked?: boolean;
};

const g = globalThis as unknown as { __mcCamp?: { camps: Map<string, Camp>; keys: Map<string, string>; invites: Map<string, string>; serials: Map<string, number> } };
const mem = (g.__mcCamp ??= { camps: new Map(), keys: new Map(), invites: new Map(), serials: new Map() });

export const phoneOn = () => !!process.env.CAMP_SALT;
export const rewardsLive = () => process.env.REWARDS_LIVE === "1";
// A reward is shown for a test-plot stamp, or for any plot once the festival has confirmed a prize (REWARDS_LIVE=1).
export const rewardShown = (plot: string) => rewardsLive() || isDemo(plot);

// A local build may move its clock (x-dev-now) to try "next season"; only with the in-memory store and DEV_CLOCK=1.
export function nowOf(req: Request) {
  const v = Number(req.headers.get("x-dev-now"));
  return storeKind === "memory" && process.env.DEV_CLOCK === "1" && Number.isFinite(v) && v > 0 ? v : Date.now();
}

// UAE mobile numbers only: 05X XXX XXXX, +971 5X…, 00971 5X…, with spaces, dashes or Arabic digits.
export function normPhone(raw: unknown): string | null {
  const s = String(raw ?? "").slice(0, 40).replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/[^\d+]/g, "");
  const d = s.replace(/^\+/, "").replace(/^00/, "");
  const n = d.startsWith("971") ? d.slice(3) : d.startsWith("0") ? d.slice(1) : d;
  return /^5\d{8}$/.test(n) ? `971${n}` : null;
}
export function phoneKey(raw: unknown): string | null {
  const salt = process.env.CAMP_SALT;
  const n = normPhone(raw);
  if (!salt || !n) return null;
  return createHmac("sha256", salt).update(n).digest("hex");
}

// Free text, cleaned: no control or direction-override characters (they could flip a card's text), one space
// between words, at most 32 characters.
export const NAME_MAX = 32;
export function cleanName(raw: unknown): string {
  const s = String(raw ?? "")
    .slice(0, 200)
    .replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff<>]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return Array.from(s).slice(0, NAME_MAX).join("").trim();
}

// A small blocklist for names that may appear on the public wall (Arabic and English basics). Short words match
// whole words only, so ordinary names that contain them are not refused; long ones match anywhere.
const BAD_ANY = ["fuck", "shit", "cunt", "nigg", "faggot", "whore", "slut", "bitch", "asshole", "porn", "rapist", "penis", "vagina", "شرموط", "قحب", "منيوك", "منايك", "متناك", "زبي", "طيز", "كسمك", "كس امك", "كسختك", "عرص", "خنيث", "لوطي"];
const BAD_WORD = ["dick", "cock", "pussy", "fag", "sex", "rape", "nazi", "hitler", "isis", "كس", "زب", "نيك", "انيك", "خول", "داعش", "عاهرة", "عاهره"];
export function badName(name: string) {
  const plain = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064b-\u065f\u0670\u0640]/g, "") // Arabic vowel marks and tatweel
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[@4]/g, "a").replace(/[1!|]/g, "i").replace(/0/g, "o").replace(/3/g, "e").replace(/\$/g, "s")
    .replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  const squashed = plain.replace(/[^\p{L}]/gu, "");
  if (BAD_ANY.some((w) => squashed.includes(w.replace(/[ ]/g, "").replace(/ة/g, "ه")))) return true;
  const words = plain.split(/[^\p{L}]+/u).filter(Boolean);
  return words.some((w) => BAD_WORD.some((b) => w === b.replace(/ة/g, "ه") || w === `ال${b}`));
}

function randCode(n: number) {
  // No 0/O/1/I/L: a code read aloud or typed from a screenshot stays the same code.
  const abc = "23456789abcdefghjkmnpqrstuvwxyz";
  const a = new Uint8Array(n);
  globalThis.crypto.getRandomValues(a);
  return Array.from(a, (b) => abc[b % abc.length]).join("");
}

export async function getCamp(id: string): Promise<Camp | null> {
  if (!/^[a-z0-9]{8,24}$/.test(id)) return null;
  if (!kv) return mem.camps.get(id) ?? null;
  return (await kv.hget<Camp>("mc:camps", id)) ?? null;
}
export async function saveCamp(c: Camp) {
  if (!kv) return void mem.camps.set(c.id, c);
  kvDirty();
  await kv.hset("mc:camps", { [c.id]: c });
}
export async function listCamps(): Promise<Camp[]> {
  if (!kv) return [...mem.camps.values()];
  const all = await kv.hgetall<Record<string, Camp>>("mc:camps");
  return all ? Object.values(all) : [];
}
async function idByKey(key: string) {
  if (!kv) return mem.keys.get(key) ?? null;
  return (await kv.hget<string>("mc:campkeys", key)) ?? null;
}
async function setKey(key: string, id: string | null) {
  if (!kv) return void (id ? mem.keys.set(key, id) : mem.keys.delete(key));
  if (id) await kv.hset("mc:campkeys", { [key]: id });
  else await kv.hdel("mc:campkeys", key);
}
export async function campByInvite(code: string): Promise<Camp | null> {
  if (!/^[a-z0-9]{6,12}$/.test(code)) return null;
  const id = !kv ? mem.invites.get(code) ?? null : ((await kv.hget<string>("mc:invites", code)) ?? null);
  return id ? getCamp(id) : null;
}
async function setInvite(code: string, id: string | null) {
  if (!kv) return void (id ? mem.invites.set(code, id) : mem.invites.delete(code));
  if (id) await kv.hset("mc:invites", { [code]: id });
  else await kv.hdel("mc:invites", code);
}

// The camp this request speaks for (its id and a token, sent as headers or in a body), and whether the token is
// the full one. A limited token may add stamps; it may not read or change who the camp is.
export async function authCampFull(id: unknown, token: unknown): Promise<{ camp: Camp; full: boolean } | null> {
  if (typeof id !== "string" || typeof token !== "string" || !token) return null;
  const c = await getCamp(id);
  if (!c) return null;
  if (c.token === token) return { camp: c, full: true };
  if (c.limToken && c.limToken === token) return { camp: c, full: false };
  return null;
}
export async function authCamp(id: unknown, token: unknown): Promise<Camp | null> {
  return (await authCampFull(id, token))?.camp ?? null;
}
export const campFromReq = (req: Request) => authCampFull(req.headers.get("x-camp-id"), req.headers.get("x-camp-token"));

// New camp, or (same number) the camp that number already has. Returns which.
export async function openCamp(b: { name?: unknown; people?: unknown; show?: unknown; phone?: unknown; from?: unknown }, now: number) {
  const key = phoneOn() && b.phone ? phoneKey(b.phone) : null;
  if (phoneOn() && b.phone && !key) return { error: "phone" as const };
  if (key) {
    const id = await idByKey(key);
    const old = id ? await getCamp(id) : null;
    if (old) {
      // Knowing a number is not owning the camp: this phone gets the limited token only.
      const camp = old.limToken ? old : { ...old, limToken: newToken() };
      if (camp !== old) await saveCamp(camp);
      return { camp, returning: true };
    }
  }
  const name = cleanName(b.name);
  if (name && badName(name)) return { error: "name" as const };
  const people = Math.round(Number(b.people));
  const from = typeof b.from === "string" ? await campByInvite(b.from) : null;
  const camp: Camp = {
    id: newId(),
    token: newToken(),
    ...(key ? { key } : {}),
    name,
    show: b.show === true,
    invite: randCode(8),
    ...(from ? { from: from.invite } : {}),
    ...(Number.isFinite(people) && people >= 1 && people <= 200 ? { people } : {}),
    created: now,
    stamps: [],
    brought: 0,
    broughtTest: 0,
  };
  await saveCamp(camp);
  await setInvite(camp.invite, camp.id);
  if (key) await setKey(key, camp.id);
  return { camp, returning: false };
}

// Rename, show or hide the name, change the head count, add or remove the number.
export async function editCamp(c: Camp, b: { name?: unknown; show?: unknown; people?: unknown; phone?: unknown; forgetPhone?: unknown }) {
  const next: Camp = { ...c };
  if (b.name !== undefined) {
    next.name = cleanName(b.name);
    if (next.name && badName(next.name)) return { error: "name" as const };
  }
  if (typeof b.show === "boolean") next.show = b.show;
  if (b.people !== undefined) {
    const p = Math.round(Number(b.people));
    if (Number.isFinite(p) && p >= 1 && p <= 200) next.people = p;
  }
  if (b.show === true && c.wallBlocked) next.show = false;
  if (b.forgetPhone === true && next.key) {
    await setKey(next.key, null);
    delete next.key;
  } else if (b.phone !== undefined && phoneOn()) {
    const key = phoneKey(b.phone);
    if (!key) return { error: "phone" as const };
    const other = await idByKey(key);
    if (other && other !== c.id) return { error: "taken" as const };
    if (next.key && next.key !== key) await setKey(next.key, null);
    next.key = key;
    await setKey(key, c.id);
  }
  await saveCamp(next);
  return { camp: next };
}

// Gone from the server: the camp, its number key and its invite code. Stamps stay on the ledger without a camp.
// An inviter keeps the count this camp gave them (a count, not a name).
export async function deleteCamp(c: Camp) {
  if (c.key) await setKey(c.key, null);
  await setInvite(c.invite, null);
  if (!kv) return void mem.camps.delete(c.id);
  kvDirty();
  await kv.hdel("mc:camps", c.id);
}

// "Clean camp No. N" for this season (test plots count in their own series).
export async function nextSerial(season: number, test: boolean) {
  const k = `mc:serial:${season}${test ? ":test" : ""}`;
  if (!kv) {
    const n = (mem.serials.get(k) ?? 0) + 1;
    mem.serials.set(k, n);
    return n;
  }
  return await kv.incr(k);
}
export const newReward = () => `MC-${randCode(6).toUpperCase()}`;

// A stamp joins its camp's history; the first counted stamp of an invited camp counts for the camp that invited it.
export async function recordStamp(camp: Camp, co: Checkout, inAt: number | undefined, people: number | undefined) {
  const test = isDemo(co.plot);
  const counted = !!co.serial;
  const st: CampStamp = { co: co.id, plot: co.plot, t: co.t, ...(inAt ? { inAt } : {}), ...(people ? { people } : {}), ...(co.serial ? { serial: co.serial } : {}), counted, test, ...(co.reward ? { reward: co.reward } : {}) };
  const next: Camp = { ...camp, stamps: [st, ...camp.stamps.filter((s) => s.co !== co.id)].slice(0, 80) };
  if (counted) await giveCredit(next, co.id, test);
  await saveCamp(next);
}

async function giveCredit(c: Camp, co: string, test: boolean) {
  if (!c.from || c.creditCo) return;
  const inviter = await campByInvite(c.from);
  if (!inviter || inviter.id === c.id) return;
  await saveCamp(test ? { ...inviter, broughtTest: inviter.broughtTest + 1 } : { ...inviter, brought: inviter.brought + 1 });
  c.creditCo = co;
  c.creditTest = test;
}
async function takeCredit(c: Camp) {
  if (!c.creditCo || !c.from) return;
  const inviter = await campByInvite(c.from);
  if (inviter) await saveCamp(c.creditTest ? { ...inviter, broughtTest: Math.max(0, inviter.broughtTest - 1) } : { ...inviter, brought: Math.max(0, inviter.brought - 1) });
  delete c.creditCo;
  delete c.creditTest;
}

// A crew's check on a stamp: "not clean" takes back the invite credit that stamp gave; a check taken back, or
// changed to clean, gives it again if the camp has no other credit.
export async function crewCheckChanged(co: Checkout, flagged: boolean) {
  if (!co.campId) return;
  const camp = await getCamp(co.campId);
  if (!camp) return;
  const next: Camp = { ...camp };
  if (flagged && camp.creditCo === co.id) await takeCredit(next);
  else if (!flagged && co.serial && !camp.creditCo && camp.stamps.some((s) => s.co === co.id && s.counted)) await giveCredit(next, co.id, isDemo(co.plot));
  else return;
  await saveCamp(next);
}

// An undone stamp leaves the camp's history, and takes back the credit it gave.
export async function unrecordStamp(co: Checkout) {
  if (!co.campId) return;
  const camp = await getCamp(co.campId);
  if (!camp) return;
  const next: Camp = { ...camp, stamps: camp.stamps.filter((s) => s.co !== co.id) };
  if (camp.creditCo === co.id) await takeCredit(next);
  await saveCamp(next);
}

export const nightsOf = (s: { t: number; inAt?: number }) => (s.inAt ? Math.max(1, dayOf(s.t) - dayOf(s.inAt)) : 1);
// The night a time belongs to: from noon UAE to noon the next day ("tonight" on the wall).
export const nightOf = (t: number) => Math.floor((t + 4 * HOUR - 12 * HOUR) / (24 * HOUR));

// The camp's counted stamps, minus any a crew later found not clean.
export async function countedStamps(c: Camp) {
  const flagged = new Set((await listChecks()).filter((k) => !k.clean).map((k) => k.checkoutId));
  return c.stamps.filter((s) => s.counted && !flagged.has(s.co));
}

// Seasons for the sadu rows: one row per season with a counted stamp, its clean nights the motifs in the row.
export function seasonsOf(stamps: CampStamp[]) {
  const m = new Map<number, number>();
  for (const s of stamps) m.set(seasonOf(s.t), (m.get(seasonOf(s.t)) ?? 0) + nightsOf(s));
  return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([season, nights]) => ({ season, nights }));
}

// What a phone with the limited token sees: counts only. No name, no plots or times, no invite code, no reward codes.
export async function limitedView(c: Camp) {
  const counted = await countedStamps(c);
  return {
    id: c.id,
    limited: true,
    name: "",
    show: false,
    invite: "",
    hasPhone: !!c.key,
    brought: c.brought,
    broughtTest: c.broughtTest,
    seasons: seasonsOf(counted.filter((s) => !s.test)),
    seasonsTest: seasonsOf(counted),
    stamps: [],
  };
}

// What the camp's own phone sees.
export async function ownView(c: Camp) {
  const counted = await countedStamps(c);
  const ok = new Set(counted.map((s) => s.co));
  return {
    limited: false,
    wallBlocked: !!c.wallBlocked,
    id: c.id,
    name: c.name,
    show: c.show,
    invite: c.invite,
    hasPhone: !!c.key,
    people: c.people,
    brought: c.brought,
    broughtTest: c.broughtTest,
    seasons: seasonsOf(counted.filter((s) => !s.test)),
    seasonsTest: seasonsOf(counted),
    stamps: c.stamps.slice(0, 30).map((s) => ({ co: s.co, plot: s.plot, t: s.t, inAt: s.inAt, people: s.people, nights: nightsOf(s), serial: s.serial, test: s.test, counted: ok.has(s.co), reward: rewardShown(s.plot) && ok.has(s.co) ? s.reward : undefined })),
  };
}

// What a friend sees from a share link (?from=code): the camp's name and its latest counted stamp. No ids.
export async function cardView(c: Camp) {
  const counted = await countedStamps(c);
  const last = counted.sort((a, b) => b.t - a.t)[0];
  if (!last) return { name: c.name, latest: null, seasons: [], brought: c.brought };
  return {
    name: c.name,
    latest: { plot: last.plot, t: last.t, inAt: last.inAt, nights: nightsOf(last), people: last.people, serial: last.serial, test: last.test },
    seasons: seasonsOf(last.test ? counted : counted.filter((s) => !s.test)),
    brought: c.brought + (last.test ? c.broughtTest : 0),
  };
}
