"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { Lockup } from "@/components/Brand";

// One quiet row. The lead is the moment ("Arriving · Wed 16 Dec") or a way home; the app name never leads a camper screen.
export function TopBar({ lead, home = false }: { lead?: ReactNode; home?: boolean }) {
  const { t, lang, toggleLang, night, toggleNight } = useI18n();
  return (
    <header className="topbar">
      <div className="tb-lead">
        {home ? (
          <Link href="/" className="tb-home" aria-label={t.app}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="flip"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            <Lockup />
          </Link>
        ) : (
          lead
        )}
      </div>
      <div className="tb-actions">
        <button className="tb-btn" onClick={toggleLang} lang={lang === "ar" ? "en" : "ar"} aria-label={lang === "ar" ? "Switch to English" : "التبديل إلى العربية"}>
          {t.lang}
        </button>
        <button className="tb-btn" onClick={toggleNight} aria-pressed={night} aria-label={night ? t.day : t.night} title={night ? t.day : t.night}>
          {night ? (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="4" /><path d="M10 1v3M10 16v3M1 10h3M16 10h3M3.6 3.6l2.1 2.1M14.3 14.3l2.1 2.1M3.6 16.4l2.1-2.1M14.3 5.7l2.1-2.1" /></svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16.5 12.5A7 7 0 017.5 3.5a7 7 0 109 9z" /></svg>
          )}
        </button>
      </div>
    </header>
  );
}

// Camper screens end with the app name, small and last, and the way back to the passes on this phone.
export function AppFoot() {
  const { t } = useI18n();
  return (
    <footer className="appfoot">
      <Link href="/">{t.app}</Link>
      <span aria-hidden="true">·</span>
      <Link href="/pass">{t.myPasses}</Link>
    </footer>
  );
}
