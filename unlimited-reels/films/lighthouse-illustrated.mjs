// Style 4: a short illustrated-style film. "The Lighthouse Keeper".
// Stands in for an image model: every picture is drawn in code as a storybook illustration.
// Watercolour washes are shapes torn by turbulence (feDisplacementMap), ink outlines boil
// 12 times a second (re-seeded turbulence), and a paper grain is multiplied over the frame.
import { rng, f, sine, blob, boil } from "../lib/art.mjs";

const PAPER = "#efe4cf", INK = "#2e2a33", WARM = "#ffd98a";
const MOODS = {
  dusk: { sky0: "#e9b98a", sky1: "#b8879a", sea0: "#5b8f94", sea1: "#2f5a66", rock: "#6b5e52", tint: 0 },
  storm: { sky0: "#59606e", sky1: "#2f3441", sea0: "#3b5660", sea1: "#1d2e36", rock: "#3e3934", tint: 0.15 },
  morning: { sky0: "#f6e2b8", sky1: "#a9cfd8", sea0: "#7fb5b5", sea1: "#3f7f86", rock: "#7a6c5e", tint: 0 },
};

const defs = (p) => `<defs>
  <filter id="${p}-wash" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="3" seed="7" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="${p}-soft" x="-10%" y="-10%" width="120%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="3" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="${p}-ink" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence id="${p}-boil" type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="1" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="${p}-grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="g"/>
    <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.55  0 0 0 0 0.47  0 0 0 0 0.36  0 0 0 0.55 0"/>
  </filter>
  <radialGradient id="${p}-vig" cx="50%" cy="45%" r="70%"><stop offset="0.6" stop-color="#3b2b1c" stop-opacity="0"/><stop offset="1" stop-color="#3b2b1c" stop-opacity="0.35"/></radialGradient>
  <radialGradient id="${p}-lampglow"><stop offset="0" stop-color="${WARM}" stop-opacity="0.95"/><stop offset="0.35" stop-color="${WARM}" stop-opacity="0.35"/><stop offset="1" stop-color="${WARM}" stop-opacity="0"/></radialGradient>
  <linearGradient id="${p}-beamg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${WARM}" stop-opacity="0.75"/><stop offset="1" stop-color="${WARM}" stop-opacity="0"/></linearGradient>
</defs>`;

// paper grain + vignette, drawn last over everything
const paper = (p) => `<rect width="1920" height="2100" filter="url(#${p}-grain)" style="mix-blend-mode:multiply" opacity="0.55"/><rect width="1920" height="2100" fill="url(#${p}-vig)"/>`;

const LX = 1180; // lighthouse axis
function scenery(p, mood, { lamp = false, lampId = true } = {}) {
  const m = MOODS[mood], r = rng(13);
  const towerL = (y) => LX - 70 + (1010 - y) * 0.075, towerR = (y) => LX + 70 - (1010 - y) * 0.075;
  const band = (y0, y1) => `M${f(towerL(y1))} ${y1} L${f(towerR(y1))} ${y1} L${f(towerR(y0))} ${y0} L${f(towerL(y0))} ${y0} Z`;
  let washes = "";
  // sky washes: layered torn blobs
  washes += `<rect width="1920" height="1000" fill="${m.sky0}"/>`;
  washes += `<g filter="url(#${p}-wash)" opacity="0.8"><path d="${blob(500, 300, 700, 260, r, 0.2)}" fill="${m.sky1}"/><path d="${blob(1500, 520, 600, 200, r, 0.25)}" fill="${m.sky1}" opacity="0.7"/></g>`;
  washes += `<g filter="url(#${p}-wash)"><rect x="-100" y="960" width="2120" height="1200" fill="${m.sea0}"/><path d="${blob(960, 1500, 1300, 420, r, 0.15)}" fill="${m.sea1}" opacity="0.8"/></g>`;
  // rock
  const rock = `<g filter="url(#${p}-soft)"><path d="${blob(LX, 1050, 260, 80, r, 0.18)}" fill="${m.rock}"/><path d="${blob(LX + 60, 1090, 200, 60, r, 0.2)}" fill="${m.rock}" opacity="0.8"/></g>`;
  // tower washes
  const tower = `<g filter="url(#${p}-soft)">
      <path d="${band(620, 1010)}" fill="#f4eee2"/>
      <path d="${band(700, 745)}" fill="#b5483b"/><path d="${band(850, 900)}" fill="#b5483b"/>
      <rect x="${LX - 62}" y="598" width="124" height="22" fill="#4a3f3a"/>
      <rect x="${LX - 34}" y="535" width="68" height="64" fill="${lamp ? WARM : "#3d4a55"}" id="${p}-lamproom"/>
      <path d="M${LX - 42} 537 L${LX} 492 L${LX + 42} 537 Z" fill="#b5483b"/>
    </g>`;
  const windows = [960, 820, 680].map((y, i) => `<rect id="${p}-win${i}" x="${LX - 8}" y="${y}" width="16" height="26" rx="6" fill="#3d4a55"/>`).join("");
  // ink outlines
  const ink = `<g filter="url(#${p}-ink)" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="${band(620, 1010)}"/>
      <path d="M${LX - 62} 598 h124 v22 h-124 Z"/>
      <path d="M${LX - 34} 535 h68 v64 h-68 Z M${LX - 12} 535 v64 M${LX + 12} 535 v64"/>
      <path d="M${LX - 42} 537 L${LX} 492 L${LX + 42} 537"/>
      <path d="M${LX} 492 v-22"/>
      <path d="M${LX - 270} 1060 C ${LX - 200} 990 ${LX - 90} 1000 ${LX - 60} 1012 M${LX + 70} 1010 C ${LX + 150} 990 ${LX + 230} 1010 ${LX + 280} 1070"/>
    </g>`;
  return {
    back: washes,
    scene: `${rock}${tower}${windows}${ink}`,
  };
}

// moving waves: ink sine strokes sliding on the film's clock
function waves(p, start, dur, big = 1) {
  let svg = `<g filter="url(#${p}-ink)" fill="none" stroke="${INK}" stroke-linecap="round" opacity="0.7">`, js = "";
  [1010, 1120, 1250, 1400, 1580, 1780].forEach((y, i) => {
    const amp = (6 + i * 3) * big, wl = 90 + i * 35, speed = (i % 2 ? -1 : 1) * (14 + i * 4) * big;
    svg += `<path id="${p}-wv${i}" d="${sine(-400, 2320, y, amp, wl, 8)}" stroke-width="${3 + i * 0.6}" stroke-dasharray="${60 + i * 20} ${40 + i * 15}"/>`;
    js += `tl.fromTo("#${p}-wv${i}", { x: ${f((speed * start) % wl)} }, { x: ${f(((speed * start) % wl) + speed * dur)}, duration: ${dur}, ease: "none" }, 0);\n`;
  });
  return { svg: svg + "</g>", js };
}

const gulls = (p, dur) => {
  let svg = `<g filter="url(#${p}-ink)" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round">`, js = "";
  [[520, 420], [640, 380], [760, 450]].forEach(([x, y], i) => {
    svg += `<path id="${p}-gull${i}" d="M${x - 22} ${y} Q ${x - 10} ${y - 14} ${x} ${y} Q ${x + 10} ${y - 14} ${x + 22} ${y}"/>`;
    js += `tl.fromTo("#${p}-gull${i}", { x: 0, y: 0 }, { x: ${80 + i * 30}, y: ${-20 + i * 8}, duration: ${dur}, ease: "none" }, 0);\n`;
    js += `tl.fromTo("#${p}-gull${i}", { scaleY: 1 }, { scaleY: 0.5, transformOrigin: "50% 50%", duration: 0.35, yoyo: true, repeat: ${Math.floor(dur / 0.35) - 1}, ease: "sine.inOut" }, ${f(i * 0.12)});\n`;
  });
  return { svg: svg + "</g>", js };
};

const boat = (p, x, y, lit = true) => `
  <g id="${p}-boat"><g filter="url(#${p}-soft)">
    <path d="M${x - 70} ${y} L${x + 70} ${y} L${x + 50} ${y + 30} L${x - 50} ${y + 30} Z" fill="#8a4b3a"/>
    <path d="M${x} ${y} L${x} ${y - 110} L${x + 60} ${y - 12} Z" fill="#efe4cf"/>
  </g>
  <g filter="url(#${p}-ink)" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M${x - 70} ${y} L${x + 70} ${y} L${x + 50} ${y + 30} L${x - 50} ${y + 30} Z M${x} ${y} L${x} ${y - 110} L${x + 60} ${y - 12} Z"/></g>
  ${lit ? `<circle cx="${x - 40}" cy="${y - 14}" r="8" fill="${WARM}"/><circle cx="${x - 40}" cy="${y - 14}" r="30" fill="url(#${p}-lampglow)"/>` : ""}</g>`;

const rock = (p, x, y, dur, at = 0, amt = 5) =>
  `tl.fromTo("#${p}-boat", { rotation: ${-amt}, y: 0 }, { rotation: ${amt}, y: -8, svgOrigin: "${x} ${y + 20}", duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: ${Math.max(1, Math.floor((dur - at) / 1.3) - 1)} }, ${at});\n`;

const rain = (p, dur) => {
  const r = rng(31);
  let lines = "";
  for (let i = 0; i < 90; i++) {
    const x = r() * 2200 - 140, y = r() * 2100;
    lines += `<path d="M${f(x)} ${f(y)} l-18 52" />`;
  }
  return {
    svg: `<g id="${p}-rain" stroke="#dfe6ee" stroke-width="3" stroke-linecap="round" opacity="0.55">${lines}<g transform="translate(0 -2100)">${lines}</g></g>`,
    js: `tl.fromTo("#${p}-rain", { x: 0, y: 0 }, { x: ${f(-0.35 * 2100 * (dur / 1.4) / Math.ceil(dur / 1.4))}, y: 2100, duration: 1.4, ease: "none", repeat: ${Math.ceil(dur / 1.4) - 1} }, 0);\n`,
  };
};

const beam = (p, from = [LX, 567]) =>
  `<g id="${p}-beam" opacity="0"><path d="M${from[0]} ${from[1]} L${from[0] - 1300} ${from[1] - 150} L${from[0] - 1300} ${from[1] + 170} Z" fill="url(#${p}-beamg)" style="mix-blend-mode:screen"/></g>`;
const lampGlow = (p, r = 160) => `<circle id="${p}-glow" cx="${LX}" cy="567" r="${r}" fill="url(#${p}-lampglow)" opacity="0"/>`;

// right-aligned so it ends left of the tower in both cuts
const title = (p, text, y = 700) =>
  `<text id="${p}-title" x="1070" y="${y}" font-family="EB Garamond" font-style="italic" font-weight="700" font-size="66" fill="${INK}" text-anchor="end" opacity="0">${text}</text>`;

export default {
  id: "lighthouse-illustrated",
  title: "The Lighthouse Keeper",
  voice: "bm_george",
  speed: 0.92,
  ground: PAPER,
  lead: 0.5,
  hold: 1.0,
  gap: 0.45,
  fadeIn: 0.6,
  fadeOut: 0.5,
  tail: 0.8,
  frameVY: 60,
  captionWords: 5,
  captionStyle: { font: "EB Garamond", weight: 700, color: INK, bg: "rgba(239,228,207,.88)", sizeV: 54, sizeH: 52, shadow: "none" },
  defs,
  scenes: [
    {
      say: "On the last rock before the open sea, there stood a lighthouse, and a keeper named Ada.",
      draw: ({ p, dur, start, at }) => {
        const s = scenery(p, "dusk"), w = waves(p, start, dur), g = gulls(p, dur);
        return {
          svg: s.back + g.svg + s.scene + w.svg + title(p, "The Lighthouse Keeper") +
            `<g id="${p}-ada"><circle cx="${LX - 2}" cy="1000" r="7" fill="${INK}"/><path d="M${LX - 9} 1008 h14 l4 26 h-22 Z" fill="#3c5a78"/></g>` + paper(p),
          js: w.js + g.js + boil(`#${p}-boil`, dur) +
            `tl.fromTo("#${p}-title", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.2, ease: "sine.out" }, 0.4);\n` +
            `tl.to("#${p}-title", { opacity: 0, duration: 0.8 }, ${f(at("there") - 0.2)});\n` +
            `tl.fromTo("#${p}-ada", { opacity: 0 }, { opacity: 1, duration: 0.6 }, ${at("keeper")});\n`,
        };
      },
    },
    {
      say: ["Every night, she climbed one hundred and twelve steps,", "to wake the light."],
      draw: ({ p, dur, start, at }) => {
        const s = scenery(p, "dusk"), w = waves(p, start, dur);
        const climb = [0, 1, 2].map((i) => `tl.to("#${p}-win${i}", { fill: "${WARM}", duration: 0.3 }, ${f(at("climbed") + i * 0.9)});\ntl.to("#${p}-win${i}", { fill: "#3d4a55", duration: 0.6 }, ${f(at("climbed") + i * 0.9 + 0.9)});\n`).join("");
        return {
          svg: `<g id="${p}-cam">${s.back}${s.scene}${lampGlow(p)}${beam(p)}${w.svg}</g><rect id="${p}-dark" width="1920" height="2100" fill="#1d2440" opacity="0"/>` + paper(p),
          js: w.js + boil(`#${p}-boil`, dur) + climb +
            `tl.fromTo("#${p}-cam", { scale: 1 }, { scale: 1.18, transformOrigin: "${LX}px 700px", duration: ${dur}, ease: "sine.inOut" }, 0);\n` +
            `tl.fromTo("#${p}-dark", { opacity: 0 }, { opacity: 0.4, duration: 2.5 }, 0.5);\n` +
            `tl.to("#${p}-lamproom", { fill: "${WARM}", duration: 0.2 }, ${at("wake")});\n` +
            `tl.fromTo("#${p}-glow", { opacity: 0, scale: 0.3, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" }, ${at("wake")});\n` +
            `tl.fromTo("#${p}-beam", { opacity: 0, scaleX: 0.2, transformOrigin: "100% 50%" }, { opacity: 1, scaleX: 1, duration: 0.8, ease: "power2.out" }, ${f(at("light") + 0.1)});\n`,
        };
      },
      sfx: [{ file: "chime.mp3", word: "light", volume: 0.12, dur: 1.5, fadeOut: 0.6 }],
    },
    {
      say: ["One stormy night,", "the lamp went dark."],
      draw: ({ p, dur, start, at }) => {
        const s = scenery(p, "storm", { lamp: true }), w = waves(p, start, dur, 1.8), rn = rain(p, dur);
        return {
          svg: s.back + s.scene + lampGlow(p) + w.svg + rn.svg + `<rect id="${p}-flash" width="1920" height="2100" fill="#fff" opacity="0"/>` + paper(p),
          js: w.js + rn.js + boil(`#${p}-boil`, dur) +
            `tl.set("#${p}-glow", { opacity: 1 }, 0);\n` +
            `tl.fromTo("#${p}-flash", { opacity: 0 }, { opacity: 0.7, duration: 0.05, yoyo: true, repeat: 3 }, ${f(at("stormy"))});\n` +
            `tl.to("#${p}-glow", { opacity: 0.2, duration: 0.08, yoyo: true, repeat: 3 }, ${f(at("lamp"))});\n` +
            `tl.to("#${p}-glow", { opacity: 0, duration: 0.5 }, ${f(at("dark"))});\n` +
            `tl.to("#${p}-lamproom", { fill: "#2a323b", duration: 0.5 }, ${f(at("dark"))});\n`,
        };
      },
      sfx: [{ file: "impact-bass-1.mp3", word: "stormy", volume: 0.3, dur: 1.6, fadeOut: 0.5 }],
    },
    {
      say: "Far out on the water, a small boat was searching for home.",
      draw: ({ p, dur, start }) => {
        const s = scenery(p, "storm"), w = waves(p, start, dur, 1.8), rn = rain(p, dur);
        return {
          svg: s.back + s.scene + boat(p, 620, 1000) + w.svg + rn.svg + paper(p),
          js: w.js + rn.js + boil(`#${p}-boil`, dur) + `tl.set("#${p}-lamproom", { fill: "#2a323b" }, 0);\n` + rock(p, 620, 1000, dur, 0, 7),
        };
      },
    },
    {
      say: ["Ada lifted her lantern to the window,", "and shone as brightly as she could."],
      draw: ({ p, dur, start, at }) => {
        const s = scenery(p, "storm"), w = waves(p, start, dur, 1.5), rn = rain(p, dur);
        return {
          svg: s.back + s.scene + lampGlow(p, 260) + beam(p) + boat(p, 620, 1000) + w.svg + rn.svg + paper(p),
          js: w.js + rn.js + boil(`#${p}-boil`, dur) + rock(p, 620, 1000, dur, 0, 6) +
            `tl.set("#${p}-lamproom", { fill: "#2a323b" }, 0);\n` +
            `tl.to("#${p}-lamproom", { fill: "${WARM}", duration: 0.4 }, ${at("lantern")});\n` +
            `tl.fromTo("#${p}-glow", { opacity: 0, scale: 0.2, transformOrigin: "50% 50%" }, { opacity: 0.9, scale: 0.6, duration: 0.6 }, ${at("lantern")});\n` +
            `tl.to("#${p}-glow", { opacity: 1, scale: 1.3, duration: 1.6, ease: "sine.out" }, ${at("brightly")});\n` +
            `tl.fromTo("#${p}-beam", { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "sine.out" }, ${at("shone")});\n`,
        };
      },
      sfx: [{ file: "sparkle.mp3", word: "brightly", volume: 0.15 }],
    },
    {
      say: "The little boat followed her light, safely home.",
      draw: ({ p, dur, start, at }) => {
        const s = scenery(p, "dusk", { lamp: true }), w = waves(p, start, dur, 1.1);
        return {
          svg: s.back + s.scene + lampGlow(p, 200) + `<g id="${p}-sail">${boat(p, 620, 1000)}</g>` + w.svg + `<rect id="${p}-night" width="1920" height="2100" fill="#1d2440" opacity="0.45"/>` + paper(p),
          js: w.js + boil(`#${p}-boil`, dur) + rock(p, 620, 1000, dur, 0, 4) +
            `tl.set("#${p}-glow", { opacity: 1 }, 0);\n` +
            `tl.fromTo("#${p}-sail", { x: 0, y: 0 }, { x: 330, y: 40, duration: ${f(dur - 0.6)}, ease: "sine.inOut" }, 0.3);\n` +
            `tl.to("#${p}-night", { opacity: 0.1, duration: ${f(dur)}, ease: "sine.inOut" }, 0);\n`,
        };
      },
    },
    {
      say: ["And in the morning, she found a gift on the step:", "a heart, made of shells."],
      hold: 2.0,
      fadeOut: 0, // end on "The End", not on blank paper
      draw: ({ p, dur, start, at }) => {
        const s = scenery(p, "morning"), w = waves(p, start, dur, 0.7), g = gulls(p, dur);
        // heart of shells on the rock, in front of the tower
        let shells = "", js = "";
        const pts = [];
        for (let i = 0; i < 16; i++) {
          const t = (i / 16) * Math.PI * 2;
          pts.push([16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]);
        }
        pts.forEach(([x, y], i) => {
          const cx = LX + 150 + x * 3.6, cy = 1040 + y * 3.2;
          shells += `<g id="${p}-sh${i}"><ellipse cx="${f(cx)}" cy="${f(cy)}" rx="9" ry="7" fill="${i % 2 ? "#f3d6c6" : "#fff4ea"}" stroke="${INK}" stroke-width="2"/></g>`;
          js += `tl.fromTo("#${p}-sh${i}", { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(3)" }, ${f(at("heart") + i * 0.06)});\n`;
        });
        return {
          svg: `<g id="${p}-cam">${s.back}${g.svg}${s.scene}${boat(p, 900, 1060, false)}${shells}${w.svg}</g>${title(p, "The End", 640)}` + paper(p),
          js: w.js + g.js + js + boil(`#${p}-boil`, dur) + rock(p, 900, 1060, dur, 0, 2) +
            `tl.fromTo("#${p}-cam", { scale: 1 }, { scale: 1.22, transformOrigin: "${LX + 150}px 1030px", duration: ${f(at("heart") + 1)}, ease: "sine.inOut" }, 0);\n` +
            `tl.fromTo("#${p}-title", { opacity: 0 }, { opacity: 1, duration: 1.0 }, ${f(dur - 2.2)});\n`,
        };
      },
      sfx: [{ file: "chime.mp3", word: "heart", volume: 0.15 }],
    },
  ],
};
