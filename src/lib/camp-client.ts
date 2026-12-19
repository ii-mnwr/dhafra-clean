"use client";
import { useSyncExternalStore } from "react";
import { deviceId } from "./api";
import { getPass, newPass, readPasses, savePass } from "./passes";
import { safePlot } from "./time";

// The camp on this phone: its id and token (to speak for it), and what the camp chose to be called.
// With a number, the server can give the same camp to another phone; without one, this is the only copy.
export type CampStamp = { co: string; plot: string; t: number; inAt?: number; people?: number; nights: number; serial?: number; test: boolean; counted: boolean; reward?: string };
export type MyCamp = {
  id: string;
  token: string;
  name: string;
  show: boolean;
  invite: string;
  hasPhone: boolean;
  people?: number;
  brought: number;
  broughtTest: number;
  seasons: { season: number; nights: number }[];
  seasonsTest: { season: number; nights: number }[];
  stamps: CampStamp[];
  limited?: boolean; // opened by number on this phone: adds stamps, sees counts only
  wallBlocked?: boolean;
};
type Server = Omit<MyCamp, "token">;

const KEY = "mc-camp";
const FROM = "mc-from";
export const CAMP_EVENT = "mc-camp";

let snap: { raw: string | null; v: MyCamp | null } = { raw: null, v: null };
export function readCamp(): MyCamp | null {
  if (typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem(KEY);
  if (raw === snap.raw) return snap.v;
  let v: MyCamp | null = null;
  try {
    const o = raw ? JSON.parse(raw) : null;
    v = o && typeof o.id === "string" && typeof o.token === "string" ? o : null;
  } catch {}
  snap = { raw, v };
  return v;
}
function writeCamp(c: MyCamp | null) {
  if (c) localStorage.setItem(KEY, JSON.stringify(c));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(CAMP_EVENT));
}
const sub = (cb: () => void) => {
  window.addEventListener(CAMP_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(CAMP_EVENT, cb); window.removeEventListener("storage", cb); };
};
export function useCamp() {
  return useSyncExternalStore(sub, readCamp, () => null);
}

const headers = (c?: { id: string; token: string } | null) => ({
  "content-type": "application/json",
  "x-device": deviceId(),
  ...(c ? { "x-camp-id": c.id, "x-camp-token": c.token } : {}),
});

export const campAuth = () => {
  const c = readCamp();
  return c ? { campId: c.id, campToken: c.token } : {};
};

// The invite code this phone arrived with (from a friend's card link), kept until a camp is made.
export function readFrom() {
  try { return localStorage.getItem(FROM) ?? undefined; } catch { return undefined; }
}

export type CampError = "phone" | "taken" | "name" | "limited" | "offline" | "refused";
const why = (e: unknown, status: number): CampError => (e === "phone" || e === "taken" || e === "name" || e === "limited" ? e : status >= 500 ? "offline" : "refused");
export async function openCamp(b: { name?: string; people?: number; show?: boolean; phone?: string }): Promise<{ ok: true; camp: MyCamp; returning: boolean } | { ok: false; why: CampError }> {
  const r = await fetch("/api/camps", { method: "POST", headers: headers(), body: JSON.stringify({ ...b, from: readFrom() }) }).catch(() => null);
  if (!r) return { ok: false, why: "offline" };
  const d = await r.json().catch(() => null);
  if (!r.ok || !d?.camp) return { ok: false, why: why(d?.error, r.status) };
  const camp: MyCamp = { ...(d.camp as Server), token: d.token };
  writeCamp(camp);
  try { localStorage.removeItem(FROM); } catch {}
  return { ok: true, camp, returning: !!d.returning };
}

export async function editCamp(b: { name?: string; show?: boolean; people?: number; phone?: string; forgetPhone?: boolean }): Promise<{ ok: true; camp: MyCamp } | { ok: false; why: CampError }> {
  const c = readCamp();
  if (!c) return { ok: false, why: "refused" };
  if (c.limited) return { ok: false, why: "limited" };
  const r = await fetch("/api/camps", { method: "PATCH", headers: headers(c), body: JSON.stringify(b) }).catch(() => null);
  if (!r) return { ok: false, why: "offline" };
  const d = await r.json().catch(() => null);
  if (!r.ok || !d?.camp) return { ok: false, why: why(d?.error, r.status) };
  const camp: MyCamp = { ...(d.camp as Server), token: c.token };
  writeCamp(camp);
  return { ok: true, camp };
}

// Fresh from the server (seasons, stamps, invites brought). A camp the server no longer has leaves this phone.
export async function refreshCamp() {
  const c = readCamp();
  if (!c) return null;
  const r = await fetch("/api/camps", { headers: headers(c), cache: "no-store" }).catch(() => null);
  if (!r) return c;
  if (r.status === 404) { writeCamp(null); return null; }
  const d = await r.json().catch(() => null);
  if (!d?.camp) return c;
  const camp: MyCamp = { ...(d.camp as Server), token: c.token };
  writeCamp(camp);
  return camp;
}

// Forget the camp on this phone only (a phone with the limited token cannot remove the camp itself).
export function forgetCampHere() {
  writeCamp(null);
}

export async function deleteCamp() {
  const c = readCamp();
  if (!c) return true;
  const r = await fetch("/api/camps", { method: "DELETE", headers: headers(c) }).catch(() => null);
  if (!r || (!r.ok && r.status !== 404)) return false;
  writeCamp(null);
  return true;
}

// The name said back to the family: theirs, or "Camp TM-014".
export const campName = (c: { name?: string } | null | undefined, plot: string, dflt: string) => (c?.name ? c.name : dflt.replace("{plot}", plot));

// ---- links ----
const origin = () => (typeof location === "undefined" ? "https://moreeb-clean.vercel.app" : location.origin);

// The pass sent to the family's own WhatsApp: opening it on any phone restores the camp and this open pass, so
// they can stamp from another phone. It sits after "#", so it never reaches a server log.
export function passLink(plot: string, passId: string) {
  const c = readCamp();
  const p = getPass(passId);
  const parts: string[] = [];
  if (c) parts.push(`c=${c.id}.${c.token}`);
  if (p?.checkinId && p.checkinToken && p.inAt) parts.push(`k=${p.checkinId}.${p.checkinToken}.${p.inAt}${p.people ? `.${p.people}` : ""}`);
  return `${origin()}/p/${plot}${parts.length ? `#${parts.join("&")}` : ""}`;
}
// wa.me with no number: WhatsApp asks who to send it to (the family picks themselves).
export const waLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
// The card link a family shares: their invite code rides along.
export const inviteLink = (invite: string) => `${origin()}/pass/share?from=${invite}`;

// Read once per page load: ?from= (an invite) and #c=…&k=… (a pass sent to WhatsApp).
export function startCamp() {
  try {
    const u = new URL(location.href);
    const from = (u.searchParams.get("from") ?? "").toLowerCase();
    if (/^[a-z0-9]{6,12}$/.test(from) && !readCamp()) localStorage.setItem(FROM, from);
    if (!u.hash.includes("c=") && !u.hash.includes("k=")) return;
    const h = new URLSearchParams(u.hash.slice(1));
    history.replaceState(null, "", u.pathname + u.search);
    const [cid, ctok] = (h.get("c") ?? "").split(".");
    if (cid && ctok && /^[a-z0-9]{8,24}$/.test(cid) && /^[a-f0-9]{16,64}$/.test(ctok)) {
      const old = readCamp();
      if (!old || old.id !== cid) {
        writeCamp({ id: cid, token: ctok, name: "", show: false, invite: "", hasPhone: false, brought: 0, broughtTest: 0, seasons: [], seasonsTest: [], stamps: [] });
        void refreshCamp();
      }
    }
    const [kid, ktok, kat, kppl] = (h.get("k") ?? "").split(".");
    const plot = safePlot(u.pathname.split("/")[2]);
    const at = Number(kat);
    if (plot && kid && ktok && /^[a-z0-9]{4,24}$/.test(kid) && /^[a-f0-9]{16,64}$/.test(ktok) && Number.isFinite(at) && at > 0 && !readPasses().some((p) => p.checkinId === kid)) {
      const people = Number(kppl);
      savePass({ ...newPass(plot, at), inAt: at, checkinId: kid, checkinToken: ktok, ...(people >= 1 && people <= 200 ? { people } : {}), restored: true });
      window.dispatchEvent(new Event(CAMP_EVENT));
    }
  } catch {}
}

// ---- the reminder: an .ics file the calendar app opens; no app, no permission prompt ----
const icsDate = (t: number) => new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\n/g, "\\n");
// "tonight" = 21:00 UAE today (or in an hour if that has passed), "tomorrow" = 10:00 UAE, a picked day = 10:00 UAE.
export function leaveTime(when: "tonight" | "tomorrow" | string, now = Date.now()) {
  const uae = (y: number, m: number, d: number, h: number) => Date.UTC(y, m, d, h - 4);
  const d = new Date(now + 4 * 3600e3);
  const [y, m, day] = [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()];
  if (when === "tonight") return Math.max(uae(y, m, day, 21), now + 3600e3);
  if (when === "tomorrow") return uae(y, m, day + 1, 10);
  const p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(when);
  return p ? uae(+p[1], +p[2] - 1, +p[3], 10) : uae(y, m, day + 1, 10);
}
export function downloadIcs(plot: string, at: number, title: string, body: string, url: string) {
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Moreeb Clean//Leaving reminder//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${at}-${plot}@moreeb-clean`,
    `DTSTAMP:${icsDate(Date.now())}`,
    `DTSTART:${icsDate(at)}`,
    `DTEND:${icsDate(at + 30 * 60e3)}`,
    `SUMMARY:${icsText(title)}`,
    `DESCRIPTION:${icsText(body)}`,
    `URL:${url}`,
    "BEGIN:VALARM", "TRIGGER:-PT15M", "ACTION:DISPLAY", `DESCRIPTION:${icsText(title)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = `leaving-${plot}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
