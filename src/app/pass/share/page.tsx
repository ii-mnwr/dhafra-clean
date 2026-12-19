"use client";
import { Suspense, useRef, useState } from "react";
import { useMounted } from "@/lib/hooks";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { PageWhy, TopBar, TryLink } from "@/components/TopBar";
import { ShareCard, shareCardPng } from "@/components/v4/ShareCard";
import { useI18n } from "@/lib/i18n";
import { cleanSeasons, getPass, readPasses, type Pass } from "@/lib/passes";
import { areaName } from "@/lib/areas";
import type { Lang } from "@/lib/fmt";

function Share() {
  const { t, lang } = useI18n();
  const id = useSearchParams().get("id") ?? "";
  const mounted = useMounted();
  // Without an id, the latest stamped pass on this phone.
  const p: Pass | null | undefined = mounted ? (id ? getPass(id) : readPasses().filter((x) => x.outAt && x.clean).sort((a, b) => b.outAt! - a.outAt!)[0] ?? null) : undefined;
  const [cl, setCl] = useState<Lang | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const ref = useRef<SVGSVGElement>(null);
  const cardLang = cl ?? lang;

  if (p === undefined) return null;
  // Opened with no stamped pass on this phone: most often a friend's link, so say what this is and where to go.
  if (!p)
    return (
      <>
        <PageWhy k={t.shareColdK} style={{ marginTop: 24 }}>{t.shareCold}</PageWhy>
        <div style={{ marginTop: "auto", paddingTop: 32, display: "grid", gap: 12 }}>
          <Link className="btn" href="/">{t.howBtn}</Link>
          <div><TryLink /></div>
        </div>
      </>
    );
  // This phone's own pass, not stamped yet: the way to stamp it.
  if (!p.outAt || !p.clean)
    return (
      <>
        <p className="note" style={{ marginTop: 24 }}>{t.noStampYet}</p>
        <div style={{ marginTop: "auto", paddingTop: 32 }}><Link className="btn" href={`/p/${p.plot}`}>{t.openPassBtn}</Link></div>
      </>
    );

  async function go() {
    if (!ref.current) return;
    setBusy(true);
    setMsg("");
    try {
      const blob = await shareCardPng(ref.current);
      const name = `moreeb-clean-${p!.plot}.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        setMsg(t.savedImg);
      }
    } catch {
      setMsg(t.failed);
    }
    setBusy(false);
  }

  const v = { plot: p.plot, season: p.season, area: areaName(p.plot, cardLang), people: p.people, inAt: p.inAt, outAt: p.outAt, clean: p.clean, past: cleanSeasons(p.plot, p.id).filter((y) => y < p.season) };
  const canFiles = typeof navigator !== "undefined" && !!navigator.canShare;
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, margin: "8px 0 0", fontWeight: 600 }}>
        <h1 style={{ margin: 0, font: "inherit", fontSize: lang === "ar" ? 20 : 18 }}>{t.shareTitle}</h1>
        <span className="mono dim" dir="ltr">{p.plot}</span>
      </div>
      <PageWhy style={{ marginTop: 8, marginBottom: 8 }}>{t.shareWhy}</PageWhy>
      <div className="sharebox"><ShareCard ref={ref} v={v} lang={cardLang} /></div>
      <div style={{ marginTop: "auto", paddingTop: 24 }}>
        <div className="seg" role="group" aria-label="Language" style={{ marginBottom: 12 }}>
          <button aria-pressed={cardLang === "en"} onClick={() => setCl("en")} lang="en">{t.english}</button>
          <button aria-pressed={cardLang === "ar"} onClick={() => setCl("ar")} lang="ar" style={{ fontFamily: "var(--a)" }}>{t.arabic}</button>
        </div>
        <button className="btn" onClick={go} disabled={busy} data-share-go>{busy ? t.making : canFiles ? t.shareBtn : t.saveBtn}</button>
        {msg && <p role="status" style={{ textAlign: "center", margin: "8px 0 0" }}>{msg}</p>}
      </div>
    </>
  );
}

export default function SharePage() {
  return (
    <main className="screen">
      <TopBar home />
      <Suspense><Share /></Suspense>
    </main>
  );
}
