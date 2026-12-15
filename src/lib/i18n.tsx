"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const en = {
  app: "Moreeb Clean",
  tagline: "Leave the dune the way you found it.",
  place: "Tal Moreeb · Liwa · Al Dhafra",
  lang: "عربي",
  night: "Night",
  day: "Day",
  // home
  homeLede: "Liwa festival camps at Tal Moreeb. Check your plot out clean when you leave, and pin anything you could not carry.",
  plotsChecked: "plots checked out",
  leftClean: "left clean",
  pinsOpen: "litter pins open",
  pinsCleared: "cleared by crews",
  imLeaving: "I'm leaving my camp",
  enterPlot: "Plot code on your sign",
  go: "Start check-out",
  pinLitter: "Pin litter I found",
  crewMap: "Crew map",
  printQr: "Print plot signs",
  undo: "Undo",
  undone: "Undone. Nothing was saved.",
  undoHint: "Made a mistake? You can undo for 30 minutes.",
  badPlot: "We don't recognise this plot code.",
  badPlotHint: "Check the code on your sign, for example TM-014.",
  already: "This plot was checked out {when}.",
  againOk: "If you are a new group on this plot, check out again.",
  notYetHint: "Can't tick everything? Use \"I had to leave something\" below so a crew can come.",
  noGpsPlot: "No location. The crew will look for it at plot {plot}.",
  noGpsSend: "Send with plot code only",
  leftRecorded: "Plot {plot} is marked as needing a crew.",
  another: "Pin another thing",
  finish: "Finish",
  signOut: "Sign out",
  checking: "Checking…",
  confirmRemove: "Remove this pin for good? Use this for mistakes or spam only.",
  confirmRemoveCo: "Remove this check-out? Use this for mistakes only.",
  noLoc: "no location",
  mapFail: "This device cannot draw the map. Use the list and its location links.",
  // checkout
  plot: "Plot",
  checkTitle: "Check out in three taps",
  q1: "All rubbish bagged and in your car or a bin",
  q1h: "Bottles, cans, food, foil, cigarette ends.",
  q2: "Fire is out and ash is covered",
  q2h: "Pour water, stir, cover with sand. Take charcoal with you.",
  q3: "Nothing buried or left behind",
  q3h: "Tent pegs, rope, broken chairs, glass.",
  yes: "Done",
  no: "Not yet",
  leaveClean: "Check out clean",
  leftSomething: "I had to leave something",
  checkedOut: "Checked out clean",
  thanks: "Thank you. Plot {plot} is marked clean on the crew map.",
  share: "Share",
  shareText: "I left plot {plot} at Tal Moreeb clean. Moreeb Clean:",
  sentToCrew: "Sent to the crew",
  sentThanks: "Thank you for saying so. A crew can now find it instead of searching the dunes.",
  // pin
  pinTitle: "Pin litter",
  whatIsIt: "What is it?",
  kinds: { bags: "Full rubbish bags", plastic: "Plastic and bottles", fire: "Fire pit or charcoal", glass: "Glass", bulky: "Furniture or tent", other: "Other" },
  note: "Note (optional)",
  notePh: "e.g. behind the second dune, next to a red barrier",
  where: "Location",
  useGps: "Use my location",
  locating: "Finding you…",
  gpsFail: "Could not get your location. Allow location and try again.",
  gotLoc: "Location set",
  send: "Send to crew",
  sending: "Sending…",
  failed: "Could not send. Check your signal and try again.",
  back: "Back",
  // crew
  crewTitle: "Crew map",
  open: "Open",
  cleared: "Cleared",
  markCleared: "Mark cleared",
  reopen: "Reopen",
  remove: "Remove",
  crewCode: "Crew code",
  crewCodeHint: "Needed to clear or remove pins.",
  save: "Save",
  wrongCode: "Wrong crew code.",
  noPins: "No open pins. The dune is clean.",
  ago: { m: "min ago", h: "h ago", d: "d ago", now: "just now" },
  checkouts: "Recent check-outs",
  clean: "clean",
  notClean: "left something",
  list: "List",
  map: "Map",
  // print
  printTitle: "Plot signs",
  prefix: "Plot prefix",
  from: "From",
  to: "To",
  print: "Print",
  signLine1: "Leaving? Check out clean.",
  signLine2: "Scan, three taps, 30 seconds.",
};
export type Dict = typeof en;

const ar: Dict = {
  app: "مريب نظيف",
  tagline: "اترك الكثيب كما وجدته.",
  place: "تل مريب · ليوا · الظفرة",
  lang: "English",
  night: "ليل",
  day: "نهار",
  homeLede: "مخيمات مهرجان ليوا في تل مريب. سجّل خروجك من موقعك نظيفاً عند المغادرة، وحدّد مكان أي مخلفات لم تستطع حملها.",
  plotsChecked: "موقعاً سجّل الخروج",
  leftClean: "تُرك نظيفاً",
  pinsOpen: "بلاغات مفتوحة",
  pinsCleared: "أزالتها الفرق",
  imLeaving: "سأغادر مخيمي",
  enterPlot: "رمز الموقع على اللوحة",
  go: "ابدأ تسجيل الخروج",
  pinLitter: "أبلغ عن مخلفات",
  crewMap: "خريطة الفرق",
  printQr: "اطبع لوحات المواقع",
  undo: "تراجع",
  undone: "تم التراجع. لم يُحفظ شيء.",
  undoHint: "أخطأت؟ يمكنك التراجع خلال ٣٠ دقيقة.",
  badPlot: "لم نتعرّف على رمز الموقع هذا.",
  badPlotHint: "تحقق من الرمز على اللوحة، مثل TM-014.",
  already: "سُجّل الخروج من هذا الموقع {when}.",
  againOk: "إذا كنتم مجموعة جديدة في هذا الموقع، سجّلوا الخروج مجدداً.",
  notYetHint: "لا تستطيع تأكيد كل شيء؟ استخدم \"اضطررت لترك شيء\" بالأسفل ليأتي الفريق.",
  noGpsPlot: "بلا موقع جغرافي. سيبحث الفريق عنه في الموقع {plot}.",
  noGpsSend: "أرسل برمز الموقع فقط",
  leftRecorded: "الموقع {plot} بحاجة إلى الفريق.",
  another: "أبلغ عن شيء آخر",
  finish: "إنهاء",
  signOut: "تسجيل الخروج",
  checking: "جارٍ التحقق…",
  confirmRemove: "حذف هذا البلاغ نهائياً؟ استخدم هذا للأخطاء أو الرسائل المزعجة فقط.",
  confirmRemoveCo: "حذف عملية الخروج هذه؟ للأخطاء فقط.",
  noLoc: "بلا موقع",
  mapFail: "لا يمكن عرض الخريطة على هذا الجهاز. استخدم القائمة وروابط المواقع.",
  plot: "الموقع",
  checkTitle: "سجّل خروجك بثلاث لمسات",
  q1: "جمعت كل النفايات في أكياس وهي في سيارتك أو في الحاوية",
  q1h: "قوارير، علب، طعام، ورق قصدير، أعقاب سجائر.",
  q2: "أطفأت النار وغطّيت الرماد",
  q2h: "اسكب الماء وقلّب وغطِّ بالرمل. خذ الفحم معك.",
  q3: "لم تدفن أو تترك أي شيء",
  q3h: "أوتاد، حبال، كراسٍ مكسورة، زجاج.",
  yes: "تم",
  no: "ليس بعد",
  leaveClean: "سجّل الخروج نظيفاً",
  leftSomething: "اضطررت لترك شيء",
  checkedOut: "تم تسجيل الخروج نظيفاً",
  thanks: "شكراً لك. الموقع {plot} ظاهر الآن نظيفاً على خريطة الفرق.",
  share: "مشاركة",
  shareText: "تركت الموقع {plot} في تل مريب نظيفاً. مريب نظيف:",
  sentToCrew: "أُرسل إلى الفريق",
  sentThanks: "شكراً على صراحتك. يمكن للفريق الآن الوصول إليه مباشرة بدل البحث في الكثبان.",
  pinTitle: "أبلغ عن مخلفات",
  whatIsIt: "ما نوعها؟",
  kinds: { bags: "أكياس نفايات ممتلئة", plastic: "بلاستيك وقوارير", fire: "موقد أو فحم", glass: "زجاج", bulky: "أثاث أو خيمة", other: "أخرى" },
  note: "ملاحظة (اختياري)",
  notePh: "مثلاً: خلف الكثيب الثاني بجانب حاجز أحمر",
  where: "الموقع",
  useGps: "استخدم موقعي",
  locating: "جارٍ تحديد موقعك…",
  gpsFail: "تعذّر تحديد موقعك. اسمح بالوصول إلى الموقع وحاول مجدداً.",
  gotLoc: "تم تحديد الموقع",
  send: "أرسل إلى الفريق",
  sending: "جارٍ الإرسال…",
  failed: "تعذّر الإرسال. تحقق من الإشارة وحاول مجدداً.",
  back: "رجوع",
  crewTitle: "خريطة الفرق",
  open: "مفتوح",
  cleared: "أُزيل",
  markCleared: "تمت الإزالة",
  reopen: "أعد الفتح",
  remove: "حذف",
  crewCode: "رمز الفريق",
  crewCodeHint: "مطلوب لإغلاق البلاغات أو حذفها.",
  save: "حفظ",
  wrongCode: "رمز الفريق غير صحيح.",
  noPins: "لا توجد بلاغات مفتوحة. الكثيب نظيف.",
  ago: { m: "دقيقة", h: "ساعة", d: "يوم", now: "الآن" },
  checkouts: "آخر عمليات الخروج",
  clean: "نظيف",
  notClean: "ترك شيئاً",
  list: "قائمة",
  map: "خريطة",
  printTitle: "لوحات المواقع",
  prefix: "بادئة الموقع",
  from: "من",
  to: "إلى",
  print: "طباعة",
  signLine1: "مغادر؟ سجّل خروجك نظيفاً.",
  signLine2: "امسح الرمز، ثلاث لمسات، ٣٠ ثانية.",
};

type Ctx = { t: Dict; lang: "en" | "ar"; toggleLang: () => void; night: boolean; toggleNight: () => void };
const I18n = createContext<Ctx | null>(null);

export function Providers({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [night, setNight] = useState(false);
  useEffect(() => {
    const l = localStorage.getItem("mc-lang");
    setLang(l === "ar" || l === "en" ? l : navigator.language.startsWith("ar") ? "ar" : "en");
    const n = localStorage.getItem("mc-night");
    const h = new Date().getHours();
    setNight(n ? n === "1" : h >= 18 || h < 6);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  useEffect(() => {
    document.documentElement.dataset.theme = night ? "night" : "day";
  }, [night]);
  const value: Ctx = {
    t: lang === "ar" ? ar : en,
    lang,
    toggleLang: () => setLang((l) => { const n = l === "ar" ? "en" : "ar"; localStorage.setItem("mc-lang", n); return n; }),
    night,
    toggleNight: () => setNight((v) => { localStorage.setItem("mc-night", v ? "0" : "1"); return !v; }),
  };
  return <I18n.Provider value={value}>{children}</I18n.Provider>;
}

export function useI18n() {
  const c = useContext(I18n);
  if (!c) throw new Error("no i18n");
  return c;
}

export function fill(s: string, vars: Record<string, string>) {
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
