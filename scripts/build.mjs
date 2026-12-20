// Generates every SVG in /assets for the profile README.
// Run:  node scripts/build.mjs
// Each themed graphic is written twice (-dark / -light); README picks one with <picture>.
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "assets");
mkdirSync(OUT, { recursive: true });

/* ------------------------------------------------------------------ */
/* Profile data                                                        */
/* ------------------------------------------------------------------ */
const ME = {
  name: "Kareem Mustafa",
  role: "Senior Software Engineer",
  prompt: "kareem@riyadh",
};

const TOOLKIT = [
  ["Mobile", [["Kotlin", "#7F52FF"], ["Java", "#E76F00"], ["Jetpack Compose", "#4285F4"], ["Android Views", "#3DDC84"], ["Flutter", "#29B6F6"], ["Dart", "#0175C2"], ["Kotlin Multiplatform", "#B125EA"], ["Swift", "#F05138"]]],
  ["Architecture", [["Clean Architecture", "accent"], ["MVVM", "accent"], ["Hilt", "#3DDC84"], ["Coroutines", "#7F52FF"], ["Flow", "#7F52FF"], ["Bloc", "#29B6F6"], ["Riverpod", "#29B6F6"]]],
  ["Data & Network", [["Retrofit", "#48B983"], ["Dio", "#0175C2"], ["Room", "#3DDC84"], ["SQLite", "#0F80CC"], ["Firebase", "#FFCA28"], ["REST APIs", "accent"]]],
  ["Web & Backend", [["PHP", "#777BB4"], ["Laravel", "#FF2D20"], ["MySQL", "#00758F"], ["HTML", "#E34F26"], ["CSS", "#663399"], ["JavaScript", "#F7DF1E"]]],
  ["Cloud & Tooling", [["Google Cloud", "#4285F4"], ["Git", "#F05032"], ["GitHub", "text"], ["Android Studio", "#3DDC84"], ["Adobe XD", "#FF61F6"]]],
];

const TIMELINE = [
  { when: "NOW", role: "Senior Software Engineer", org: "Al Shroq Limited", note: "Technology-division platform: bilingual web, lead API and operations dashboard.", live: true },
  { when: "2023 — 2025", role: "Flutter Developer", org: "Code Icons", note: "Retail and point-of-sale suite, and a chamber-of-commerce verification app." },
  { when: "2022 — NOW", role: "Freelance Engineer", org: "Independent", note: "Android and Flutter apps for clients in retail, health, travel and real estate." },
  { when: "2022 — 2023", role: "Android Developer", org: "GATE its", note: "Native Android development in Kotlin." },
  { when: "2021", role: "Android Developer", org: "ITI", note: "Android track at the Information Technology Institute." },
  { when: "2020 — 2024", role: "B.Sc. Software Engineering", org: "Mansoura University", note: "Faculty of Computers and Information." },
];

const HEADERS = [
  ["about", "01", "About", "who I am"],
  ["featured", "02", "Featured Work", "in production"],
  ["mobile", "03", "Selected Mobile Work", "Android · Flutter"],
  ["toolkit", "04", "Toolkit", "daily drivers"],
  ["experience", "05", "Experience", "the path so far"],
];

const BUTTONS = [
  ["linkedin", "LinkedIn", "in"],
  ["email", "Email", "mail"],
  ["portfolio", "Portfolio", "globe"],
  ["resume", "Résumé", "doc"],
  ["x", "X / Twitter", "x"],
];

/* ------------------------------------------------------------------ */
/* Design tokens                                                       */
/* ------------------------------------------------------------------ */
const SANS = "system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

const THEMES = {
  dark: {
    bg: "#0B0F17", panel: "#0F141C", panel2: "#131A24", border: "#242C38", soft: "#1B222D",
    text: "#E6EDF3", muted: "#8B949E", faint: "#4A525C", grid: "#FFFFFF", gridOp: 0.04,
    a1: "#8B5CF6", a2: "#22D3EE", orbOp: 0.3, codeBg: "#0A0E14", green: "#3FB950", dotStroke: "none",
    syn: { k: "#FF7B72", s: "#A5D6FF", f: "#D2A8FF", n: "#79C0FF", c: "#6E7681", p: "#C9D1D9" },
  },
  light: {
    bg: "#FFFFFF", panel: "#F6F8FA", panel2: "#FFFFFF", border: "#D1D9E0", soft: "#E4E8EC",
    text: "#1F2328", muted: "#59636E", faint: "#AEB6BF", grid: "#1F2328", gridOp: 0.05,
    a1: "#7C3AED", a2: "#0891B2", orbOp: 0.14, codeBg: "#F6F8FA", green: "#1A7F37", dotStroke: "rgba(31,35,40,.25)",
    syn: { k: "#CF222E", s: "#0A3069", f: "#8250DF", n: "#0550AE", c: "#6E7781", p: "#1F2328" },
  },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const r1 = (n) => Math.round(n * 10) / 10;

// Rough text width for system UI fonts; layouts keep slack for font differences.
function tw(str, size, { mono = false, bold = false, spacing = 0 } = {}) {
  if (mono) return str.length * size * 0.6 + str.length * spacing;
  let w = 0;
  for (const ch of str) {
    if (ch === " ") w += 0.28;
    else if ("iljI.,:;'|!".includes(ch)) w += 0.27;
    else if ("ftr()[]-".includes(ch)) w += 0.37;
    else if ("mwMW".includes(ch)) w += 0.85;
    else if (/[A-Z]/.test(ch)) w += 0.65;
    else if (/[0-9]/.test(ch)) w += 0.56;
    else if ("&·—+/é".includes(ch)) w += 0.6;
    else w += 0.54;
  }
  return w * size * (bold ? 1.06 : 1) + str.length * spacing;
}

const BASE_CSS = `
text{font-family:${SANS}}
.mono{font-family:${MONO}}
@keyframes rise{from{opacity:0;transform:translateY(8px)}}
@keyframes fade{from{opacity:0}}
@keyframes blink{50%{opacity:0}}
@keyframes appear{from{opacity:0}to{opacity:1}}
@keyframes pop{from{opacity:0;transform:scale(.4)}}
@keyframes pulse{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(2.6)}}
@keyframes key{from{fill-opacity:0}to{fill-opacity:1}}
@keyframes caret{50%{fill-opacity:0}}
.k{animation:key .01s linear both}
.caret{animation:caret 1.1s steps(1) infinite}
.r{animation:rise .8s cubic-bezier(.2,.7,.2,1) both}
.f{animation:fade 1s ease both}
.blink{animation:blink 1.1s steps(1) infinite}
.pop{animation:pop .5s cubic-bezier(.3,1.6,.5,1) both;transform-box:fill-box;transform-origin:center}
.pulse{animation:pulse 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.cover,.motion{display:none}}
`;

function svgDoc(w, h, title, body, css = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${BASE_CSS}${css}</style>
${body}
</svg>
`;
}

const delay = (s) => `style="animation-delay:${r1(s)}s"`;
const accentGrad = (t, id = "acc") =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${t.a1}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient>`;
// Straight lines have an empty bounding box, so their gradients must use user space.
const lineGrad = (t, id, x1, y1, x2, y2) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"><stop offset="0" stop-color="${t.a1}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient>`;

// Typewriter text that does not depend on font metrics: every character is its own
// tspan and appears on its own delay. Returns the markup and the time typing ends.
function typed(segs, start, perChar, colors) {
  let at = start;
  const out = segs
    .map(([s, c]) => {
      const chars = [...s].map((ch) => {
        const d = at;
        at += perChar;
        return `<tspan class="k" style="animation-delay:${Math.round(d * 1000) / 1000}s">${esc(ch)}</tspan>`;
      });
      return `<tspan fill="${colors[c || "p"]}"${c === "c" ? ' font-style="italic"' : ""}>${chars.join("")}</tspan>`;
    })
    .join("");
  return { out, end: at };
}
const caretSpan = (color, appearAt) =>
  `<tspan fill="${color}" class="caret" style="animation:key .01s linear ${r1(appearAt)}s both,caret 1.1s steps(1) ${r1(appearAt)}s infinite">█</tspan>`;

function write(name, content) {
  writeFileSync(join(OUT, name), content);
  console.log(`${name.padEnd(28)} ${(Buffer.byteLength(content) / 1024).toFixed(1)} KB`);
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */
function hero(t) {
  const W = 900, H = 360;
  const code = [
    [["object", "k"], [" "], ["Kareem", "f"], [" : "], ["Engineer", "n"], [" {"]],
    [["  "], ["val", "k"], [" name  = "], ['"Kareem Mustafa"', "s"]],
    [["  "], ["val", "k"], [" role  = "], ['"Senior Software Engineer"', "s"]],
    [["  "], ["val", "k"], [" home  = "], ['"Riyadh, SA"', "s"]],
    [["  "], ["val", "k"], [" stack = "], ["listOf", "f"], ["("], ['"Kotlin"', "s"], [", "], ['"Flutter"', "s"], [","]],
    [["      "], ['"KMP"', "s"], [", "], ['"Compose"', "s"], [", "], ['"PHP"', "s"], [", "], ['"MySQL"', "s"], [")"]],
    [],
    [["  "], ["override", "k"], [" "], ["fun", "k"], [" "], ["ship", "f"], ["(idea: "], ["Idea", "n"], [") = idea"]],
    [["      ."], ["architect", "f"], ["()  "], ["// clean, testable", "c"]],
    [["      ."], ["build", "f"], ["()      "], ["// Kotlin · Flutter", "c"]],
    [["      ."], ["release", "f"], ["()    "], ["// to real users", "c"]],
    [["}"]],
  ];
  const win = { x: 500, y: 40, w: 364, h: 288 };
  const codeX = 546, lh = 19, base0 = win.y + 30 + 26;

  let at = 1.0; // typing starts after the intro text
  const lines = code.map((segs, i) => {
    const y = base0 + i * lh;
    const num = `<text class="mono" x="${win.x + 28}" y="${y}" font-size="11" fill="${t.faint}" text-anchor="end">${i + 1}</text>`;
    if (!segs.length) { at += 0.08; return num; }
    const tt = typed(segs, at, 0.016, t.syn);
    at = tt.end + 0.07;
    const caret = i === code.length - 1 ? caretSpan(t.a2, at) : "";
    return num + `<text class="mono code" x="${codeX}" y="${y}" font-size="12" xml:space="preserve">${tt.out}${caret}</text>`;
  });
  const whoami = typed([["whoami", "p"]], 0.2, 0.06, { p: t.text });

  const css = `
.code{white-space:pre}
@keyframes drift1{50%{transform:translate(46px,26px)}}
@keyframes drift2{50%{transform:translate(-40px,-22px)}}
@keyframes streak{to{stroke-dashoffset:-1760}}
.o1{animation:drift1 16s ease-in-out infinite}
.o2{animation:drift2 18s ease-in-out infinite}
.streak{animation:streak 7s linear infinite}
`;

  const stats = [
    [40, "5+", "YEARS SHIPPING"],
    [168, "10+", "APPS & PLATFORMS"],
    [300, "AR/EN", "RTL-FIRST PRODUCTS"],
  ];

  const body = `
<defs>
  ${accentGrad(t)}
  ${lineGrad(t, "accH", 16, 0, W - 16, 0)}
  <linearGradient id="shine" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="340" y2="0" spreadMethod="reflect">
    <stop offset="0" stop-color="${t.a1}"/><stop offset=".5" stop-color="${t.a2}"/><stop offset="1" stop-color="${t.a1}"/>
    <animate attributeName="x1" values="40;340;40" dur="8s" repeatCount="indefinite"/>
    <animate attributeName="x2" values="340;640;340" dur="8s" repeatCount="indefinite"/>
  </linearGradient>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  <clipPath id="codeArea"><rect x="${win.x + 37}" y="${win.y + 31}" width="${win.w - 38}" height="${win.h - 32}"/></clipPath>
  <filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="60"/></filter>
  <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="${t.grid}" stroke-opacity="${t.gridOp}"/></pattern>
  <radialGradient id="gridFade" cx=".22" cy=".1" r=".85"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="gridMask"><rect width="${W}" height="${H}" fill="url(#gridFade)"/></mask>
</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.bg}" stroke="${t.border}"/>
<g clip-path="url(#card)">
  <g filter="url(#blur)">
    <circle class="o1" cx="150" cy="30" r="150" fill="${t.a1}" opacity="${t.orbOp}"/>
    <circle class="o2" cx="830" cy="350" r="140" fill="${t.a2}" opacity="${r1(t.orbOp * 0.85 * 100) / 100}"/>
  </g>
  <rect width="${W}" height="${H}" fill="url(#grid)" mask="url(#gridMask)"/>
  <line class="streak motion" x1="16" y1="1" x2="${W - 16}" y2="1" stroke="url(#accH)" stroke-width="1.5" stroke-dasharray="160 1600" stroke-linecap="round"/>
</g>

<text class="mono" x="40" y="48" font-size="12.5" xml:space="preserve" style="white-space:pre"><tspan fill="${t.a2}">${ME.prompt}</tspan><tspan fill="${t.muted}">:</tspan><tspan fill="${t.a1}">~</tspan><tspan fill="${t.muted}">$ </tspan>${whoami.out}</text>

<text class="r" x="40" y="112" font-size="50" font-weight="700" letter-spacing="-1.5" fill="${t.text}" ${delay(0.12)}>${esc(ME.name)}</text>
<text class="r" x="41" y="150" font-size="22" font-weight="600" fill="url(#shine)" ${delay(0.26)}>${esc(ME.role)}</text>
<text class="r" x="41" y="187" font-size="15" fill="${t.muted}" ${delay(0.4)}>Native Android, Flutter &amp; Kotlin Multiplatform —</text>
<text class="r" x="41" y="208" font-size="15" fill="${t.muted}" ${delay(0.46)}>plus the web platforms and APIs behind them.</text>
<line class="f" x1="41" y1="238" x2="456" y2="238" stroke="${t.border}" ${delay(0.55)}/>
${stats
  .map(([x, n, label], i) => `<g class="r" ${delay(0.62 + i * 0.1)}>
  <text x="${x + 1}" y="278" font-size="28" font-weight="700" fill="url(#acc)">${esc(n)}</text>
  <text class="mono" x="${x + 1}" y="300" font-size="10.5" letter-spacing="1" fill="${t.muted}">${esc(label)}</text>
</g>`)
  .join("\n")}

<g class="r" ${delay(0.3)}>
  <rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="10" fill="${t.codeBg}" stroke="${t.border}"/>
  <line x1="${win.x}" y1="${win.y + 30.5}" x2="${win.x + win.w}" y2="${win.y + 30.5}" stroke="${t.soft}"/>
  <line x1="${win.x + 36.5}" y1="${win.y + 31}" x2="${win.x + 36.5}" y2="${win.y + win.h}" stroke="${t.soft}"/>
  <circle cx="${win.x + 16}" cy="${win.y + 15}" r="5" fill="#FF5F57"/>
  <circle cx="${win.x + 32}" cy="${win.y + 15}" r="5" fill="#FEBC2E"/>
  <circle cx="${win.x + 48}" cy="${win.y + 15}" r="5" fill="#28C840"/>
  <text class="mono" x="${win.x + win.w / 2}" y="${win.y + 19}" font-size="11.5" fill="${t.muted}" text-anchor="middle">Engineer.kt</text>
  <g clip-path="url(#codeArea)">
${lines.join("\n")}
  </g>
</g>
`;
  return svgDoc(W, H, `${ME.name} — ${ME.role}`, body, css);
}

/* ------------------------------------------------------------------ */
/* Section header                                                      */
/* ------------------------------------------------------------------ */
function header(t, idx, title, caption) {
  const W = 900, H = 56;
  const titleX = 62;
  const lineStart = titleX + tw(title, 20, { bold: true }) + 22;
  const capW = tw(caption.toUpperCase(), 11, { mono: true, spacing: 1.2 });
  const lineEnd = W - 24 - capW - 18;
  const len = r1(lineEnd - lineStart);
  const css = `
@keyframes draw{from{stroke-dashoffset:${len}}}
.draw{stroke-dasharray:${len};animation:draw 1.4s cubic-bezier(.6,0,.2,1) .2s both}`;
  const body = `
<defs>${lineGrad(t, "accL", lineStart, 0, lineEnd, 0)}<linearGradient id="accV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.a1}"/><stop offset="1" stop-color="${t.a2}"/></linearGradient><clipPath id="c"><rect width="${W}" height="${H}" rx="12"/></clipPath></defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="${t.panel}" stroke="${t.border}"/>
<rect clip-path="url(#c)" x="0" y="0" width="4" height="${H}" fill="url(#accV)"/>
<text class="mono r" x="24" y="34" font-size="13" font-weight="600" fill="${t.a1}">${esc(idx)}</text>
<text class="mono r" x="46" y="34" font-size="13" fill="${t.faint}">/</text>
<text class="r" x="${titleX}" y="35" font-size="20" font-weight="700" fill="${t.text}" ${delay(0.08)}>${esc(title)}</text>
<line x1="${r1(lineStart)}" y1="29.5" x2="${r1(lineEnd)}" y2="29.5" stroke="${t.soft}"/>
<line class="draw" x1="${r1(lineStart)}" y1="29.5" x2="${r1(lineEnd)}" y2="29.5" stroke="url(#accL)" stroke-opacity=".8"/>
<text class="mono f" x="${W - 24}" y="33" font-size="11" letter-spacing="1.2" fill="${t.muted}" text-anchor="end" ${delay(0.3)}>${esc(caption.toUpperCase())}</text>
`;
  return svgDoc(W, H, `${idx} — ${title}`, body, css);
}

/* ------------------------------------------------------------------ */
/* Al Shroq showcase (one dark file for both themes)                   */
/* ------------------------------------------------------------------ */
function showcase() {
  const W = 900, H = 556;
  const b64 = (f) => readFileSync(join(ROOT, "scripts", "src", f)).toString("base64");
  const desk = b64("desk-en.jpg"), mob = b64("mob-ar.jpg");
  const br = { x: 48, y: 56, w: 620, bar: 34 };
  const scrH = 387.5;
  const ph = { x: 616, y: 92, w: 204, h: 414 };
  const css = `
@keyframes float{50%{transform:translateY(-7px)}}
@keyframes sweep{0%{transform:translateX(-420px)}60%,100%{transform:translateX(980px)}}
@keyframes breathe{50%{opacity:.55}}
.float{animation:float 7s ease-in-out infinite}
.sweep{animation:sweep 9s ease-in-out 1.5s infinite}
.breathe{animation:breathe 6s ease-in-out infinite}`;
  const body = `
<defs>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  <clipPath id="screen"><path d="M${br.x} ${br.y + br.bar}H${br.x + br.w}V${br.y + br.bar + scrH - 12}a12 12 0 0 1-12 12H${br.x + 12}a12 12 0 0 1-12-12Z"/></clipPath>
  <clipPath id="phoneScreen"><rect x="${ph.x + 12}" y="${ph.y + 12}" width="180" height="390" rx="22"/></clipPath>
  <filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="55"/></filter>
  <filter id="shadow" x="-40%" y="-20%" width="180%" height="150%"><feGaussianBlur stdDeviation="14"/></filter>
  <linearGradient id="band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="18" fill="#0B0F17" stroke="#242C38"/>
<g clip-path="url(#card)">
  <g filter="url(#blur)" class="breathe">
    <circle cx="160" cy="120" r="170" fill="#8B5CF6" opacity=".22"/>
    <circle cx="760" cy="430" r="150" fill="#22D3EE" opacity=".18"/>
  </g>
</g>

<circle cx="40" cy="31" r="4" fill="#3FB950"/>
<circle class="pulse" cx="40" cy="31" r="4" fill="none" stroke="#3FB950"/>
<text class="mono" x="52" y="35" font-size="11" letter-spacing="1.2" fill="#8B949E">LIVE · TECH.AL-SHROQ.SA</text>
<text class="mono" x="${W - 32}" y="35" font-size="11" letter-spacing="1.2" fill="#8B949E" text-anchor="end">AL SHROQ LIMITED — TECHNOLOGY DIVISION</text>

<g class="r">
  <rect x="${br.x}" y="${br.y}" width="${br.w}" height="${br.bar + scrH}" rx="12" fill="#11161F" stroke="#2A3340"/>
  <circle cx="${br.x + 18}" cy="${br.y + 17}" r="5" fill="#FF5F57"/>
  <circle cx="${br.x + 34}" cy="${br.y + 17}" r="5" fill="#FEBC2E"/>
  <circle cx="${br.x + 50}" cy="${br.y + 17}" r="5" fill="#28C840"/>
  <rect x="${br.x + 80}" y="${br.y + 7}" width="300" height="20" rx="10" fill="#0B0F17" stroke="#242C38"/>
  <path d="M${br.x + 93} ${br.y + 16}v-2a3 3 0 0 1 6 0v2" fill="none" stroke="#3FB950" stroke-width="1.3"/>
  <rect x="${br.x + 91.5}" y="${br.y + 15.5}" width="9" height="7" rx="1.5" fill="#3FB950"/>
  <text class="mono" x="${br.x + 108}" y="${br.y + 21}" font-size="11" fill="#C9D1D9">tech.al-shroq.sa</text>
  <g clip-path="url(#screen)">
    <image href="data:image/jpeg;base64,${desk}" x="${br.x}" y="${br.y + br.bar}" width="${br.w}" height="${scrH}" preserveAspectRatio="xMidYMin slice"/>
    <rect class="sweep motion" x="${br.x}" y="${br.y + br.bar}" width="260" height="${scrH}" fill="url(#band)"/>
  </g>
</g>
<text class="mono f" x="${br.x}" y="${br.y + br.bar + scrH + 26}" font-size="11" letter-spacing="1" fill="#8B949E" ${delay(0.4)}>DESKTOP · ENGLISH · LTR</text>

<g class="float">
  <rect x="${ph.x + 10}" y="${ph.y + 24}" width="${ph.w - 20}" height="${ph.h - 20}" rx="30" fill="#000" opacity=".55" filter="url(#shadow)"/>
  <rect x="${ph.x}" y="${ph.y}" width="${ph.w}" height="${ph.h}" rx="32" fill="#0E1219" stroke="#2F3946" stroke-width="1.5"/>
  <g clip-path="url(#phoneScreen)">
    <image href="data:image/jpeg;base64,${mob}" x="${ph.x + 12}" y="${ph.y + 12}" width="180" height="390" preserveAspectRatio="xMidYMin slice"/>
  </g>
  <rect x="${ph.x + ph.w / 2 - 24}" y="${ph.y + 20}" width="48" height="12" rx="6" fill="#0E1219"/>
  <text class="mono" x="${ph.x + ph.w / 2}" y="${ph.y + ph.h + 26}" font-size="11" letter-spacing="1" fill="#8B949E" text-anchor="middle">MOBILE · ARABIC · RTL</text>
</g>
`;
  return svgDoc(W, H, "tech.al-shroq.sa on desktop in English and on mobile in Arabic", body, css);
}

/* ------------------------------------------------------------------ */
/* Al Shroq architecture                                               */
/* ------------------------------------------------------------------ */
const ICONS = {
  web: (c) => `<rect x="1" y="3" width="22" height="18" rx="3" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M1 8h22" stroke="${c}" stroke-width="1.6"/><circle cx="4.5" cy="5.6" r=".9" fill="${c}"/><circle cx="7.5" cy="5.6" r=".9" fill="${c}"/>`,
  api: (c) => `<path d="M8 6 2.5 12 8 18M16 6l5.5 6-5.5 6M13.5 4l-3 16" fill="none" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  db: (c) => `<ellipse cx="12" cy="5.5" rx="8.5" ry="3" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M3.5 5.5v13c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3v-13M3.5 12c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3" fill="none" stroke="${c}" stroke-width="1.6"/>`,
  dash: (c) => `<rect x="2" y="2" width="9" height="11" rx="2" fill="none" stroke="${c}" stroke-width="1.6"/><rect x="13" y="2" width="9" height="6" rx="2" fill="none" stroke="${c}" stroke-width="1.6"/><rect x="2" y="15" width="9" height="7" rx="2" fill="none" stroke="${c}" stroke-width="1.6"/><rect x="13" y="10" width="9" height="12" rx="2" fill="none" stroke="${c}" stroke-width="1.6"/>`,
};

function architecture(t) {
  const W = 900, pad = 24, nw = 180, gap = 44, ny = 28, nh = 136;
  const nodes = [
    ["web", "Website", "tech.al-shroq.sa", ["Arabic & English, RTL", "Framework-free, fast"]],
    ["api", "Leads API", "REST · JSON", ["Per-site API keys", "Allow-list · rate limit"]],
    ["db", "MySQL", "PDO", ["Prepared statements", "Multi-site schema"]],
    ["dash", "Dashboard", "PHP · sessions", ["Roles: admin / agent", "CSV export · email alerts"]],
  ];
  const flows = ["POST", "WRITE", "READ"];
  const security = ["bcrypt", "CSRF tokens", "Content-Security-Policy", "Secure sessions", "Rate limiting", "Prepared statements"];
  const secY = ny + nh + 34;
  const H = secY + 52;
  const nx = (i) => pad + i * (nw + gap);
  const midY = ny + nh / 2;

  const nodeSvg = nodes.map(([ic, title, mono, sub], i) => {
    const x = nx(i);
    return `<g class="r" ${delay(0.1 + i * 0.12)}>
  <rect x="${x}" y="${ny}" width="${nw}" height="${nh}" rx="12" fill="${t.panel2}" stroke="${t.border}"/>
  <g transform="translate(${x + 16} ${ny + 16})">${ICONS[ic](i % 2 ? t.a2 : t.a1)}</g>
  <text class="mono" x="${x + nw - 16}" y="${ny + 30}" font-size="10.5" fill="${t.faint}" text-anchor="end">0${i + 1}</text>
  <text x="${x + 16}" y="${ny + 66}" font-size="15" font-weight="700" fill="${t.text}">${esc(title)}</text>
  <text class="mono" x="${x + 16}" y="${ny + 85}" font-size="11" fill="${i % 2 ? t.a2 : t.a1}">${esc(mono)}</text>
  <text x="${x + 16}" y="${ny + 107}" font-size="11.5" fill="${t.muted}">${esc(sub[0])}</text>
  <text x="${x + 16}" y="${ny + 123}" font-size="11.5" fill="${t.muted}">${esc(sub[1])}</text>
</g>`;
  });

  const flowSvg = flows.map((label, i) => {
    const x1 = nx(i) + nw + 5, x2 = nx(i + 1) - 7;
    const id = `p${i}`;
    return `<g class="f" ${delay(0.5 + i * 0.15)}>
  <path id="${id}" d="M${x1} ${midY}H${x2}" stroke="${t.faint}" stroke-width="1.4" stroke-dasharray="3 4" fill="none"/>
  <path d="M${x2 - 5} ${midY - 4.5}L${x2 + 1} ${midY}L${x2 - 5} ${midY + 4.5}" fill="none" stroke="${t.faint}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  <text class="mono" x="${(x1 + x2) / 2}" y="${midY - 10}" font-size="9.5" letter-spacing=".5" fill="${t.muted}" text-anchor="middle">${label}</text>
  <circle class="motion" r="3.2" fill="${i % 2 ? t.a2 : t.a1}"><animateMotion dur="2.4s" begin="${r1(i * 0.8)}s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>
</g>`;
  });

  let cx = pad + 160;
  const chips = security.map((s, i) => {
    const w = tw(s, 11.5) + 26;
    const g = `<g class="r" ${delay(0.8 + i * 0.06)}><rect x="${r1(cx)}" y="${secY}" width="${r1(w)}" height="26" rx="13" fill="${t.panel}" stroke="${t.soft}"/>
  <circle cx="${r1(cx + 12)}" cy="${secY + 13}" r="2.6" fill="${t.green}"/>
  <text x="${r1(cx + 20)}" y="${secY + 17}" font-size="11.5" fill="${t.text}">${esc(s)}</text></g>`;
    cx += w + 7;
    return g;
  });
  if (cx > W - pad + 7) throw new Error(`security chips overflow: ${cx}`);

  const body = `
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.bg}" stroke="${t.border}"/>
${flowSvg.join("\n")}
${nodeSvg.join("\n")}
<text class="mono f" x="${pad}" y="${secY + 17}" font-size="10.5" letter-spacing="1.1" fill="${t.muted}">HARDENED BY DEFAULT</text>
${chips.join("\n")}
`;
  return svgDoc(W, H, "Architecture: website posts leads to an API protected by API keys, an origin allow-list and rate limiting; leads are stored in MySQL and worked in a role-based dashboard.", body);
}

/* ------------------------------------------------------------------ */
/* Toolkit                                                             */
/* ------------------------------------------------------------------ */
function toolkit(t) {
  const W = 900, pad = 24, x0 = 196, xMax = W - pad, chipH = 30, gapX = 8, gapY = 9;
  let y = 24;
  const out = [];
  TOOLKIT.forEach(([group, items], gi) => {
    if (gi) {
      out.push(`<line x1="${pad}" y1="${y - 10.5}" x2="${W - pad}" y2="${y - 10.5}" stroke="${t.soft}"/>`);
    }
    out.push(`<text class="mono r" x="${pad}" y="${y + 19.5}" font-size="11" letter-spacing="1.2" fill="${t.muted}" ${delay(gi * 0.12)}>${esc(group.toUpperCase())}</text>`);
    let x = x0;
    items.forEach(([name, color], i) => {
      const w = r1(tw(name, 12.5) + 40);
      if (x + w > xMax) { x = x0; y += chipH + gapY; }
      const dot = color === "accent" ? "url(#acc)" : color === "text" ? t.text : color;
      out.push(`<g class="r" ${delay(gi * 0.12 + i * 0.04 + 0.05)}>
  <rect x="${r1(x)}" y="${y}" width="${w}" height="${chipH}" rx="8" fill="${t.panel2}" stroke="${t.soft}"/>
  <circle cx="${r1(x + 15)}" cy="${y + 15}" r="4" fill="${dot}" stroke="${t.dotStroke}"/>
  <text x="${r1(x + 27)}" y="${y + 19.5}" font-size="12.5" fill="${t.text}">${esc(name)}</text>
</g>`);
      x += w + gapX;
    });
    y += chipH + 22;
  });
  const H = y + 2;
  const body = `
<defs>${accentGrad(t)}</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.bg}" stroke="${t.border}"/>
${out.join("\n")}
`;
  const alt = "Toolkit — " + TOOLKIT.map(([g, items]) => `${g}: ${items.map((x) => x[0]).join(", ")}`).join(". ");
  return svgDoc(W, H, alt, body);
}

/* ------------------------------------------------------------------ */
/* Experience timeline                                                 */
/* ------------------------------------------------------------------ */
function timeline(t) {
  const W = 900, top = 30, rowH = 66, trackX = 170;
  const H = top + TIMELINE.length * rowH + 4;
  const firstY = top + 14, lastY = top + (TIMELINE.length - 1) * rowH + 14;
  const len = lastY - firstY;
  const css = `
@keyframes drawY{from{stroke-dashoffset:${len}}}
.track{stroke-dasharray:${len};animation:drawY 1.8s cubic-bezier(.6,0,.2,1) .1s both}`;
  const rows = TIMELINE.map((e, i) => {
    const y = top + i * rowH;
    const d = 0.25 + i * 0.22;
    return `<g>
  <text class="mono r" x="${trackX - 24}" y="${y + 18}" font-size="11.5" letter-spacing=".6" fill="${e.live ? t.a2 : t.muted}" font-weight="${e.live ? 700 : 400}" text-anchor="end" ${delay(d)}>${esc(e.when)}</text>
  ${e.live ? `<circle class="pulse" cx="${trackX}" cy="${y + 14}" r="6" fill="none" stroke="${t.a2}" style="animation-delay:${r1(d + 0.4)}s"/>` : ""}
  <circle class="pop" cx="${trackX}" cy="${y + 14}" r="6" fill="${e.live ? "url(#acc)" : t.bg}" stroke="${e.live ? "none" : t.a1}" stroke-width="2" ${delay(d)}/>
  <text class="r" x="${trackX + 26}" y="${y + 19}" font-size="15" ${delay(d + 0.05)}><tspan font-weight="700" fill="${t.text}">${esc(e.role)}</tspan><tspan fill="${t.faint}">  ·  </tspan><tspan font-weight="600" fill="${t.a1}">${esc(e.org)}</tspan></text>
  <text class="r" x="${trackX + 26}" y="${y + 41}" font-size="13" fill="${t.muted}" ${delay(d + 0.1)}>${esc(e.note)}</text>
</g>`;
  });
  const body = `
<defs>${accentGrad(t)}<linearGradient id="trackGrad" gradientUnits="userSpaceOnUse" x1="0" y1="${firstY}" x2="0" y2="${lastY}"><stop offset="0" stop-color="${t.a2}"/><stop offset="1" stop-color="${t.a1}" stop-opacity=".35"/></linearGradient></defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.bg}" stroke="${t.border}"/>
<line class="track" x1="${trackX}" y1="${firstY}" x2="${trackX}" y2="${lastY}" stroke="url(#trackGrad)" stroke-width="2"/>
${rows.join("\n")}
`;
  const alt = "Experience — " + TIMELINE.map((e) => `${e.when}: ${e.role}, ${e.org}`).join(". ");
  return svgDoc(W, H, alt, body, css);
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */
function btnIcon(kind, c) {
  switch (kind) {
    case "in":
      return `<rect x="0.8" y="0.8" width="16.4" height="16.4" rx="3.5" fill="none" stroke="${c}" stroke-width="1.6"/><text x="9" y="13.2" font-size="9.5" font-weight="800" fill="${c}" text-anchor="middle">in</text>`;
    case "mail":
      return `<rect x="0.8" y="2.8" width="16.4" height="12.4" rx="2.5" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M1.8 4.5 9 10l7.2-5.5" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/>`;
    case "globe":
      return `<circle cx="9" cy="9" r="8" fill="none" stroke="${c}" stroke-width="1.6"/><ellipse cx="9" cy="9" rx="3.6" ry="8" fill="none" stroke="${c}" stroke-width="1.4"/><path d="M1.5 9h15" stroke="${c}" stroke-width="1.4"/>`;
    case "doc":
      return `<path d="M3 1h8l4 4v12H3z" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 1v4h4M6 9h6M6 12h6" fill="none" stroke="${c}" stroke-width="1.4"/>`;
    case "x":
      return `<path d="M2 2l14 14M16 2 2 16" stroke="${c}" stroke-width="1.9" stroke-linecap="round"/>`;
  }
}

function button(t, label, icon) {
  const H = 40;
  const W = Math.round(48 + tw(label, 13.5, { bold: true }) + 18);
  const body = `
<defs>${accentGrad(t)}</defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="10" fill="${t.panel}" stroke="${t.border}"/>
<g transform="translate(17 11)">${btnIcon(icon, t.a1)}</g>
<text x="46" y="25" font-size="13.5" font-weight="600" fill="${t.text}">${esc(label)}</text>
`;
  return svgDoc(W, H, label, body);
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */
function footer(t) {
  const W = 900, H = 116;
  const cmd = typed([['echo "Let\'s build something that ships."', "p"]], 0.6, 0.03, { p: t.text });
  const css = `
@keyframes streak{to{stroke-dashoffset:-1760}}
.streak{animation:streak 7s linear infinite}`;
  const promptSpans = `<tspan fill="${t.a2}">${ME.prompt}</tspan><tspan fill="${t.muted}">:</tspan><tspan fill="${t.a1}">~</tspan><tspan fill="${t.muted}">$ </tspan>`;
  const outAt = cmd.end + 0.25, nextAt = outAt + 0.3;
  const body = `
<defs>${lineGrad(t, "accH", 16, 0, W - 16, 0)}<clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath></defs>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="${t.bg}" stroke="${t.border}"/>
<g clip-path="url(#card)"><line class="streak motion" x1="16" y1="${H - 1}" x2="${W - 16}" y2="${H - 1}" stroke="url(#accH)" stroke-width="1.5" stroke-dasharray="160 1600" stroke-linecap="round"/></g>
<text class="mono" x="32" y="44" font-size="12.5" xml:space="preserve" style="white-space:pre">${promptSpans}${cmd.out}</text>
<text class="mono" x="32" y="68" font-size="12.5" fill="${t.text}" style="animation:appear .01s ${r1(outAt)}s both">Let's build something that ships.</text>
<text class="mono" x="32" y="92" font-size="12.5" xml:space="preserve" style="white-space:pre;animation:appear .01s ${r1(nextAt)}s both">${promptSpans}${caretSpan(t.a2, nextAt)}</text>
<text class="mono" x="${W - 32}" y="44" font-size="11" letter-spacing="1.1" fill="${t.muted}" text-anchor="end">RIYADH, SAUDI ARABIA</text>
<text class="mono" x="${W - 32}" y="68" font-size="11" letter-spacing="1.1" fill="${t.muted}" text-anchor="end">UTC+3 · ARABIC / ENGLISH</text>
`;
  return svgDoc(W, H, "Let's build something that ships. Riyadh, Saudi Arabia.", body, css);
}

/* ------------------------------------------------------------------ */
/* Build                                                               */
/* ------------------------------------------------------------------ */
for (const [mode, t] of Object.entries(THEMES)) {
  write(`hero-${mode}.svg`, hero(t));
  for (const [id, idx, title, cap] of HEADERS) write(`h-${id}-${mode}.svg`, header(t, idx, title, cap));
  write(`architecture-${mode}.svg`, architecture(t));
  write(`toolkit-${mode}.svg`, toolkit(t));
  write(`experience-${mode}.svg`, timeline(t));
  for (const [id, label, icon] of BUTTONS) write(`btn-${id}-${mode}.svg`, button(t, label, icon));
  write(`footer-${mode}.svg`, footer(t));
}
write("shroq-showcase.svg", showcase());
