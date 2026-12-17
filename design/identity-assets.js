// Moreeb Clean identity assets, generated from measured geometry. Exposed as window.MC for export.
(function () {
  const G = "#1B1714", S = "#F1EEE7", C = "#E2A65B", GH = "#2F4A22", E = "#A8432A", K = "#FBF7EE";
  // The Moreeb trig: base 9d (d = 10), flanks 36° and 61° (measured 20° / 42°, doubled), dot on the incentre.
  const H = 46.62, AX = 64.16, IX = 58.0, IY = 27.77, R = 5;
  const tri = `M0 ${H} L90 ${H} L${AX} 0 Z`;
  const yAt = (e) => (H * (224 - e)) / (224 - 87); // section: crest 224 m at the apex, 87 m at the base
  function mark({ fill = G, dot = S, cuts = false, pad = 0 } = {}) {
    const vb = `${-pad} ${-pad} ${90 + 2 * pad} ${H + 2 * pad}`;
    const lines = cuts ? [120, 160, 200].map((e) => `<line x1="0" x2="90" y1="${yAt(e).toFixed(2)}" y2="${yAt(e).toFixed(2)}" stroke="${dot}" stroke-width="1.1"/>`).join("") : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs><clipPath id="t${cuts ? 1 : 0}"><path d="${tri}"/></clipPath></defs><path d="${tri}" fill="${fill}"/>${cuts ? `<g clip-path="url(#t1)">${lines}</g>` : ""}<circle cx="${IX}" cy="${IY}" r="${R}" fill="${dot}"/></svg>`;
  }
  // Drawn small: the favicon is its own drawing on a 32 grid, not the mark shrunk.
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${S}"/><path d="M2 25 L30 25 L22 7 Z" fill="${G}"/><circle cx="20" cy="18.5" r="2.6" fill="${S}"/></svg>`;
  const appicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="${C}"/><g transform="translate(76 168) scale(4)">${mark().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
  const markSVG = (o) => mark(o);

  const lockupH = `<div style="display:flex;align-items:center;gap:14px;color:${G}"><div style="width:72px">${mark()}</div><span style="font:800 30px/1 Kufam,'IBM Plex Sans Arabic';">تل مرعب نظيف</span><span style="width:1px;height:30px;background:${G}"></span><span style="font:850 34px/1 Archivo;font-stretch:66%;letter-spacing:.01em">MOREEB CLEAN</span></div>`;
  const lockupStack = `<div style="display:grid;gap:8px;color:${G}"><div style="width:110px">${mark()}</div><div style="font:800 34px/1.3 Kufam,'IBM Plex Sans Arabic';">تل مرعب نظيف</div><div style="font:850 40px/0.9 Archivo;font-stretch:64%">MOREEB CLEAN</div><div style="font:600 11px/1.4 'IBM Plex Mono';letter-spacing:.05em;border-top:1px solid ${G};padding-top:6px">TAL MOREEB · 22.981 N 53.787 E · CREST 224 M</div></div>`;

  const SYMS = [
    ["crest", "Crest / trig", "القمة", `<path d="M2 20 L22 20 L16 5 Z" fill="none" stroke="${G}" stroke-width="2"/><circle cx="14.5" cy="14.5" r="1.8" fill="${G}"/>`],
    ["plot", "Plot", "موقع", `<rect x="4" y="4" width="16" height="16" fill="none" stroke="${G}" stroke-width="2"/><circle cx="12" cy="12" r="1.8" fill="${G}"/>`],
    ["found", "Left as found", "تُرك كما وُجد", `<rect x="3" y="3" width="18" height="18" fill="${GH}"/><path d="M12 7 L16 15 L8 15 Z" fill="${S}"/><rect x="11" y="15" width="2" height="3" fill="${S}"/>`],
    ["inuse", "Camp here now", "مخيّم الآن", `<rect x="4" y="4" width="16" height="16" fill="${C}" stroke="${G}" stroke-width="2"/>`],
    ["litter", "Litter, for the crew", "مخلفات للفريق", `<path d="M12 3 L21 12 L12 21 L3 12 Z" fill="${E}"/>`],
    ["route", "Crew route", "جولة الفريق", `<path d="M3 19 L10 12 L15 15 L21 5" fill="none" stroke="${G}" stroke-width="2" stroke-dasharray="3 3"/><rect x="8.5" y="10.5" width="3" height="3" fill="${G}"/><rect x="13.5" y="13.5" width="3" height="3" fill="${G}"/>`],
    ["spot", "Spot height", "منسوب", `<circle cx="7" cy="14" r="2" fill="${G}"/><text x="11" y="17" font-family="IBM Plex Mono" font-size="8" font-weight="600" fill="${G}">224</text>`],
  ];
  const sym = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`;

  // Plot sign, A6 (105 x 148 mm) at 4 px/mm, one ink on crest stock.
  const qr = (n = 25) => { let s = ""; let x = 7; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x = (x * 1103515245 + 12345) & 0x7fffffff; const f = (i < 7 && j < 7) || (i < 7 && j > n - 8) || (i > n - 8 && j < 7); const on = f ? (i % 6 === 0 || j % 6 === 0 || (i > 1 && i < 5 && j > 1 && j < 5) || (j > n - 7 && j < n - 1 && (i === 0 || i === 6)) || (i > n - 7 && (j === 0 || j === 6))) : (x >> 9) % 2; if (on) s += `<rect x="${j}" y="${i}" width="1" height="1"/>`; } return `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" style="width:100%;height:100%;display:block"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="${K}"/><g fill="${G}">${s}</g></svg>`; };
  const sign = `<div style="width:420px;height:592px;background:${C};color:${G};border:1px solid rgba(0,0,0,.2);display:grid;grid-template-rows:auto auto 1fr auto;font-family:Archivo">
    <div style="background:${G};color:${C};padding:10px 16px;display:flex;justify-content:space-between;align-items:center"><span style="font:800 18px/1 Kufam">تل مرعب نظيف</span><span style="font:600 10px/1.3 'IBM Plex Mono';letter-spacing:.05em;text-align:end">TAL MOREEB · LIWA 2026<br>PLOT · الموقع</span></div>
    <div style="padding:14px 16px 0;font:850 150px/0.84 Archivo;font-stretch:62%;letter-spacing:-.02em;white-space:nowrap">TM-044</div>
    <div style="padding:10px 16px;display:grid;gap:4px;align-content:start"><div style="font:600 11px/1 'IBM Plex Mono';letter-spacing:.05em">MOREEB NORTH · شمال مرعب</div><div style="font:800 22px/1.05 Archivo;font-stretch:72%;margin-top:10px">Leave it as you found it.</div><div style="font:800 22px/1.5 Kufam;direction:rtl;text-align:right">اترك المكان كما وجدته.</div></div>
    <div style="display:grid;grid-template-columns:150px 1fr;gap:14px;padding:0 16px 16px;align-items:end"><div style="width:150px;height:150px">${qr()}</div><div style="font:600 13px/1.4 Archivo"><span style="display:block;font:850 20px/1 Archivo;font-stretch:72%">Scan on arrival.<br>Scan again to leave.</span><span style="display:block;font:600 15px/1.6 'IBM Plex Sans Arabic';direction:rtl;text-align:right;margin-top:6px">امسح عند وصولك ومغادرتك.</span><span style="display:block;width:64px;margin-top:10px">${mark()}</span></div></div></div>`;

  // Share card 1080 x 1350 and social image 1200 x 630, drawn at full size, shown scaled.
  const grid = (cols, rows, mine, swept) => { let s = ""; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c; const f = i === mine ? C : swept.includes(i) ? GH : "none"; s += `<rect x="${c * 22}" y="${r * 22}" width="18" height="18" fill="${f}" stroke="${G}" stroke-opacity="${f === "none" ? 0.35 : 1}" stroke-width="${i === mine ? 3 : 1}"/>`; } return s; };
  const share = `<div style="width:1080px;height:1350px;background:${S};color:${G};position:relative;overflow:hidden;font-family:Archivo">
    <div style="position:absolute;inset:0;background:url(../public/terrain/tanaka.svg) no-repeat;background-size:1700px;background-position:-520px -180px;opacity:.9"></div>
    <div style="position:absolute;left:0;right:0;top:0;background:${G};color:${S};padding:28px 56px;display:flex;justify-content:space-between;align-items:center"><span style="font:800 44px/1 Kufam">تل مرعب نظيف</span><span style="font:600 20px/1.4 'IBM Plex Mono';letter-spacing:.05em;text-align:end">TAL MOREEB · LIWA 2026<br>NIGHT 7 OF 23</span></div>
    <div style="position:absolute;left:56px;top:190px;font:850 230px/0.82 Archivo;font-stretch:62%;letter-spacing:-.02em">TM-044</div>
    <svg style="position:absolute;left:56px;top:470px" width="640" height="240" viewBox="0 0 660 240">${grid(30, 10, 44, [3, 9, 12, 17, 21, 28, 33, 40, 47, 52, 58, 61, 66, 70, 75, 81, 88, 93, 99, 104, 110, 117, 123, 130, 141, 152, 160, 171, 182, 190, 203, 214, 222, 238, 251, 266, 279, 284, 291])}</svg>
    <div style="position:absolute;left:56px;right:56px;bottom:200px"><div style="font:850 92px/0.92 Archivo;font-stretch:64%">Left as found.</div><div style="font:800 72px/1.4 Kufam;direction:rtl;text-align:right">تُرك كما وُجد.</div></div>
    <div style="position:absolute;left:56px;right:56px;bottom:56px;display:flex;justify-content:space-between;align-items:end;border-top:3px solid ${G};padding-top:20px"><span style="width:150px">${mark()}</span><span style="font:600 22px/1.5 'IBM Plex Mono';text-align:end">MOREEB NORTH · CREST 224 M<br>moreeb-clean.vercel.app</span></div></div>`;
  const og = `<div style="width:1200px;height:630px;background:${S};color:${G};position:relative;overflow:hidden;font-family:Archivo">
    <div style="position:absolute;width:1280px;height:1024px;left:${1200 * 0.66 - 711}px;top:${630 * 0.55 - 718}px;background:url(../public/terrain/tanaka.svg) no-repeat"></div>
    <div style="position:absolute;left:${1200 * 0.66}px;top:${630 * 0.55}px;width:14px;height:14px;margin:-7px 0 0 -7px;background:${C};border:3px solid ${G}"></div>
    <div style="position:absolute;left:${1200 * 0.66 + 16}px;top:${630 * 0.55 - 40}px;font:600 18px/1.4 'IBM Plex Mono';background:rgba(241,238,231,.85);padding:2px 8px">CREST · 224 M</div>
    <div style="position:absolute;left:56px;top:56px;background:rgba(241,238,231,.9);padding:20px 24px 24px">${lockupStack.replace(/34px\/1.3/, "52px/1.3").replace(/40px\/0.9/, "64px/0.9").replace("width:110px", "width:150px").replace("11px/1.4", "16px/1.4")}</div>
    <div style="position:absolute;left:0;right:0;bottom:0;background:${G};color:${S};padding:16px 56px;font:600 18px/1 'IBM Plex Mono';letter-spacing:.05em;display:flex;justify-content:space-between"><span>LEAVE YOUR PLOT AS YOU FOUND IT</span><span style="font:600 22px/1 'IBM Plex Sans Arabic';letter-spacing:0">اترك موقعك كما وجدته</span></div></div>`;

  const A = {
    "mark-large": `<div style="width:300px">${mark({ cuts: true })}</div>`,
    "mark-solid-96": `<div style="width:96px">${mark()}</div>`,
    "mark-solid-32": `<div style="width:32px">${mark()}</div>`,
    "mark-reverse-96": `<div style="width:96px">${mark({ fill: S, dot: G })}</div>`,
    "lockup-h": lockupH, "lockup-stack": lockupStack,
    "appicon-128": `<div style="width:128px">${appicon}</div>`, "favicon-32": `<div style="width:32px">${favicon}</div>`,
    sign, share: `<div style="transform:scale(.3);transform-origin:0 0;width:324px;height:405px">${share}</div>`,
    og: `<div style="transform:scale(.5);transform-origin:0 0;width:600px;height:315px">${og}</div>`,
  };
  document.querySelectorAll("[data-asset]").forEach((el) => (el.innerHTML = A[el.dataset.asset] || ""));
  const s = document.querySelector("[data-symbols]");
  if (s) s.innerHTML = SYMS.map(([id, en, ar, body]) => `<div>${sym(body)}<p><b>${en}</b><span>${ar}</span>${id}</p></div>`).join("");
  window.MC = { markSVG, favicon, appicon, sym, SYMS, share, og };
})();
