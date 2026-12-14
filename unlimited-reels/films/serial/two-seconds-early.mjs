// "Two Seconds Early": an original anthology-style mini-serial in four parts.
//
// One story, cut two ways:
//   makeFilm(1..4)  -> a short part: cold open with a part tag, a "Previously" recap
//                      (parts 2-4), and a hard cut on the cliffhanger to a "to be
//                      continued" card naming the next part.
//   makeFilm("full")-> the whole story as one film: a title card, chapter cards between
//                      the parts, no recaps and no next-part cards.
// Every scene is written once below and tagged with its part, so the parts and the full
// cut can never drift apart.
//
// Cast (all local Kokoro voices, see films/serial/README in PLANS.md):
//   Narrator am_michael | Nora af_heart | Halo af_nicole through a glassy filter
//   Nora's recorded message af_heart through a phone-line filter | Sam am_fenrir
import { rng, f, boil } from "../../lib/art.mjs";

// ---------- look ----------
const BG = "#0b0d10", WALL = "#14181d", MID = "#232931", PALE = "#c9ced6";
const CYAN = "#3ef0ff", RED = "#ff3b3b", WARM = "#ffcf8a", INKD = "#050608";

// ---------- voices ----------
const LN = "loudnorm=I=-17:TP=-2:LRA=9";
const HALO_AF = `highpass=f=180,lowpass=f=7000,aecho=0.8:0.5:13:0.28,chorus=0.6:0.85:22:0.3:0.25:2,${LN}`;
const TAPE_AF = `highpass=f=420,lowpass=f=3300,acrusher=bits=11:mix=0.18,aecho=0.6:0.4:55:0.18,${LN}`;
const WHISPER_AF = `highpass=f=160,lowpass=f=6000,loudnorm=I=-22:TP=-4`;
const N = (text, gap) => ({ text, who: "narr", voice: "am_michael", speed: 0.93, af: LN, ...(gap != null && { gap }) });
const NO = (text, gap, o = {}) => ({ text, who: "nora", voice: "af_heart", speed: 1.0, af: LN, ...(gap != null && { gap }), ...o });
const H = (text, gap) => ({ text, who: "halo", voice: "af_nicole", speed: 1.0, af: HALO_AF, ...(gap != null && { gap }) });
const T = (text, gap) => ({ text, who: "tape", voice: "af_heart", speed: 0.96, af: TAPE_AF, ...(gap != null && { gap }) });
const S = (text, gap) => ({ text, who: "sam", voice: "am_fenrir", speed: 0.9, af: LN, ...(gap != null && { gap }) });

// ---------- shared defs (per scene prefix) ----------
const defs = (p) => `<defs>
  <filter id="${p}-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence id="${p}-gt" type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="1" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.8  0 0 0 0 0.8  0 0 0 0 0.8  0 0 0 0.5 0"/>
  </filter>
  <filter id="${p}-static" x="0" y="0" width="100%" height="100%">
    <feTurbulence id="${p}-st" type="fractalNoise" baseFrequency="0.6 0.02" numOctaves="1" seed="3" result="s"/>
    <feColorMatrix in="s" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.3"/>
  </filter>
  <filter id="${p}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="${p}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="${p}-frost" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="9" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="${p}-mono"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="0.8"/><feFuncG type="linear" slope="0.8"/><feFuncB type="linear" slope="0.85"/></feComponentTransfer></filter>
  <radialGradient id="${p}-vig" cx="50%" cy="46%" r="62%"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.78"/></radialGradient>
  <radialGradient id="${p}-warm"><stop offset="0" stop-color="${WARM}" stop-opacity="0.55"/><stop offset="0.4" stop-color="${WARM}" stop-opacity="0.16"/><stop offset="1" stop-color="${WARM}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${p}-cyan"><stop offset="0" stop-color="${CYAN}" stop-opacity="0.5"/><stop offset="0.45" stop-color="${CYAN}" stop-opacity="0.12"/><stop offset="1" stop-color="${CYAN}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${p}-redg"><stop offset="0" stop-color="${RED}" stop-opacity="0.5"/><stop offset="0.45" stop-color="${RED}" stop-opacity="0.12"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${p}-cold"><stop offset="0" stop-color="#dfe9f5" stop-opacity="0.75"/><stop offset="0.35" stop-color="#9fb4c9" stop-opacity="0.25"/><stop offset="1" stop-color="#9fb4c9" stop-opacity="0"/></radialGradient>
  <linearGradient id="${p}-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2d3b"/><stop offset="1" stop-color="#0c1219"/></linearGradient>
  <linearGradient id="${p}-dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d9cab"/><stop offset="1" stop-color="#56636f"/></linearGradient>
  <linearGradient id="${p}-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a6075"/><stop offset="1" stop-color="#1d2935"/></linearGradient>
  <linearGradient id="${p}-spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe9f5" stop-opacity="0.35"/><stop offset="1" stop-color="#dfe9f5" stop-opacity="0"/></linearGradient>
</defs>`;

// film grain (re-seeded 12x a second), vignette and a faint flicker over every frame
const finish = (p, dur) => ({
  svg: `<rect id="${p}-gr" x="0" y="0" width="1920" height="2100" filter="url(#${p}-grain)" opacity="0.13" style="mix-blend-mode:screen"/>
        <rect x="0" y="0" width="1920" height="2100" fill="url(#${p}-vig)"/>
        <rect id="${p}-flick" x="0" y="0" width="1920" height="2100" fill="#000" opacity="0"/>`,
  js: boil(`#${p}-gt`, dur, 12, 6) +
    `tl.fromTo("#${p}-flick", { opacity: 0 }, { opacity: 0.07, duration: 0.09, yoyo: true, repeat: ${2 * Math.max(1, Math.floor(dur / 1.7)) - 1}, repeatDelay: 1.5, ease: "none" }, 0.3);\n`,
});

// slow push-in on everything inside #p-cam
const push = (p, dur, ox = 960, oy = 760, to = 1.07) =>
  `tl.fromTo("#${p}-cam", { scale: 1 }, { scale: ${to}, svgOrigin: "${ox} ${oy}", duration: ${dur}, ease: "sine.inOut" }, 0);\n`;

// rain: n streaks inside a box, looping downward (finite repeats)
function rain(p, id, [x0, y0, w, h], n, dur, { color = "#9fb4c9", op = 0.5, len = 46, slant = -12, per = 0.9 } = {}) {
  const r = rng(n + w);
  let lines = "";
  for (let i = 0; i < n; i++) lines += `<path d="M${f(x0 + r() * (w + 120))} ${f(y0 + r() * h)} l${slant} ${len}"/>`;
  const reps = Math.ceil(dur / per);
  return {
    svg: `<g id="${p}-${id}" stroke="${color}" stroke-width="2.6" stroke-linecap="round" opacity="${op}">${lines}<g transform="translate(0 ${-h})">${lines}</g></g>`,
    js: `tl.fromTo("#${p}-${id}", { y: 0 }, { y: ${h}, duration: ${per}, ease: "none", repeat: ${reps - 1} }, 0);\n`,
  };
}

// a speaker's pulses: el glows while `who` is speaking (pieces never overlap)
function pulses(p, pieces, whoList, sel, prop = "opacity", lo = 0.55, hi = 1) {
  let js = `tl.set("${sel}", { ${prop}: ${lo} }, 0);\n`;
  pieces.filter((pc) => whoList.includes(pc.who)).forEach((pc) => {
    const d = 0.13, n = Math.max(1, Math.floor((pc.end - pc.start) / (2 * d)));
    js += `tl.fromTo("${sel}", { ${prop}: ${lo} }, { ${prop}: ${hi}, duration: ${d}, yoyo: true, repeat: ${2 * n - 1}, ease: "sine.inOut" }, ${f(pc.start)});\n`;
  });
  return js;
}

// ---------- people (silhouettes) ----------
const nora = (p, x = 820, base = 1040, id = "nora") => {
  const hy = base - 350;
  return `<g id="${p}-${id}">
    <path d="M${x - 130} ${base} C ${x - 130} ${base - 110} ${x - 100} ${base - 190} ${x - 40} ${base - 210} L ${x - 22} ${base - 250} L ${x + 22} ${base - 250} L ${x + 40} ${base - 210} C ${x + 100} ${base - 190} ${x + 130} ${base - 110} ${x + 130} ${base} Z" fill="${INKD}"/>
    <circle cx="${x}" cy="${hy}" r="52" fill="${INKD}"/>
    <path d="M${x - 54} ${hy + 6} C ${x - 60} ${hy - 60} ${x + 40} ${hy - 78} ${x + 56} ${hy - 6} C ${x + 40} ${hy - 30} ${x - 10} ${hy - 40} ${x - 54} ${hy + 6} Z" fill="${INKD}"/>
    <circle cx="${x + 30}" cy="${hy - 58}" r="27" fill="${INKD}"/>
    <path d="M${x + 52} ${hy - 20} C ${x + 58} ${hy + 10} ${x + 50} ${hy + 40} ${x + 30} ${hy + 50}" fill="none" stroke="${CYAN}" stroke-opacity="0.35" stroke-width="3"/>
  </g>`;
};
const sam = (p, x = 1080, base = 1040, id = "sam", tall = 1) => {
  const hy = base - 420 * tall;
  return `<g id="${p}-${id}">
    <path d="M${x - 150} ${base} L ${x - 130} ${base - 260 * tall} C ${x - 120} ${base - 330 * tall} ${x - 70} ${base - 345 * tall} ${x - 30} ${base - 350 * tall} L ${x - 24} ${base - 368 * tall} L ${x + 24} ${base - 368 * tall} L ${x + 30} ${base - 350 * tall} C ${x + 70} ${base - 345 * tall} ${x + 120} ${base - 330 * tall} ${x + 130} ${base - 260 * tall} L ${x + 150} ${base} Z" fill="${INKD}"/>
    <circle cx="${x}" cy="${hy}" r="${50 * tall}" fill="${INKD}"/>
    <path d="M${x - 38 * tall} ${hy - 32 * tall} C ${x - 20} ${hy - 58 * tall} ${x + 24} ${hy - 58 * tall} ${x + 42 * tall} ${hy - 30 * tall}" fill="none" stroke="#8a929c" stroke-opacity="0.5" stroke-width="4"/>
  </g>`;
};

// the Halo puck on a surface; ring is #p-ring, its halo of light #p-ringglow
const puck = (p, x, y, color = CYAN, s = 1) => `
  <ellipse id="${p}-ringglow" cx="${x}" cy="${y - 30 * s}" rx="${200 * s}" ry="${90 * s}" fill="url(#${p}-${color === RED ? "redg" : "cyan"})" opacity="0.8"/>
  <path d="M${x - 62 * s} ${y - 42 * s} L ${x - 62 * s} ${y} L ${x + 62 * s} ${y} L ${x + 62 * s} ${y - 42 * s} Z" fill="#0d1014"/>
  <ellipse cx="${x}" cy="${y - 42 * s}" rx="${62 * s}" ry="${15 * s}" fill="#1c2129"/>
  <ellipse id="${p}-ring" cx="${x}" cy="${y - 42 * s}" rx="${58 * s}" ry="${13 * s}" fill="none" stroke="${color}" stroke-width="${5 * s}" filter="url(#${p}-glow)"/>`;

// ---------- places ----------
// The kitchen at night. o: { lights, dawn, sam, nora, time:[h,m], micro }
function kitchen(p, dur, o = {}) {
  const lights = o.lights ?? 1;
  const win = [600, 400, 420, 420];
  const rn = rain(p, "rain", [560, 300, 480, 560], 46, dur, { op: o.dawn ? 0.35 : 0.45 });
  const [hh, mm] = o.time || [9, 14];
  const ha = (hh % 12) * 30 + mm * 0.5, ma = mm * 6;
  const svg = `
  <rect width="1920" height="2100" fill="${WALL}"/>
  <g id="${p}-cam">
    <rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}" fill="url(#${p}-${o.dawn ? "dawn" : "night"})"/>
    <clipPath id="${p}-wclip"><rect x="${win[0]}" y="${win[1]}" width="${win[2]}" height="${win[3]}"/></clipPath>
    <g clip-path="url(#${p}-wclip)">${rn.svg}<circle cx="980" cy="800" r="160" fill="url(#${p}-warm)" opacity="${o.dawn ? 0 : 0.5}"/></g>
    <path d="M${win[0]} ${win[1]} h${win[2]} v${win[3]} h-${win[2]} Z M${win[0] + win[2] / 2} ${win[1]} v${win[3]} M${win[0]} ${win[1] + win[3] / 2} h${win[2]}" fill="none" stroke="#07090b" stroke-width="16"/>
    <rect x="${win[0] - 24}" y="${win[1] + win[3]}" width="${win[2] + 48}" height="18" fill="#1d2228"/>
    <!-- fridge (wide cut only) and upper cabinets -->
    <rect x="90" y="330" width="330" height="710" rx="10" fill="#1a1f26"/><rect x="380" y="560" width="10" height="160" rx="5" fill="#2e353f"/><path d="M90 610 h330" stroke="#0e1114" stroke-width="5"/>
    <rect x="1560" y="360" width="330" height="300" fill="#191d24"/><path d="M1725 360 v300" stroke="#0e1114" stroke-width="5"/>
    <!-- wall clock -->
    <g id="${p}-clock"><circle cx="1335" cy="545" r="64" fill="#1e232a" stroke="#0a0c0f" stroke-width="8"/>
      <path id="${p}-hh" d="M1335 545 L1335 507" stroke="${PALE}" stroke-width="7" stroke-linecap="round" transform="rotate(${f(ha)} 1335 545)"/>
      <path id="${p}-mh" d="M1335 545 L1335 493" stroke="${PALE}" stroke-width="4" stroke-linecap="round" transform="rotate(${f(ma)} 1335 545)"/></g>
    <!-- pendant lamp -->
    <path d="M1180 0 V 380" stroke="#07090b" stroke-width="4"/>
    <circle id="${p}-lampglow" cx="1180" cy="450" r="560" fill="url(#${p}-warm)" opacity="${lights}"/>
    <path id="${p}-cone" d="M1135 440 L 1225 440 L 1420 1040 L 940 1040 Z" fill="${WARM}" opacity="${0.06 * lights}"/>
    <path d="M1120 440 L 1150 380 L 1210 380 L 1240 440 Z" fill="#07090b"/>
    <ellipse id="${p}-bulb" cx="1180" cy="440" rx="58" ry="8" fill="${WARM}" opacity="${lights}"/>
    ${o.nora === false ? "" : nora(p, 820, 1040)}
    ${o.sam ? sam(p, 1085, 1040) : ""}
    <!-- counter -->
    <rect x="-50" y="1040" width="2020" height="36" fill="#2c333c"/><path d="M-50 1041 h2020" stroke="#4a535e" stroke-width="3"/>
    <rect x="-50" y="1076" width="2020" height="1100" fill="#12161b"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${120 + i * 240} 1100 v 500" stroke="#0a0c0f" stroke-width="5"/><rect x="${150 + i * 240}" y="1130" width="60" height="8" rx="4" fill="#2a3139"/>`).join("")}
    <!-- microwave with its clock -->
    <rect x="470" y="900" width="200" height="140" rx="8" fill="#1b2027"/><rect x="484" y="914" width="130" height="112" rx="4" fill="#0b0e12"/>
    <text id="${p}-micro" x="644" y="945" font-family="JetBrains Mono" font-size="20" font-weight="700" fill="#7dffb0" text-anchor="middle" opacity="0.85">${o.micro || "9:14"}</text>
    <!-- mug -->
    <path d="M985 990 h44 v50 h-44 Z" fill="#20262d"/><path d="M1029 1002 c18 0 18 26 0 26" fill="none" stroke="#20262d" stroke-width="7"/>
    ${puck(p, 1300, 1040, o.ring || CYAN)}
  </g>
  <rect id="${p}-dim" width="1920" height="2100" fill="#000" opacity="${o.dim ?? (lights ? 0 : 0.42)}"/>`;
  const js = rn.js + (o.nora === false ? "" : `tl.fromTo("#${p}-nora", { y: 0 }, { y: -4, duration: 2.2, yoyo: true, repeat: ${2 * Math.max(1, Math.floor(dur / 4.4)) - 1}, ease: "sine.inOut" }, 0);\n`);
  return { svg, js };
}

// the hallway, looking at the front door
function door(p, dur, o = {}) {
  const svg = `
  <rect width="1920" height="2100" fill="${WALL}"/>
  <g id="${p}-cam">
    <rect x="0" y="1240" width="1920" height="900" fill="#0e1114"/><ellipse cx="960" cy="1330" rx="420" ry="60" fill="#191c22"/>
    <circle id="${p}-porch" cx="960" cy="600" r="420" fill="url(#${p}-cold)" opacity="0.5"/>
    <rect x="720" y="370" width="480" height="880" fill="#0a0c0f"/>
    <rect x="740" y="390" width="440" height="850" fill="#1c2128"/>
    <rect x="780" y="820" width="360" height="380" fill="none" stroke="#14181d" stroke-width="10"/>
    <rect x="860" y="440" width="200" height="320" fill="url(#${p}-glass)"/>
    <g filter="url(#${p}-frost)"><rect x="860" y="440" width="200" height="320" fill="#6f879c" opacity="0.25"/></g>
    <g id="${p}-shadow" opacity="0"><g filter="url(#${p}-blur)"><circle cx="955" cy="560" r="44" fill="#06080a"/><path d="M870 760 C 880 660 910 630 955 625 C 1000 630 1030 660 1040 760 Z" fill="#06080a"/></g></g>
    <path d="M860 440 h200 v320 h-200 Z M960 440 v320" fill="none" stroke="#0a0c0f" stroke-width="10"/>
    <circle cx="1140" cy="860" r="17" fill="#8a8f96"/><rect x="1128" y="770" width="24" height="34" rx="6" fill="#5d636b"/>
    <circle id="${p}-bell" cx="1240" cy="740" r="9" fill="${WARM}" opacity="0.35"/>
    <!-- coats -->
    <path d="M520 470 h150" stroke="#0a0c0f" stroke-width="8"/><path d="M540 470 C 500 620 510 820 540 960 L 620 960 C 640 820 640 620 600 470 Z" fill="#101318"/>
    <!-- side table with Halo -->
    <rect x="1250" y="1000" width="170" height="16" fill="#262c34"/><path d="M1265 1016 V 1240 M1405 1016 V 1240" stroke="#262c34" stroke-width="10"/>
    ${puck(p, 1335, 1000, o.ring || CYAN, 0.9)}
  </g>
  <rect id="${p}-red" width="1920" height="2100" fill="${RED}" opacity="0" style="mix-blend-mode:multiply"/>`;
  return { svg, js: "" };
}

// the open front door from inside: rain, a street lamp, a parcel on the mat
function porch(p, dur) {
  const rn = rain(p, "prain", [560, 260, 800, 1100], 120, dur, { color: "#b9c8d8", op: 0.55, per: 0.75 });
  const svg = `
  <rect width="1920" height="2100" fill="#08090b"/>
  <g id="${p}-cam"><g transform="translate(0 -130)">
    <clipPath id="${p}-oclip"><rect x="640" y="300" width="640" height="1000"/></clipPath>
    <g clip-path="url(#${p}-oclip)">
      <rect x="600" y="260" width="720" height="1100" fill="url(#${p}-night)"/>
      <path d="M600 940 L 1320 900 V 1320 H 600 Z" fill="#0f151b"/>
      <path d="M1180 360 V 940" stroke="#05070a" stroke-width="12"/><path d="M1180 362 h-60" stroke="#05070a" stroke-width="10"/>
      <circle cx="1118" cy="378" r="230" fill="url(#${p}-warm)"/>
      <path d="M1100 380 L 1000 940 L 1260 940 L 1136 380 Z" fill="${WARM}" opacity="0.08"/>
      ${rn.svg}
      <path d="M640 1150 H 1280 V 1300 H 640 Z" fill="#14191f"/><path d="M640 1152 H 1280" stroke="#3a4652" stroke-width="3"/>
      <ellipse cx="960" cy="1150" rx="260" ry="26" fill="#1d1a16"/>
      <!-- parcel -->
      <g id="${p}-parcel">
        <path d="M850 1050 L 1070 1050 L 1070 1150 L 850 1150 Z" fill="#6b5640"/>
        <path d="M850 1050 L 900 1020 L 1110 1020 L 1070 1050 Z" fill="#84694d"/><path d="M1070 1050 L 1110 1020 L 1110 1118 L 1070 1150 Z" fill="#4f3f2e"/>
        <path d="M960 1050 V 1150 M875 1035 L 1090 1035" stroke="#d8cdb8" stroke-width="5"/>
        <g transform="rotate(-4 960 1100)"><rect x="880" y="1070" width="150" height="58" fill="#e9e4d8"/>
        <text x="955" y="1113" font-family="Caveat" font-weight="600" font-size="40" fill="#1b2230" text-anchor="middle">Nora</text></g>
      </g>
    </g>
    <path d="M640 300 h640 v1000 h-640 Z" fill="none" stroke="#050607" stroke-width="40"/>
    <path d="M640 1300 L 440 2230 L 1480 2230 L 1280 1300 Z" fill="url(#${p}-spill)" opacity="0.5"/>
  </g></g>`;
  return { svg, js: rn.js };
}

// close-up of a handwritten note; lines write on (clip rects grow) from `at`
function note(p, lines, at, per = 1.1, { sign = true, written = false } = {}) {
  const ys = lines.map((_, i) => 700 + i * 150);
  let clips = "", text = "", js = "";
  lines.forEach((ln, i) => {
    clips += `<clipPath id="${p}-nc${i}"><rect id="${p}-ncr${i}" x="560" y="${ys[i] - 120}" width="0" height="170"/></clipPath>`;
    text += `<text clip-path="url(#${p}-nc${i})" x="960" y="${ys[i]}" font-family="Caveat" font-weight="600" font-size="118" fill="#151a26" text-anchor="middle">${ln}</text>`;
    if (written) js += `tl.set("#${p}-ncr${i}", { attr: { width: 820 } }, 0);\n`;
    else js += `tl.fromTo("#${p}-ncr${i}", { attr: { width: 0 } }, { attr: { width: 820 }, duration: ${per}, ease: "power1.inOut" }, ${f(at + i * (per + 0.15))});\n`;
  });
  const r = rng(5);
  let grain = "";
  for (let i = 0; i < 16; i++) grain += `<path d="M-50 ${f(330 + i * 95 + r() * 40)} C 600 ${f(300 + i * 95 + r() * 60)} 1300 ${f(360 + i * 95 + r() * 60)} 1970 ${f(320 + i * 95 + r() * 40)}" stroke="#241d17" stroke-width="${f(2 + r() * 4)}" fill="none"/>`;
  const sig = sign ? `<text id="${p}-sig" x="1250" y="${ys[ys.length - 1] + 120}" font-family="Caveat" font-weight="600" font-size="64" fill="#151a26" text-anchor="end" opacity="0">— N.</text>` : "";
  if (sign) js += `tl.fromTo("#${p}-sig", { opacity: 0 }, { opacity: 0.9, duration: 0.5 }, ${f(at + lines.length * (per + 0.15))});\n`;
  return {
    svg: `<rect width="1920" height="2100" fill="#17130f"/><g id="${p}-cam">${grain}
      <defs>${clips}</defs>
      <g transform="translate(96 7) scale(0.9)"><g transform="rotate(-3 960 780)">
        <rect x="548" y="488" width="824" height="640" fill="#000" opacity="0.45" filter="url(#${p}-blur)"/>
        <rect x="540" y="470" width="840" height="640" fill="#e9e4d8"/>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M560 ${560 + i * 96} H 1360" stroke="#9fb4c9" stroke-opacity="0.35" stroke-width="3"/>`).join("")}
        <path d="M640 470 V 1110" stroke="${RED}" stroke-opacity="0.3" stroke-width="3"/>
        ${text}${sig}
      </g></g>
      <circle cx="960" cy="640" r="700" fill="url(#${p}-warm)" opacity="0.5"/></g>`,
    js,
  };
}

// a polaroid of the kitchen, seen from where Nora stands, stamped with tomorrow's date
function photo(p, stampAt) {
  return {
    svg: `<rect width="1920" height="2100" fill="#17130f"/><g id="${p}-cam">
      <circle cx="960" cy="700" r="760" fill="url(#${p}-warm)" opacity="0.4"/>
      <g transform="translate(144 63) scale(0.85)"><g transform="rotate(4 960 760)">
        <rect x="652" y="440" width="640" height="720" fill="#000" opacity="0.5" filter="url(#${p}-blur)"/>
        <rect x="640" y="420" width="640" height="720" fill="#ecebe6"/>
        <clipPath id="${p}-pclip"><rect x="680" y="460" width="560" height="540"/></clipPath>
        <g clip-path="url(#${p}-pclip)" filter="url(#${p}-mono)">
          <rect x="680" y="460" width="560" height="540" fill="#20262d"/>
          <rect x="760" y="520" width="200" height="200" fill="#3d4b59"/><path d="M760 520 h200 v200 h-200 Z M860 520 v200 M760 620 h200" fill="none" stroke="#111" stroke-width="8"/>
          <circle cx="1110" cy="560" r="160" fill="#c9b48a" opacity="0.35"/>
          <rect x="660" y="850" width="600" height="20" fill="#4a535e"/><rect x="660" y="870" width="600" height="200" fill="#191d22"/>
          <path d="M1150 830 h50 v20 h-50 Z" fill="#111"/><ellipse cx="1175" cy="830" rx="26" ry="6" fill="#9adbe0"/>
          <path d="M840 850 C 840 800 860 770 890 762 L 900 745 L 920 745 L 930 762 C 960 770 980 800 980 850 Z" fill="#0b0c0e"/><circle cx="910" cy="715" r="28" fill="#0b0c0e"/>
        </g>
        <text id="${p}-stamp" x="1220" y="985" font-family="JetBrains Mono" font-weight="700" font-size="34" fill="#ff8a3c" text-anchor="end" opacity="0" filter="url(#${p}-glow)">DEC 15</text>
      </g></g></g>`,
    js: `tl.fromTo("#${p}-stamp", { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power2.out" }, ${f(stampAt)});\n`,
  };
}

// Halo seen from above: a big ring with a voice meter. o: { color, plan }
function haloClose(p, dur, pieces, o = {}) {
  const c = o.color || CYAN;
  const bars = [0.35, 0.6, 0.85, 1, 0.75, 1, 0.85, 0.6, 0.35];
  let svg = `<rect width="1920" height="2100" fill="#0a0c0f"/><g id="${p}-cam">
    <circle cx="960" cy="740" r="520" fill="url(#${p}-${c === RED ? "redg" : "cyan"})" id="${p}-aura" opacity="0.7"/>
    <circle cx="960" cy="740" r="300" fill="#0d1014" stroke="#1d232b" stroke-width="10"/>
    <circle id="${p}-ring" cx="960" cy="740" r="262" fill="none" stroke="${c}" stroke-width="14" filter="url(#${p}-glow)"/>
    <circle id="${p}-ringT" cx="960" cy="740" r="262" fill="none" stroke="${WARM}" stroke-width="14" filter="url(#${p}-glow)" opacity="0"/>`;
  let js = "";
  bars.forEach((h, i) => {
    const x = 960 + (i - 4) * 42;
    svg += `<rect id="${p}-b${i}" x="${x - 12}" y="${740 - 110 * h}" width="24" height="${f(220 * h)}" rx="12" fill="${c}" opacity="0.9"/>`;
    js += `tl.set("#${p}-b${i}", { scaleY: 0.12, transformOrigin: "50% 50%" }, 0);\n`;
  });
  svg += `</g>`;
  // the meter dances on the speakers who live inside the device
  pieces.filter((pc) => ["halo", "tape"].includes(pc.who)).forEach((pc, k) => {
    bars.forEach((h, i) => {
      const d = 0.09 + ((i * 7 + k * 3) % 5) * 0.02, n = Math.max(1, Math.floor((pc.end - pc.start) / (2 * d)));
      js += `tl.fromTo("#${p}-b${i}", { scaleY: 0.12 }, { scaleY: ${f(0.45 + 0.55 * ((i * 5 + k) % 4) / 3)}, duration: ${f(d * 1000) / 1000}, yoyo: true, repeat: ${2 * n - 1}, ease: "sine.inOut", transformOrigin: "50% 50%" }, ${f(pc.start)});\n`;
    });
    if (pc.who === "tape") js += `tl.fromTo("#${p}-ringT", { opacity: 0 }, { opacity: 1, duration: 0.3 }, ${f(pc.start)});\ntl.to("#${p}-ringT", { opacity: 0, duration: 0.3 }, ${f(pc.end)});\n`;
  });
  if (o.plan) {
    svg += `<g id="${p}-plan" opacity="0"><text x="960" y="392" font-family="JetBrains Mono" font-weight="700" font-size="34" fill="${PALE}" text-anchor="middle" letter-spacing="3">PLAN: REMEMBRANCE BASIC</text>
      <text x="960" y="444" font-family="JetBrains Mono" font-weight="700" font-size="34" fill="${RED}" text-anchor="middle" letter-spacing="3">ENDS TONIGHT 00:00</text></g>`;
    js += `tl.fromTo("#${p}-plan", { opacity: 0 }, { opacity: 1, duration: 0.6 }, ${f(o.plan)});\n`;
  }
  return { svg, js };
}

// a wall of clocks, all wrong. o.spin: [[t, speed]] for runaway hands; o.stop: time they freeze
const CLOCKS = [
  [720, 620, 150, 9, 14], [1230, 560, 110, 11, 52], [1060, 900, 92, 3, 7], [610, 990, 80, 6, 40], [1330, 1010, 70, 1, 25],
];
function clocks(p, dur, o = {}) {
  let svg = `<rect width="1920" height="2100" fill="${WALL}"/><g id="${p}-cam">
    <circle cx="960" cy="760" r="760" fill="url(#${p}-cold)" opacity="0.18"/>`;
  let js = "";
  CLOCKS.forEach(([x, y, r, hh, mm], i) => {
    const ha = (hh % 12) * 30 + mm * 0.5, ma = mm * 6;
    svg += `<circle cx="${x + 10}" cy="${y + 14}" r="${r}" fill="#000" opacity="0.5" filter="url(#${p}-blur)"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="#cfd3d9" stroke="#0a0c0f" stroke-width="${f(r * 0.09)}"/>
      ${[...Array(12)].map((_, k) => { const a = (k * Math.PI) / 6; return `<path d="M${f(x + Math.sin(a) * r * 0.8)} ${f(y - Math.cos(a) * r * 0.8)} L${f(x + Math.sin(a) * r * 0.9)} ${f(y - Math.cos(a) * r * 0.9)}" stroke="#1a1e24" stroke-width="${f(r * 0.04)}"/>`; }).join("")}
      <g id="${p}-h${i}"><path d="M${x} ${y} L${x} ${f(y - r * 0.5)}" stroke="#111" stroke-width="${f(r * 0.07)}" stroke-linecap="round"/></g>
      <g id="${p}-m${i}"><path d="M${x} ${y} L${x} ${f(y - r * 0.76)}" stroke="#111" stroke-width="${f(r * 0.045)}" stroke-linecap="round"/></g>
      <circle cx="${x}" cy="${y}" r="${f(r * 0.06)}" fill="${RED}"/>`;
    js += `tl.set("#${p}-h${i}", { rotation: ${f(ha)}, svgOrigin: "${x} ${y}" }, 0);\ntl.set("#${p}-m${i}", { rotation: ${f(ma)}, svgOrigin: "${x} ${y}" }, 0);\n`;
    // ordinary ticking until the runaway (or the end), then faster and faster: absolute angles, back to back
    const T = (x) => Math.round(x * 1000) / 1000;
    const tickEnd = T(o.spin ? o.spin[0][0] : dur);
    const steps = Math.floor(tickEnd / 1.0);
    let m = ma, h = ha;
    if (steps > 0) {
      js += `tl.fromTo("#${p}-m${i}", { rotation: ${f(m)} }, { rotation: ${f(m + 6 * steps)}, duration: ${tickEnd}, ease: "steps(${steps})", svgOrigin: "${x} ${y}" }, 0);\n`;
      m += 6 * steps;
    }
    (o.spin || []).forEach(([t0, turns], k) => {
      const a0 = T(t0), a1 = T(k + 1 < o.spin.length ? o.spin[k + 1][0] : o.stop ?? dur);
      const dm = 360 * turns * (a1 - a0) * (0.8 + i * 0.1), dh = dm / 12;
      js += `tl.fromTo("#${p}-m${i}", { rotation: ${f(m)} }, { rotation: ${f(m + dm)}, duration: ${T(a1 - a0)}, ease: "none", svgOrigin: "${x} ${y}", immediateRender: false }, ${a0});\n`;
      js += `tl.fromTo("#${p}-h${i}", { rotation: ${f(h)} }, { rotation: ${f(h + dh)}, duration: ${T(a1 - a0)}, ease: "none", svgOrigin: "${x} ${y}", immediateRender: false }, ${a0});\n`;
      m += dm; h += dh;
    });
  });
  svg += `<rect x="1190" y="700" width="210" height="96" rx="10" fill="#0b0e12" stroke="#22282f" stroke-width="6"/>
    <text id="${p}-dig" x="1295" y="768" font-family="JetBrains Mono" font-weight="700" font-size="54" fill="#7dffb0" text-anchor="middle">4:31</text>`;
  (o.delays || []).forEach(([t, label], k) => {
    svg += `<g id="${p}-dl${k}" opacity="0"><rect x="560" y="430" width="800" height="120" rx="14" fill="#0b0e12" opacity="0.9"/><text x="960" y="512" font-family="JetBrains Mono" font-weight="700" font-size="60" fill="${RED}" text-anchor="middle" letter-spacing="4">${label}</text></g>`;
    js += `tl.fromTo("#${p}-dl${k}", { opacity: 0 }, { opacity: 1, duration: 0.12 }, ${f(t)});\n`;
    const next = o.delays[k + 1];
    js += `tl.to("#${p}-dl${k}", { opacity: 0, duration: 0.1 }, ${f(next ? next[0] - 0.12 : dur - 0.2)});\n`;
  });
  svg += `</g>`;
  return { svg, js };
}

// darkness: the door is a ghost, a line of light under it, a key glinting in the lock
function dark(p, keyAt) {
  return {
    svg: `<rect width="1920" height="2100" fill="#030405"/><g id="${p}-cam">
      <rect x="740" y="390" width="440" height="850" fill="#07090b" stroke="#0d1013" stroke-width="6"/>
      <rect id="${p}-under" x="740" y="1238" width="440" height="6" fill="#dfe9f5" opacity="0.15"/>
      <ellipse id="${p}-underglow" cx="960" cy="1250" rx="360" ry="40" fill="url(#${p}-cold)" opacity="0"/>
      <g id="${p}-key" opacity="0"><rect x="1128" y="770" width="24" height="34" rx="6" fill="#1a1d21"/><circle cx="1140" cy="787" r="5" fill="#dfe9f5" filter="url(#${p}-glow)"/></g>
    </g>`,
    js: `tl.fromTo("#${p}-key", { opacity: 0 }, { opacity: 1, duration: 0.15 }, ${f(keyAt)});\n` +
      `tl.fromTo("#${p}-underglow", { opacity: 0 }, { opacity: 0.8, duration: 0.6 }, ${f(keyAt + 0.2)});\n` +
      `tl.fromTo("#${p}-under", { opacity: 0.15 }, { opacity: 0.9, duration: 0.6 }, ${f(keyAt + 0.2)});\n`,
  };
}

// the door open on a white morning; Sam stands in it; Nora's head in the foreground
function doorway(p, dur) {
  const r = rng(77);
  let motes = "", js = "";
  for (let i = 0; i < 18; i++) {
    const x = 780 + r() * 360, y = 420 + r() * 780;
    motes += `<circle id="${p}-mo${i}" cx="${f(x)}" cy="${f(y)}" r="${f(2 + r() * 3)}" fill="#fff" opacity="${f(0.2 + r() * 0.4)}"/>`;
    js += `tl.fromTo("#${p}-mo${i}", { x: 0, y: 0 }, { x: ${f(r() * 40 - 20)}, y: ${f(-20 - r() * 40)}, duration: ${f(dur)}, ease: "none" }, 0);\n`;
  }
  return {
    svg: `<rect width="1920" height="2100" fill="#0c0e11"/><g id="${p}-cam">
      <rect x="0" y="1240" width="1920" height="900" fill="#0a0c0e"/>
      <circle cx="960" cy="760" r="760" fill="url(#${p}-cold)" opacity="0.75"/>
      <rect x="740" y="390" width="440" height="850" fill="#eef3f8" filter="url(#${p}-glow)"/>
      <path d="M740 1240 L 520 2100 L 1400 2100 L 1180 1240 Z" fill="url(#${p}-spill)"/>
      ${motes}
      <path d="M900 1240 L 860 2100 L 1080 2100 L 1020 1240 Z" fill="#050608" opacity="0.7"/>
      ${sam(p, 960, 1240, "sam", 1.55)}
      <g id="${p}-nhead"><circle cx="560" cy="1060" r="150" fill="${INKD}"/><path d="M380 1500 C 390 1260 450 1190 560 1180 C 670 1190 730 1260 740 1500 Z" fill="${INKD}"/><circle cx="620" cy="900" r="70" fill="${INKD}"/></g>
    </g>`,
    js,
  };
}

// ---------- cards ----------
const typeT = (id, x, y, size, fill, text, o = {}) =>
  `<text id="${id}" x="${x}" y="${y}" font-family="${o.font || "Special Elite"}" font-size="${size}" fill="${fill}" text-anchor="middle" letter-spacing="${o.ls ?? 6}" opacity="0"${o.weight ? ` font-weight="${o.weight}"` : ""}>${text}</text>`;

function card(p, dur, lines, { stat = 0 } = {}) {
  // lines: [{ text, size, fill, y, at, font, ls }]
  let svg = `<rect width="1920" height="2100" fill="${BG}"/>`, js = "";
  lines.forEach((l, i) => {
    svg += typeT(`${p}-l${i}`, 960, l.y, l.size, l.fill || PALE, l.text, l);
    js += `tl.fromTo("#${p}-l${i}", { opacity: 0 }, { opacity: 1, duration: ${l.fade ?? 0.08}, ease: "none" }, ${f(l.at ?? 0.1 + i * 0.35)});\n`;
  });
  if (stat) {
    svg += `<rect id="${p}-stat" width="1920" height="2100" filter="url(#${p}-static)" opacity="0"/>`;
    js += `tl.fromTo("#${p}-stat", { opacity: 0.55 }, { opacity: 0, duration: ${stat}, ease: "power2.out" }, 0);\n` + boil(`#${p}-st`, Math.min(dur, stat + 0.2), 24, 5);
  }
  return { svg, js };
}

// a burst of static at t (for the cliffhanger cut)
const staticBurst = (p, t, len = 0.35) => ({
  svg: `<rect id="${p}-sb" width="1920" height="2100" filter="url(#${p}-static)" opacity="0"/>`,
  js: `tl.set("#${p}-sb", { opacity: 0 }, 0);\ntl.set("#${p}-sb", { opacity: 0.7 }, ${f(t)});\ntl.set("#${p}-sb", { opacity: 0.25 }, ${f(t + len / 3)});\ntl.set("#${p}-sb", { opacity: 0.6 }, ${f(t + (2 * len) / 3)});\ntl.set("#${p}-sb", { opacity: 0 }, ${f(t + len)});\n` + boil(`#${p}-st`, t + len + 0.1, 24, 5).split("\n").filter((l) => { const m = l.match(/, ([\d.]+)\);$/); return m && Number(m[1]) >= t; }).join("\n") + "\n",
});

// compose: art pieces + finish
const compose = (p, dur, ...parts) => {
  const fin = finish(p, dur);
  return { svg: parts.map((x) => x.svg).join("") + fin.svg, js: parts.map((x) => x.js).join("") + fin.js };
};

// ---------- the story ----------
// part: which part a scene belongs to. role: "recap" (parts only), "cliff" (hard cut after).
const PARTS = [
  { n: 1, name: "The Echo" },
  { n: 2, name: "The Visitor" },
  { n: 3, name: "The Message" },
  { n: 4, name: "The Catch-Up" },
];
const WORD = ["", "ONE", "TWO", "THREE", "FOUR"];

const STORY = [
  // ===== PART 1: THE ECHO =====
  {
    part: 1, id: "p1a",
    say: [N("This is Nora Hale.", 0.4), N("She lives alone, works from home, and most days, she talks to exactly one other voice.")],
    draw: ({ p, dur }) => compose(p, dur, kitchen(p, dur), { svg: "", js: push(p, dur, 820, 760, 1.08) }),
  },
  {
    part: 1, id: "p1b",
    say: [N("Its name is Halo.", 0.35), N("It's very good at its job.", 0.6), N("Lately, it's been a little too good.")],
    draw: ({ p, dur, at }) => compose(p, dur, kitchen(p, dur), {
      svg: "",
      js: push(p, dur, 1300, 1000, 1.22) + `tl.fromTo("#${p}-ringglow", { opacity: 0.8 }, { opacity: 1, duration: 0.4, yoyo: true, repeat: 1 }, ${at("Halo")});\n`,
    }),
  },
  {
    part: 1, id: "p1c",
    say: [NO("Halo, what's the weather going to—", 0.02), H("Light rain. Nine degrees.", 0.7), NO("I hadn't finished.", 0.35), H("Sorry, Nora.")],
    draw: ({ p, dur, pieces }) => compose(p, dur, kitchen(p, dur), { svg: "", js: push(p, dur, 1000, 800, 1.05) + pulses(p, pieces, ["halo"], `#${p}-ring`, "strokeWidth", 5, 9) }),
    sfx: [{ file: "ping.mp3", word: "Light", offset: -0.15, volume: 0.12, dur: 0.8 }],
  },
  {
    part: 1, id: "p1d",
    say: [NO("Turn off the—", 0.02), H("Done.", 0.9), NO("I didn't say which light.", 0.45), H("You were going to.")],
    draw: ({ p, dur, pieces, at }) => compose(p, dur, kitchen(p, dur), {
      svg: "",
      js: push(p, dur, 1000, 800, 1.05) + pulses(p, pieces, ["halo"], `#${p}-ring`, "strokeWidth", 5, 9) +
        `tl.to(["#${p}-lampglow", "#${p}-bulb"], { opacity: 0, duration: 0.08 }, ${f(at("Done") + 0.05)});\n` +
        `tl.to("#${p}-cone", { opacity: 0, duration: 0.08 }, ${f(at("Done") + 0.05)});\n` +
        `tl.to("#${p}-dim", { opacity: 0.42, duration: 0.08 }, ${f(at("Done") + 0.05)});\n`,
    }),
    sfx: [{ file: "click.mp3", word: "Done", offset: 0.05, volume: 0.35 }],
  },
  {
    part: 1, id: "p1e",
    say: [N("That night, Nora thought of a question.", 0.35), N("She didn't say it out loud.", 0.3), N("She didn't need to.", 0.9), H("No, Nora. There's nobody else in the house.")],
    draw: ({ p, dur, pieces }) => compose(p, dur, kitchen(p, dur, { lights: 0, time: [2, 47], micro: "2:47" }), {
      svg: "", js: push(p, dur, 820, 700, 1.14) + pulses(p, pieces, ["halo"], `#${p}-ring`, "strokeWidth", 5, 9),
    }),
  },
  {
    part: 1, id: "p1f", role: "cliff", hold: 2.4,
    say: [H("Nora.", 1.1), H("Don't open the door.")],
    draw: ({ p, dur, pieces, at }) => {
      const bell = at("door") + 0.9;
      return compose(p, dur, door(p, dur), {
        svg: "",
        js: push(p, dur, 960, 640, 1.12) + pulses(p, pieces, ["halo"], `#${p}-ring`, "strokeWidth", 4.5, 8) +
          `tl.to("#${p}-ring", { stroke: "${RED}", duration: 0.2 }, ${f(at("Don't"))});\n` +
          `tl.to("#${p}-red", { opacity: 0.35, duration: 0.3 }, ${f(at("Don't"))});\n` +
          `tl.fromTo("#${p}-bell", { opacity: 0.35 }, { opacity: 1, duration: 0.1 }, ${f(bell)});\n` +
          `tl.fromTo("#${p}-shadow", { opacity: 0 }, { opacity: 1, duration: 0.25 }, ${f(bell)});\n` +
          `tl.fromTo("#${p}-shadow", { scale: 1 }, { scale: 1.12, svgOrigin: "960 760", duration: ${f(dur - bell)}, ease: "sine.in" }, ${f(bell)});\n` +
          `tl.to("#${p}-bell", { opacity: 0.4, duration: 0.25, yoyo: true, repeat: 3 }, ${f(bell + 0.4)});\n`,
      });
    },
    sfx: [{ file: "chime.mp3", word: "door", offset: 0.9, volume: 0.4, dur: 1.9, fadeOut: 0.5 }],
  },

  // ===== PART 2: THE VISITOR =====
  {
    part: 2, id: "p2r", role: "recap",
    say: [N("Previously.", 0.35), N("Nora's assistant began answering before she asked.", 0.3), N("Then it told her not to open the door.")],
    draw: ({ p, dur }) => recap(p, dur, door(p, dur, { ring: RED })),
  },
  {
    part: 2, id: "p2a",
    say: [N("Of course, she opened it.", 0.5), N("No one.", 0.3), N("Just rain, and a parcel, addressed in handwriting she knew better than anyone's.", 0.6), NO("That's my writing.")],
    draw: ({ p, dur }) => compose(p, dur, porch(p, dur), { svg: "", js: push(p, dur, 960, 960, 1.3) }),
  },
  {
    part: 2, id: "p2b",
    say: [N("Inside was a note.", 0.7), NO("Stop asking it questions.")],
    draw: ({ p, dur, at }) => compose(p, dur, note(p, ["Stop asking", "it questions."], at("Stop") - 0.3, 0.8), { svg: "", js: push(p, dur, 960, 780, 1.06) }),
  },
  {
    part: 2, id: "p2c",
    say: [N("And a photograph of her kitchen, taken from exactly where she was standing.", 0.5), N("The date stamped on it was tomorrow.")],
    draw: ({ p, dur, at }) => compose(p, dur, photo(p, at("tomorrow")), { svg: "", js: push(p, dur, 1100, 860, 1.18) }),
  },
  {
    part: 2, id: "p2d",
    say: [NO("Halo, who left this?", 0.7), H("I can't tell you that.", 0.25), H("Yet.", 0.6), NO("Yet?")],
    draw: ({ p, dur, pieces }) => compose(p, dur, kitchen(p, dur, { lights: 0, dim: 0.3 }), { svg: "", js: push(p, dur, 1080, 860, 1.1) + pulses(p, pieces, ["halo"], `#${p}-ring`, "strokeWidth", 5, 9) }),
  },
  {
    part: 2, id: "p2e", role: "cliff", hold: 1.6,
    say: [H("Nora, you have one new message.", 0.5), NO("From who?", 1.3), H("From you.")],
    draw: ({ p, dur, pieces, at }) => {
      const sb = staticBurst(p, at("you", 1) + 0.75, 0.4);
      return compose(p, dur, haloClose(p, dur, pieces), sb, { svg: "", js: push(p, dur, 960, 740, 1.12) });
    },
    sfx: [
      { file: "notification.mp3", word: "message", offset: 0.3, volume: 0.25, dur: 1.4, fadeOut: 0.4 },
      { file: "glitch-1.mp3", word: "you", nth: 1, offset: 0.75, volume: 0.3, dur: 0.9, fadeOut: 0.3 },
    ],
  },

  // ===== PART 3: THE MESSAGE =====
  {
    part: 3, id: "p3r", role: "recap",
    say: [N("Previously.", 0.35), N("A parcel in her own handwriting.", 0.25), N("A photo from tomorrow.", 0.25), N("And a message, from herself.")],
    draw: ({ p, dur }) => recap(p, dur, note(p, ["Stop asking", "it questions."], 0, 0.1, { sign: false, written: true })),
  },
  {
    part: 3, id: "p3a",
    say: [H("Playing message.", 0.7), T("Nora, it's me. Please, just listen.", 0.45), T("Halo isn't early.", 0.6), T("You're late.")],
    draw: ({ p, dur, pieces }) => compose(p, dur, haloClose(p, dur, pieces), { svg: "", js: push(p, dur, 960, 740, 1.1) }),
    sfx: [{ file: "click-soft.mp3", word: "message", offset: 0.5, volume: 0.3 }],
  },
  {
    part: 3, id: "p3b",
    say: [T("Everything you hear has already happened. You're only catching up.", 0.6), T("Look at the clocks.")],
    draw: ({ p, dur, pieces }) => compose(p, dur, haloClose(p, dur, pieces), { svg: "", js: push(p, dur, 960, 740, 1.14) }),
  },
  {
    part: 3, id: "p3c",
    say: [N("Every clock in the house showed a different time.", 0.4), N("And each one was later than the last.")],
    draw: ({ p, dur }) => compose(p, dur, clocks(p, dur), { svg: "", js: push(p, dur, 960, 780, 1.08) }),
    sfx: [{ file: "key-press.mp3", at: 1.0, volume: 0.12 }, { file: "key-press.mp3", at: 2.0, volume: 0.12 }, { file: "key-press.mp3", at: 3.0, volume: 0.12 }],
  },
  {
    part: 3, id: "p3d",
    say: [NO("Halo. How far behind am I?", 0.6), H("Current delay.", 0.4), H("Four hours.", 0.5), H("Nine days.", 0.5), H("Two years.")],
    hold: 1.2,
    draw: ({ p, dur, at }) => compose(p, dur, clocks(p, dur, {
      spin: [[at("Four"), 0.5], [at("Nine"), 1.6], [at("years") - 0.3, 4]],
      stop: dur,
      delays: [[at("Four"), "+04:00:00"], [at("Nine"), "+9 DAYS"], [at("Two", 0), "+2 YEARS"]],
    }), { svg: "", js: push(p, dur, 960, 760, 1.12) }),
    sfx: [{ file: "riser.mp3", word: "Four", volume: 0.18, dur: 4.5, fadeOut: 0.5 }],
  },
  {
    part: 3, id: "p3e", role: "cliff", hold: 1.4,
    say: [N("Then every clock stopped.", 0.7), N("The lights went out.", 0.9), N("And somewhere in the dark, a key turned in her front door.", 0.9), NO("Who's there?", null, { af: WHISPER_AF, speed: 0.9 })],
    draw: ({ p, dur, at }) => compose(p, dur, dark(p, at("turned")), { svg: "", js: push(p, dur, 1100, 800, 1.15) }),
    sfx: [
      { file: "impact-bass-2.mp3", word: "out", volume: 0.3, dur: 1.8, fadeOut: 0.5 },
      { file: "click.mp3", word: "turned", volume: 0.6 },
      { file: "click.mp3", word: "turned", offset: 0.22, volume: 0.45 },
    ],
  },

  // ===== PART 4: THE CATCH-UP =====
  {
    part: 4, id: "p4r", role: "recap",
    say: [N("Previously.", 0.35), N("Nora is two years behind.", 0.3), N("And someone else has a key.")],
    draw: ({ p, dur }) => recap(p, dur, clocks(p, dur)),
  },
  {
    part: 4, id: "p4a",
    say: [S("Hi, Nora. It's me.", 0.6), NO("Sam?", 0.5), NO("You look... older.", 0.6), S("I am, love. It's been two years.")],
    draw: ({ p, dur }) => compose(p, dur, doorway(p, dur), { svg: "", js: push(p, dur, 960, 700, 1.1) }),
  },
  {
    part: 4, id: "p4b",
    say: [S("There was an accident. You never came home.", 0.7), S("Halo kept a copy of you. Your voice, your routines, your days.", 0.4), S("So I could still visit.")],
    draw: ({ p, dur }) => compose(p, dur, kitchen(p, dur, { lights: 1, sam: true }), { svg: "", js: push(p, dur, 950, 720, 1.1) }),
  },
  {
    part: 4, id: "p4c",
    say: [S("But real time is expensive. I could only afford the basic plan. That's why you run behind.", 0.7), S("And tonight, the plan runs out.")],
    draw: ({ p, dur, pieces, at }) => compose(p, dur, haloClose(p, dur, pieces, { plan: at("basic") }), { svg: "", js: push(p, dur, 960, 800, 1.08) }),
  },
  {
    part: 4, id: "p4d",
    say: [NO("Will I remember any of this?", 0.7), S("No.", 1.2), NO("Then I'd better leave myself a note.")],
    draw: ({ p, dur }) => compose(p, dur, kitchen(p, dur, { lights: 1, sam: true, dim: 0.25 }), { svg: "", js: push(p, dur, 950, 700, 1.14) }),
  },
  {
    part: 4, id: "p4e",
    say: [N("She wrote it in her clearest hand, so she would trust it.", 0.5), N("And she recorded a message, just in case.")],
    draw: ({ p, dur }) => compose(p, dur, note(p, ["Stop asking", "it questions."], 0.6, 1.4), { svg: "", js: push(p, dur, 960, 780, 1.06) }),
  },
  {
    part: 4, id: "p4f",
    say: [N("Nora Hale's subscription ended at midnight.", 0.8), N("Her story, it seems, did not.")],
    draw: ({ p, dur }) => compose(p, dur, kitchen(p, dur, { lights: 0, nora: false, time: [12, 0], micro: "0:00" }), { svg: "", js: push(p, dur, 1300, 1000, 1.2) }),
  },
  {
    part: 4, id: "p4g", hold: 2.6, final: true,
    say: [H("Good morning, Nora.", 0.7), H("Light rain. Nine degrees.")],
    draw: ({ p, dur, pieces, at, finalTitle }) => {
      const t = at("degrees") + 1.2;
      return compose(p, dur, kitchen(p, dur, { lights: 0, dawn: true, dim: 0.1, time: [7, 0], micro: "7:00" }), {
        svg: `<rect id="${p}-blk" width="1920" height="2100" fill="${BG}" opacity="0"/>` + typeT(`${p}-end`, 960, 760, finalTitle.size, PALE, finalTitle.text),
        js: push(p, dur, 820, 760, 1.06) + pulses(p, pieces, ["halo"], `#${p}-ring`, "strokeWidth", 5, 9) +
          `tl.fromTo("#${p}-blk", { opacity: 0 }, { opacity: 0.85, duration: 0.8 }, ${f(t)});\n` +
          `tl.fromTo("#${p}-end", { opacity: 0 }, { opacity: 1, duration: 0.8 }, ${f(t + 0.4)});\n`,
      });
    },
  },
];

// recap: an earlier picture drained of colour, with scan lines and a PREVIOUSLY tag
function recap(p, dur, art) {
  let lines = "";
  for (let y = 0; y < 2100; y += 8) lines += `<path d="M0 ${y} H1920"/>`;
  return compose(p, dur,
    { svg: `<g filter="url(#${p}-mono)" opacity="0.75">${art.svg}</g>`, js: art.js },
    {
      svg: `<g stroke="#000" stroke-opacity="0.25" stroke-width="3">${lines}</g>` +
        `<g id="${p}-prev"><rect x="760" y="470" width="400" height="74" fill="${RED}"/>` +
        `<text x="960" y="522" font-family="Special Elite" font-size="44" fill="#fff" text-anchor="middle" letter-spacing="6">PREVIOUSLY</text></g>`,
      js: push(p, dur, 960, 760, 1.05) + `tl.fromTo("#${p}-prev", { opacity: 0 }, { opacity: 1, duration: 0.1, yoyo: true, repeat: 3 }, 0.05);\n`,
    });
}

// "PART n · NAME" tag over the opening seconds of a part
function withTag(draw, n, name, y = 560) {
  return (ctx) => {
    const a = draw(ctx), p = ctx.p;
    return {
      svg: a.svg + `<g id="${p}-tag" opacity="0"><rect x="580" y="${y - 70}" width="760" height="180" rx="8" fill="${BG}" opacity="0.88"/><text x="960" y="${y}" font-family="Special Elite" font-size="46" fill="${PALE}" text-anchor="middle" letter-spacing="8">PART ${WORD[n]}</text>` +
        `<text x="960" y="${y + 80}" font-family="Special Elite" font-size="64" fill="${CYAN}" text-anchor="middle" letter-spacing="6">${name.toUpperCase()}</text></g>`,
      js: a.js + `tl.fromTo("#${p}-tag", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.15);\ntl.to("#${p}-tag", { opacity: 0, duration: 0.4 }, ${f(Math.min(3.2, ctx.dur - 0.6))});\n`,
    };
  };
}

const SERIES = "TWO SECONDS EARLY";

export function makeFilm(which) {
  const full = which === "full";
  const scenes = [];
  const base = (s) => {
    const { part, role, final, draw, ...rest } = s;
    return { ...rest, draw };
  };
  if (full) {
    scenes.push({
      id: "title", dur: 5.2, fadeIn: 0,
      draw: ({ p, dur }) => compose(p, dur, card(p, dur, [
        { text: "TWO SECONDS", size: 118, y: 730, fill: PALE, at: 0.6, fade: 0.8 },
        { text: "EARLY", size: 118, y: 870, fill: CYAN, at: 1.4, fade: 0.8 },
        { text: "a story in four parts", size: 40, y: 1000, fill: "#7d8590", at: 2.4, fade: 0.8, ls: 3 },
      ])),
    });
  }
  for (const P of PARTS) {
    if (!full && P.n !== which) continue;
    const list = STORY.filter((s) => s.part === P.n && (full ? s.role !== "recap" : true));
    if (full) {
      scenes.push({
        id: `ch${P.n}`, dur: 3.0, fadeIn: list[0] && P.n > 1 ? 0 : 0.4,
        draw: ({ p, dur }) => compose(p, dur, card(p, dur, [
          { text: `PART ${WORD[P.n]}`, size: 50, y: 700, fill: "#7d8590", at: 0.25 },
          { text: P.name.toUpperCase(), size: 96, y: 830, fill: PALE, at: 0.6 },
        ], { stat: P.n > 1 ? 0.5 : 0 })),
        sfx: P.n > 1 ? [{ file: "impact-bass-2.mp3", at: 0, volume: 0.25, dur: 2.0, fadeOut: 0.6 }] : [],
      });
    }
    list.forEach((s, k) => {
      const sc = base(s);
      // a part opens on its tag (over the recap, or over the cold open in part one)
      if (!full && k === 0) sc.draw = withTag(sc.draw, P.n, P.name, s.role === "recap" ? 650 : 560);
      // the cliffhanger smash-cuts: no fade out, next card has no fade in
      if (s.role === "cliff") sc.fadeOut = 0;
      if (s.final) {
        const d = sc.draw;
        sc.draw = (ctx) => d({ ...ctx, finalTitle: full ? { text: SERIES, size: 82 } : { text: "", size: 10 } });
        sc.fadeOut = 0;
      }
      scenes.push(sc);
    });
    if (!full) {
      const next = PARTS[P.n]; // undefined after part four
      scenes.push({
        id: "end", dur: next ? 4.6 : 5.0, fadeIn: 0, fadeOut: 0,
        draw: ({ p, dur }) => compose(p, dur, card(p, dur, next
          ? [
            { text: "TO BE CONTINUED", size: 46, y: 620, fill: "#7d8590", at: 0.35 },
            { text: `PART ${WORD[next.n]}`, size: 120, y: 800, fill: PALE, at: 0.8 },
            { text: next.name.toUpperCase(), size: 66, y: 900, fill: CYAN, at: 1.1 },
            { text: "follow so you don't miss it", size: 36, y: 1010, fill: "#7d8590", at: 1.6, ls: 2, font: "Inter", weight: 600 },
          ]
          : [
            { text: "THE END", size: 120, y: 700, fill: PALE, at: 0.3 },
            { text: "watch the whole story in one film", size: 38, y: 860, fill: "#7d8590", at: 1.0, ls: 2, font: "Inter", weight: 600 },
            { text: SERIES, size: 58, y: 960, fill: CYAN, at: 1.4 },
          ], { stat: next ? 0.45 : 0 })),
        sfx: next ? [{ file: "impact-bass-2.mp3", at: 0, volume: 0.32, dur: 2.4, fadeOut: 0.8 }] : [],
      });
    }
  }
  if (full) {
    // nothing after the last line but the series title, already inside the final scene
  }
  const P = full ? null : PARTS[which - 1];
  return {
    id: full ? "two-seconds-early-full" : `two-seconds-early-part${which}`,
    title: full ? "Two Seconds Early" : `Two Seconds Early, Part ${which}: ${P.name}`,
    voice: "am_michael",
    speed: 0.93,
    ground: BG,
    lead: 0.45,
    hold: 0.75,
    gap: 0.35,
    fadeIn: 0.35,
    fadeOut: 0.3,
    tail: 0.4,
    captionWords: 5,
    zoomV: 1.2,
    frameCY: 820,
    frameVY: 170,
    captionStyle: {
      font: "Inter", weight: 700, color: "#e8ebef", sizeV: 54, sizeH: 52,
      shadow: "0 2px 0 rgba(0,0,0,.6), 0 0 18px rgba(0,0,0,.85)",
      voiceColors: { narr: "#e8ebef", nora: "#ffd9a0", halo: "#7ff6ff", tape: "#ffb070", sam: "#f6c1cf" },
    },
    fonts: [
      { family: "Caveat", file: "caveat-600.woff2", weight: 600 },
      { family: "Special Elite", file: "special-elite.woff2", weight: 400 },
    ],
    bed: { file: "drone-dread.mp3", volume: 0.22, fadeIn: 1.5, fadeOut: 1.5 },
    defs,
    scenes,
  };
}
