"use client";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { SaduRule } from "./Sadu";

export function TopBar({ back }: { back?: string }) {
  const { t, toggleLang, night, toggleNight } = useI18n();
  return (
    <header className="topbar">
      <div className="topbar-row">
        {back ? (
          <Link href={back} className="chip" aria-label={t.back}>
            <span className="flip">←</span> {t.back}
          </Link>
        ) : (
          <Link href="/" className="brand">{t.app}</Link>
        )}
        <div className="topbar-actions">
          <button className="chip" onClick={toggleNight} aria-pressed={night}>{night ? t.day : t.night}</button>
          <button className="chip" onClick={toggleLang} lang={t.lang === "English" ? "en" : "ar"}>{t.lang}</button>
        </div>
      </div>
      <SaduRule />
    </header>
  );
}
