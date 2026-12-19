"use client";
import { useEffect, useState } from "react";
import { fill, useI18n } from "@/lib/i18n";
import { deleteCamp, editCamp, forgetCampHere, refreshCamp, useCamp } from "@/lib/camp-client";
import { fmtNum } from "@/lib/fmt";

// The camp on My passes: what it is called, whether its name may show on tonight's wall, and whether a number
// remembers it. Everything can be changed or taken back: rename, hide the name, add or remove the number, or
// remove the camp from this phone and the server.
export function CampBox() {
  const { t, lang } = useI18n();
  const camp = useCamp();
  const [edit, setEdit] = useState<"name" | "phone" | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [phoneOn, setPhoneOn] = useState(false);
  useEffect(() => {
    void refreshCamp();
    fetch("/api/config", { cache: "no-store" }).then((r) => r.json()).then((d) => setPhoneOn(!!d.phone)).catch(() => {});
  }, []);
  if (!camp) return null;
  if (camp.limited) {
    const n = camp.seasons.length;
    return (
      <section className="campbox" aria-labelledby="campk" data-campbox data-limited>
        <h2 id="campk">{t.campK}</h2>
        <p className="nm">{n === 0 ? t.cleanSeasons0 : n === 1 ? t.cleanSeasons1 : fill(t.cleanSeasonsN, { n: fmtNum(n, lang) })}</p>
        <p className="dim" style={{ margin: "4px 0 0", fontSize: 14 }}>{t.limitedNote}</p>
        <div className="acts"><button className="lnk dim" onClick={() => { if (confirm(t.forgetHere + "?")) forgetCampHere(); }}>{t.forgetHere}</button></div>
      </section>
    );
  }

  async function run(f: () => Promise<{ ok: boolean; why?: string } | boolean>, ok: string) {
    setBusy(true);
    setMsg("");
    const r = await f();
    setBusy(false);
    const good = typeof r === "boolean" ? r : r.ok;
    const why = typeof r === "boolean" ? "" : r.why;
    if (good) { setEdit(null); setMsg(ok); }
    else setMsg(why === "phone" ? t.phoneBad : why === "taken" ? t.phoneTaken : why === "name" ? t.nameBlocked : t.failed);
  }

  return (
    <section className="campbox" aria-labelledby="campk" data-campbox>
      <h2 id="campk">{t.campK}</h2>
      {edit === "name" ? (
        <form onSubmit={(e) => { e.preventDefault(); void run(() => editCamp({ name }), t.campSaved); }}>
          <input className="in" style={{ marginTop: 8 }} value={name} maxLength={32} onChange={(e) => setName(e.target.value)} aria-label={t.qNamePh} placeholder={t.qNamePh} autoFocus />
          <div className="acts"><button className="lnk" disabled={busy}>{t.save}</button><button type="button" className="lnk dim" onClick={() => setEdit(null)}>{t.cancel}</button></div>
        </form>
      ) : (
        <p className="nm"><bdi>{camp.name || "—"}</bdi></p>
      )}
      <p className="dim" style={{ margin: "4px 0 0", fontSize: 14 }}>{camp.hasPhone ? t.campPhone : t.campLocal}</p>
      {camp.wallBlocked && <p className="dim" style={{ margin: "4px 0 0", fontSize: 14 }}>{t.wallBlockedNote}</p>}
      <label className="optin" style={{ marginTop: 12 }}>
        <input type="checkbox" checked={camp.show} disabled={busy} onChange={(e) => void run(() => editCamp({ show: e.target.checked }), t.campSaved)} />
        <span>{t.qShow}<small>{t.qShowHint}</small></span>
      </label>
      {edit === "phone" && (
        <form onSubmit={(e) => { e.preventDefault(); void run(() => editCamp({ phone }), t.campSaved); }}>
          <input className="in" style={{ marginTop: 12 }} dir="ltr" type="tel" inputMode="tel" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.qPhonePh} aria-label={t.qPhone} autoFocus />
          <div className="acts"><button className="lnk" disabled={busy}>{t.save}</button><button type="button" className="lnk dim" onClick={() => setEdit(null)}>{t.cancel}</button></div>
        </form>
      )}
      {msg && <p className="note" role="status" style={{ marginTop: 8 }}>{msg}</p>}
      {!edit && (
        <div className="acts">
          <button className="lnk" onClick={() => { setName(camp.name); setEdit("name"); }}>{t.campRename}</button>
          {phoneOn && !camp.hasPhone && <button className="lnk" onClick={() => { setPhone(""); setEdit("phone"); }}>{t.campAddPhone}</button>}
          {camp.hasPhone && <button className="lnk" disabled={busy} onClick={() => void run(() => editCamp({ forgetPhone: true }), t.campForgot)}>{t.campForget}</button>}
          <button className="lnk dim" disabled={busy} data-camp-delete onClick={() => { if (confirm(fill(t.campDeleteSure, { name: camp.name || "—" }))) void run(deleteCamp, t.campDeleted); }}>{t.campDelete}</button>
        </div>
      )}
    </section>
  );
}
