// Copy for the public front page ("the survey sheet", approved 17 Dec 2026), written in each language, not
// translated word by word. Every Arabic string is listed in docs/arabic-review.md until a fluent reader signs it off.
// Strings in BOTH appear in both scripts whatever the page language, like the printed plot sign.

// The Liwa festival, UAE calendar days (both inclusive): 11 Dec 2026 to 2 Jan 2027, 23 nights.
export const FESTIVAL = { start: Date.UTC(2026, 11, 11), end: Date.UTC(2027, 0, 2) };
// Sunset at Tal Moreeb, taken as a straight line from 17:40 on the first night to 17:50 on the last (UAE time).
export const SUNSET_MIN = { first: 17 * 60 + 40, last: 17 * 60 + 50 };
// The crest, from the same survey as the drawing and the section (src/lib/profile.ts).
export const CREST_M = 224;

export const BOTH = {
  place: { en: "TAL MOREEB", ar: "تل مرعب" },
  coords: "22.981 N · 53.787 E",
  brand: { en: "Moreeb Clean", ar: "مريب نظيف" },
  arLead: "اترك موقعك في تل مرعب كما وجدته.",
  enLead: "Leave your plot at Tal Moreeb as you found it.",
  codeLabel: { en: "PLOT CODE · ON YOUR SIGN", ar: "رمز الموقع" },
  arrive: { en: "I'm arriving", ar: "وصلت" },
  leave: { en: "I'm leaving", ar: "مغادر" },
  sweep: { en: "The sweep", ar: "المسح" },
};

export const LANDING = {
  en: {
    nav: { pin: "Report litter", passes: "My passes", crew: "Crews", signs: "Plot signs" },
    night: "FESTIVAL NIGHT {n} OF {total}",
    season: "FESTIVAL 11 DEC 2026 – 2 JAN 2027",
    sunset: "SUNSET {t}",
    sheetAlt: "Tal Moreeb drawn from its elevation data as illuminated contours",
    crest: "Crest · {m} m",
    crestSub: "above sea level",
    caption: "Tal Moreeb, drawn from SRTM elevation data (Terrarium tiles): a line every 5 m, darker where the slope turns from a north-west light.",
    sectionAria: "Section through the crest of Tal Moreeb, north to south: the crest at 224 m, the south face falling to 87 m.",
    tickN: "{d} m N",
    tickS: "{d} m S",
    tickCrest: "crest",
    slipFace: "slip face",
    facts: [
      ["Section", "north to south through the crest"],
      ["Fall", "137 m in 880 m, south face"],
      ["Steepest", "about 50°, the slip face"],
      ["Source", "SRTM via Terrarium, 30 m cells"],
    ],
    sweepLede: "Every camp plot at Tal Moreeb has a numbered yellow sign. When a camp leaves its plot as found, its square here turns green. When it doesn't, the crews' morning route starts there.",
    keyNone: "not used yet",
    keyOpen: "checked in, not yet left as found",
    keyOk: "left as found",
    count: "{n} of {total} plots left as found this season. Squares fill as campers stamp; nothing here is made up.",
    countNone: "0 of {total} plots left as found this season. Squares fill as campers stamp; nothing here is made up.",
    registerAria: "The plot register: {total} plots in {areas} areas",
    open: "Open",
    note: "No sign-up. The pass stays on your phone; with no signal the stamp waits and sends later.",
    found: { none: "not used yet this season", open: "checked in, not yet left as found", ok: "left as found this season" },
    notPrinted: "Not a printed plot code. Codes run {ranges}.",
    rules: [
      { kind: "fire", text: "Put the fire out and cover the ash." },
      { kind: "bags", text: "Take every bag to a skip or home." },
      { kind: "buried", text: "Bury nothing. Al Dhafra's camels graze here after the festival." },
    ],
    footSigns: "Plot signs and map data",
    foot: "Plots and litter only: no names, no faces, no tracking · Tatweer Hackathon · Al Dhafra",
  },
  ar: {
    nav: { pin: "أبلغ عن مخلفات", passes: "بطاقاتي", crew: "الفرق", signs: "لوحات المواقع" },
    night: "ليلة المهرجان {n} من {total}",
    season: "المهرجان من ١١ ديسمبر ٢٠٢٦ إلى ٢ يناير ٢٠٢٧",
    sunset: "الغروب {t}",
    sheetAlt: "تل مرعب مرسوماً من بيانات ارتفاعه بخطوط كنتور مضاءة",
    crest: "القمة، {m} م",
    crestSub: "فوق سطح البحر",
    caption: "تل مرعب مرسوماً من بيانات الارتفاع SRTM (بلاطات Terrarium): خط كل ٥ أمتار، يغمق حيث يدير المنحدر ظهره لضوء قادم من الشمال الغربي.",
    sectionAria: "مقطع في تل مرعب من الشمال إلى الجنوب عبر القمة: القمة على ارتفاع ٢٢٤ م، والوجه الجنوبي ينحدر حتى ٨٧ م.",
    tickN: "{d} م شمالاً",
    tickS: "{d} م جنوباً",
    tickCrest: "القمة",
    slipFace: "وجه الانزلاق",
    facts: [
      ["المقطع", "من الشمال إلى الجنوب عبر القمة"],
      ["الانحدار", "١٣٧ م في ٨٨٠ م، الوجه الجنوبي"],
      ["أشد ميل", "نحو ٥٠°، وجه الانزلاق"],
      ["المصدر", "SRTM عبر Terrarium، خلايا ٣٠ م"],
    ],
    sweepLede: "لكل موقع تخييم في تل مرعب لوحة صفراء مرقّمة. حين يترك المخيّم موقعه كما وجده، يخضرّ مربعه هنا. وحين لا يفعل، تبدأ جولة الفرق الصباحية من عنده.",
    keyNone: "لم يُستخدم بعد",
    keyOpen: "سُجّل الوصول، ولم يُترك كما وُجد بعد",
    keyOk: "تُرك كما وُجد",
    count: "{n} من {total} موقع تُركت كما وُجدت هذا الموسم. تمتلئ المربعات مع كل ختم، ولا شيء هنا مختلَق.",
    // A lone zero in Arabic-Indic digits (٠) reads as a dot, so zero is said in words.
    countNone: "لم يُترك بعدُ أي موقع من {total} كما وُجد هذا الموسم. تمتلئ المربعات مع كل ختم، ولا شيء هنا مختلَق.",
    registerAria: "سجل المواقع: {total} موقع في {areas} مناطق",
    open: "افتح",
    note: "دون تسجيل. تبقى البطاقة في هاتفك، وإن غابت الشبكة ينتظر الختم ويُرسَل لاحقاً.",
    found: { none: "لم يُستخدم بعد هذا الموسم", open: "سُجّل الوصول، ولم يُترك كما وُجد بعد", ok: "تُرك كما وُجد هذا الموسم" },
    notPrinted: "ليس رمز موقع مطبوعاً. الرموز من {ranges}.",
    rules: [
      { kind: "fire", text: "أطفئ النار وغطِّ الرماد بالرمل." },
      { kind: "bags", text: "خذ كل كيس إلى الحاوية أو معك." },
      { kind: "buried", text: "لا تدفن شيئاً، فإبل الظفرة ترعى هنا بعد المهرجان." },
    ],
    footSigns: "لوحات المواقع وبيانات الخريطة",
    foot: "المواقع والمخلفات فقط: لا أسماء ولا وجوه ولا تتبّع، هاكاثون تطوير، الظفرة",
  },
} as const;
