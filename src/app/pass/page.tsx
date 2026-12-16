"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { OUTBOX_EVENT } from "@/lib/outbox";
import { touchNow, useMounted, useNow } from "@/lib/hooks";
import { AppFoot, TopBar } from "@/components/TopBar";
import { Pass } from "@/components/v4/Pass";
import { Tilt } from "@/components/v4/Tilt";
import { useI18n, fill } from "@/lib/i18n";
import { cleanSeasons, readPasses, removePass, undoStamp, type Pass as PassRec } from "@/lib/passes";
import { areaName } from "@/lib/areas";
import { fmtTime, sep } from "@/lib/fmt";
import { UNDO_MS } from "@/lib/constants";

// The pass wallet: every pass this phone has kept. Nothing here needs an account.
export default function Wallet() {
  const { t, lang } = useI18n();
  const [msg, setMsg] = useState("");
  const [, setVersion] = useState(0);
  const mounted = useMounted();
  const now = useNow();
  const list: PassRec[] | null = mounted ? readPasses() : null;
  const reload = () => { setVersion((v) => v + 1); touchNow(); };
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
    const r = await fetch(`/api/checkins/${p.checkinId}`, { method: "DELETE", headers: { "x-undo-token": p.checkinToken ?? "" } }).catch(() => null);
    if (!r || (!r.ok && r.status !== 404)) return setMsg(t.failed);
    removePass(p.id);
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
      {msg && <p className="note" role="status">{msg}</p>}
      {list && list.length === 0 && (
        <div style={{ marginTop: 24 }}>
          <p style={{ fontSize: 20, margin: 0 }}>{t.walletEmpty}</p>
          <p className="dim" style={{ margin: "8px 0 0" }}>{t.walletEmptyHint}</p>
        </div>
      )}
      <div style={{ display: "grid", gap: 40, marginTop: 24 }}>
        {list?.map((p) => {
          const open = !!p.inAt && !p.outAt;
          const canUndoOut = !!p.outAt && (!!p.checkoutToken || !!p.pending) && now - p.outAt < UNDO_MS;
          const canUndoIn = open && !!p.checkinToken && now - (p.inAt ?? 0) < UNDO_MS;
          return (
            <section key={p.id} aria-label={p.plot}>
              <Tilt><Pass v={{ plot: p.plot, season: p.season, area: areaName(p.plot, lang), people: p.people, inAt: p.inAt, outAt: p.outAt, clean: p.clean, past: cleanSeasons(p.plot, p.id).filter((y) => y < p.season) }} lang={lang} /></Tilt>
              <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
                {open && (
                  <p style={{ margin: 0, display: "flex", flexWrap: "wrap", gap: 4, alignItems: "center" }}>
                    {t.stillOpen}
                    <Link className="lnk" style={{ margin: 0 }} href={`/p/${p.plot}`}>{t.stampNow}</Link>
                  </p>
                )}
                {p.pending && <p className="note" role="status" style={{ margin: 0 }}>{t.savedOffline}</p>}
                {p.outAt && p.clean && <Link className="btn" href={`/pass/share?id=${p.id}`}>{t.shareCard}</Link>}
                {canUndoOut && p.clean && (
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
