"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OUTBOX_EVENT } from "@/lib/outbox";
import { touchNow, useMounted, useNow } from "@/lib/hooks";
import { AppFoot, PageWhy, TopBar, TryLink } from "@/components/TopBar";
import { Pass } from "@/components/v4/Pass";
import { Tilt } from "@/components/v4/Tilt";
import { useI18n, fill } from "@/lib/i18n";
import { cleanSeasons, readPasses, removePass, undoCheckin as undoCheckinPass, undoStamp, type Pass as PassRec } from "@/lib/passes";
import { areaName } from "@/lib/areas";
import { fmtAgo, fmtTime, sep } from "@/lib/fmt";
import { markSeen, readMyPins, type MyPin } from "@/lib/mypins";
import { Picto } from "@/components/v4/Picto";
import { UNDO_MS } from "@/lib/constants";
import { CampBox } from "@/components/camp/CampBox";
import { useCamp } from "@/lib/camp-client";
import { isDemo } from "@/lib/areas";

type PinState = { status: "open" | "cleared" | "gone"; clearedAt: number | null; fresh: boolean };

// Ask the server what happened to this phone's pins and stamps. Pins: open or collected (a change since the
// last look is revealed once). Stamps: whether a crew went back and found the plot clean.
function useWord(list: PassRec[] | null) {
  const [pins, setPins] = useState<{ list: MyPin[]; st: Record<string, PinState> }>({ list: [], st: {} });
  const [checked, setChecked] = useState<Record<string, boolean>>({}); // checkout id: true clean, false litter found
  const ids = list?.filter((p) => p.outAt && p.clean && p.checkoutId).map((p) => p.checkoutId!).join(",") ?? "";
  useEffect(() => {
    let off = false;
    async function load() {
      const mine = readMyPins();
      const st: Record<string, PinState> = {};
      await Promise.all(mine.map(async (m) => {
        const r = await fetch(`/api/pins/${m.id}`, { cache: "no-store" }).catch(() => null);
        if (!r) return;
        const d = r.ok ? await r.json().catch(() => null) : null;
        const status = r.status === 404 ? "gone" : (d?.status as "open" | "cleared" | undefined) ?? null;
        if (!status) return;
        st[m.id] = { status, clearedAt: d?.clearedAt ?? null, fresh: status === "cleared" && m.seen !== "cleared" };
        if (m.seen !== status) markSeen(m.id, status);
      }));
      const ch: Record<string, boolean> = {};
      await Promise.all(ids.split(",").filter(Boolean).map(async (id) => {
        const r = await fetch(`/api/checkouts/${id}`, { cache: "no-store" }).catch(() => null);
        const d = r?.ok ? await r.json().catch(() => null) : null;
        if (d?.checked) ch[id] = !!d.checked.clean;
      }));
      if (off) return;
      // A pin revealed once stays revealed for this view; it is not replayed on the next poll.
      setPins((prev) => ({ list: mine.filter((m) => st[m.id]?.status !== "gone" || prev.st[m.id]), st: Object.fromEntries(Object.entries(st).map(([k, v]) => [k, { ...v, fresh: v.fresh || !!prev.st[k]?.fresh }])) }));
      setChecked(ch);
    }
    load();
    const t = setInterval(load, 30000);
    return () => { off = true; clearInterval(t); };
  }, [ids]);
  return { pins, checked };
}

// The pass wallet: every pass this phone has kept. Nothing here needs an account.
export default function Wallet() {
  const { t, lang } = useI18n();
  const [msg, setMsg] = useState("");
  const [, setVersion] = useState(0);
  const camp = useCamp();
  const mounted = useMounted();
  const now = useNow();
  const list: PassRec[] | null = mounted ? readPasses() : null;
  const reload = () => { setVersion((v) => v + 1); touchNow(); };
  const { pins, checked } = useWord(list);
  // A stamp saved with no signal shows "waiting" until the outbox sends it.
  useEffect(() => {
    const on = () => setVersion((v) => v + 1);
    window.addEventListener(OUTBOX_EVENT, on);
    return () => window.removeEventListener(OUTBOX_EVENT, on);
  }, []);

  async function undo(p: PassRec) {
    if ((await undoStamp(p)) === false) return setMsg(t.failed);
    setMsg(t.undone);
    reload();
  }
  async function undoCheckin(p: PassRec) {
    if (!(await undoCheckinPass(p))) return setMsg(t.failed);
    setMsg(t.undone);
    reload();
  }
  function forget(p: PassRec) {
    if (!confirm(t.confirmForget)) return;
    removePass(p.id);
    reload();
  }

  return (
    <main className="screen">
      <TopBar home />
      <h1 className="d1" style={{ fontSize: 56, margin: "16px 0 0" }}>{t.myPasses}</h1>
      <PageWhy>{t.passWhy}</PageWhy>
      {msg && <p className="note" role="status">{msg}</p>}
      <CampBox />
      {pins.list.length > 0 && (
        <section aria-label={t.pinsH} style={{ marginTop: 24 }}>
          <h2 className="h3" style={{ margin: 0 }}>{t.pinsH}</h2>
          <ul className="mypins">
            {pins.list.map((m) => {
              const st = pins.st[m.id];
              const done = st?.status === "cleared";
              return (
                <li key={m.id} className={`${done ? "got" : ""}${st?.fresh ? " fresh" : ""}`}>
                  <span className={`pinm${done ? " ok" : ""}`}><Picto kind={m.kind} size={16} /></span>
                  <span style={{ minWidth: 0 }}>
                    <b>{t.kinds[m.kind]}{m.plot && <>{sep(lang)}<span dir="ltr">{m.plot}</span></>}</b>
                    <span className="meta" role={st?.fresh ? "status" : undefined}>
                      {done ? t.pinCollected : st?.status === "gone" ? t.pinGone : fill(t.pinOpen, { when: fmtAgo(m.t, lang) })}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {list && list.length === 0 && (
        <div style={{ marginTop: 24 }}>
          <p style={{ fontSize: 20, margin: 0 }}>{t.walletEmpty}</p>
          <p className="dim" style={{ margin: "8px 0 0" }}>{t.walletEmptyHint}</p>
          <div style={{ marginTop: 24 }}><TryLink /></div>
        </div>
      )}
      <div style={{ display: "grid", gap: 40, marginTop: 24 }}>
        {list?.map((p) => {
          const open = !!p.inAt && !p.outAt;
          const canUndoOut = !!p.outAt && (!!p.checkoutToken || !!p.pending) && now - p.outAt < UNDO_MS;
          const canUndoIn = open && (!!p.checkinToken || !!p.inPending) && now - (p.inAt ?? 0) < UNDO_MS;
          return (
            <section key={p.id} aria-label={p.plot}>
              <Tilt><Pass v={{ plot: p.plot, season: p.season, area: areaName(p.plot, lang), people: p.people, inAt: p.inAt, outAt: p.outAt, clean: p.clean, early: p.early, crewChecked: !!(p.checkoutId && checked[p.checkoutId]), crewNot: !!p.checkoutId && checked[p.checkoutId] === false, past: cleanSeasons(p.plot, p.id).filter((y) => y < p.season), name: camp?.name || undefined, serial: p.serial, test: isDemo(p.plot) }} lang={lang} /></Tilt>
              <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
                {open && (
                  <p style={{ margin: 0, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
                    {t.stillOpen}
                    <Link className="lnk" style={{ margin: 0 }} href={`/p/${p.plot}`}>{t.stampNow}</Link>
                  </p>
                )}
                {(p.pending || p.inPending) && <p className="note" role="status" style={{ margin: 0 }}>{t.savedOffline}</p>}
                {p.early && canUndoOut && <p className="note" role="status" style={{ margin: 0 }}>{t.tooSoonFix}</p>}
                {p.outAt && p.clean && <Link className="btn" href={`/pass/share?id=${p.id}`}>{t.shareCard}</Link>}
                {canUndoOut && (p.clean || p.early) && (
                  <button className="lnk" onClick={() => undo(p)}>{t.undoStamp}{sep(lang)}{fill(t.until, { time: fmtTime(p.outAt! + UNDO_MS, lang) })}</button>
                )}
                {canUndoIn && (
                  <button className="lnk" onClick={() => undoCheckin(p)}>{t.undoCheckin}{sep(lang)}{fill(t.until, { time: fmtTime(p.inAt! + UNDO_MS, lang) })}</button>
                )}
                <button className="lnk dim" onClick={() => forget(p)}>{t.forget}</button>
              </div>
            </section>
          );
        })}
      </div>
      <div style={{ marginTop: "auto", paddingTop: 24 }}><AppFoot /></div>
    </main>
  );
}
