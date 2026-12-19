"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useMounted } from "@/lib/hooks";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { PageWhy, TopBar, TryLink } from "@/components/TopBar";
import { CampCard, type CardData, type CardFormat } from "@/components/v4/CampCard";
import { shareCardPng } from "@/components/v4/ShareCard";
import { fill, useI18n } from "@/lib/i18n";
import { getPass, readPasses, type Pass } from "@/lib/passes";
import { areaName, isDemo } from "@/lib/areas";
import { campName, inviteLink, refreshCamp, useCamp, waLink } from "@/lib/camp-client";
import { dayOf, seasonOf } from "@/lib/season";
import { fmtNum, type Lang } from "@/lib/fmt";
import { safePlot } from "@/lib/time";

type FriendCard = { name: string; latest: { plot: string; t: number; inAt?: number; nights: number; people?: number; serial?: number; test: boolean } | null; seasons: { season: number; nights: number }[]; brought: number };

// The card, the format and language switches, and the buttons that send it. Shared by the camp's own view and a
// friend's view (a friend can look, and is then shown the way to their own plot).
function CardBlock({ d, lang, own, invite }: { d: CardData; lang: Lang; own: boolean; invite?: string }) {
  const { t } = useI18n();
  const [cl, setCl] = useState<Lang | null>(null);
  const [fmt, setFmt] = useState<CardFormat>("story");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const ref = useRef<SVGSVGElement>(null);
  const cardLang = cl ?? lang;
  const link = invite ? inviteLink(invite) : "";
  const text = fill(t.shareLinkText, { name: d.name, url: link });

  async function go() {
    if (!ref.current) return;
    setBusy(true);
    setMsg("");
    try {
      const blob = await shareCardPng(ref.current, 1080, fmt === "story" ? 1920 : 1080);
      const name = `moreeb-clean-${d.plot}-${fmt}.png`;
      const file = new File([blob], name, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], ...(link ? { text } : {}) }).catch(() => {});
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
  const canFiles = typeof navigator !== "undefined" && !!navigator.canShare;
  return (
    <>
      <div className="seg sharefmt" role="group" aria-label={`${t.cardStory} / ${t.cardSquare}`} style={{ marginTop: 12 }}>
        <button aria-pressed={fmt === "story"} onClick={() => setFmt("story")}>{t.cardStory}</button>
        <button aria-pressed={fmt === "square"} onClick={() => setFmt("square")}>{t.cardSquare}</button>
      </div>
      <div className="sharebox"><CampCard ref={ref} d={{ ...d, area: areaName(d.plot, cardLang) }} lang={cardLang} format={fmt} /></div>
      <div style={{ marginTop: "auto", paddingTop: 20 }}>
        <div className="seg" role="group" aria-label="Language" style={{ marginBottom: 12 }}>
          <button aria-pressed={cardLang === "ar"} onClick={() => setCl("ar")} lang="ar" style={{ fontFamily: "var(--a)" }}>{t.arabic}</button>
          <button aria-pressed={cardLang === "en"} onClick={() => setCl("en")} lang="en">{t.english}</button>
        </div>
        {own && <button className="btn" onClick={go} disabled={busy} data-share-go>{busy ? t.making : canFiles ? t.shareBtn : t.saveBtn}</button>}
        {own && link && <a className="btn quiet" style={{ marginTop: 12 }} href={waLink(text)} target="_blank" rel="noopener noreferrer" data-invite>{t.shareLink}</a>}
        {msg && <p role="status" style={{ textAlign: "center", margin: "8px 0 0" }}>{msg}</p>}
      </div>
    </>
  );
}

// A friend opened a camp's link (?from=code): the camp's card, what this is, and the way to their own plot.
function Friend({ code }: { code: string }) {
  const { t, lang } = useI18n();
  const router = useRouter();
  const [card, setCard] = useState<FriendCard | null | undefined>(undefined);
  const [plot, setPlot] = useState("");
  useEffect(() => {
    let off = false;
    fetch(`/api/camps/card?from=${encodeURIComponent(code)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (!off) setCard(j?.card ?? null); })
      .catch(() => { if (!off) setCard(null); });
    return () => { off = true; };
  }, [code]);
  if (card === undefined) return null;
  const ok = safePlot(plot);
  const l = card?.latest;
  return (
    <>
      {card ? (
        <h1 className="hello" style={{ marginTop: 16, fontSize: 28 }}>{fill(t.friendK, { name: card.name || (l ? fill(t.campDefault, { plot: l.plot }) : "") })}</h1>
      ) : (
        <p className="note" style={{ marginTop: 24 }}>{t.friendGone}</p>
      )}
      {l && card && (
        <CardBlock own={false} lang={lang} d={{ name: card.name || fill(t.campDefault, { plot: l.plot }), plot: l.plot, area: "", t: l.t, nights: l.nights, people: l.people, serial: l.serial, test: l.test, seasons: card.seasons, brought: card.brought, seed: code }} />
      )}
      <PageWhy style={{ marginTop: 16 }}>{t.friendWhat}</PageWhy>
      <form onSubmit={(e) => { e.preventDefault(); if (ok) router.push(`/p/${ok}`); }} style={{ marginTop: 16 }}>
        <label className="field" htmlFor="fcode" style={{ marginTop: 0, fontSize: lang === "ar" ? 20 : 18 }}>{t.friendLine}</label>
        <div style={{ display: "flex", gap: 8 }}>
          <input id="fcode" className="in code" value={plot} onChange={(e) => setPlot(e.target.value)} placeholder="TM-___" dir="ltr" autoCapitalize="characters" autoComplete="off" aria-label={t.friendCode} />
          <button className="btn" style={{ width: "auto", padding: "0 20px", marginTop: 0 }} disabled={!ok}>{t.go}</button>
        </div>
      </form>
      <div style={{ marginTop: 16 }}><TryLink /></div>
    </>
  );
}

function Share() {
  const { t, lang } = useI18n();
  const sp = useSearchParams();
  const from = (sp.get("from") ?? "").toLowerCase();
  const id = sp.get("id") ?? "";
  const mounted = useMounted();
  const camp = useCamp();
  useEffect(() => { void refreshCamp(); }, []);
  if (/^[a-z0-9]{6,12}$/.test(from) && from !== camp?.invite) return <Friend code={from} />;
  // Without an id, the latest stamped pass on this phone.
  const p: Pass | null | undefined = mounted ? (id ? getPass(id) : readPasses().filter((x) => x.outAt && x.clean).sort((a, b) => b.outAt! - a.outAt!)[0] ?? null) : undefined;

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

  const test = isDemo(p.plot);
  const stamp = camp?.stamps.find((s) => s.co === p.checkoutId);
  const nights = stamp?.nights ?? (p.inAt ? Math.max(1, dayOf(p.outAt) - dayOf(p.inAt)) : 1);
  const seasons = (test ? camp?.seasonsTest : camp?.seasons) ?? [];
  const d: CardData = {
    name: campName(camp, p.plot, t.campDefault),
    plot: p.plot,
    area: "",
    t: p.outAt,
    nights,
    people: p.people,
    serial: p.serial,
    test,
    seasons: seasons.length ? seasons : [{ season: seasonOf(p.outAt), nights }],
    brought: (test ? camp?.broughtTest : camp?.brought) ?? 0,
    at: p.at,
    seed: camp?.invite || p.id,
  };
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, margin: "8px 0 0", fontWeight: 600 }}>
        <h1 style={{ margin: 0, font: "inherit", fontSize: lang === "ar" ? 20 : 18 }}>{t.shareTitle}</h1>
        <span className="mono dim" dir="ltr">{p.plot}</span>
      </div>
      <PageWhy style={{ marginTop: 8, marginBottom: 0 }}>{t.shareWhy}</PageWhy>
      {!!d.brought && <p className="note">{fill(t.broughtLine, { n: fmtNum(d.brought, lang) })}</p>}
      <CardBlock d={d} lang={lang} own invite={camp?.invite || undefined} />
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
