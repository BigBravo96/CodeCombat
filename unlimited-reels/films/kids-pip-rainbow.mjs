// Style 2: a kids' animation. "Pip Paints a Rainbow".
// Bright, bouncy, big shapes, squash and stretch, short punchy lines voiced in pieces so
// every "Swish!" lands on its stroke. Captions are chunky with a word highlight.
import { f, rng } from "../lib/art.mjs";

const OUT = "#2b2140";
const BANDS = ["#ff4d4d", "#ff9f1c", "#ffd23f", "#3ecf6a", "#3a86ff", "#9b5de5"];
const R0 = 520, BW = 50; // outer radius, band width
const CX = 960, BASE = 1100; // rainbow centre, ground line

const arcD = (r) => `M${CX - r} ${BASE} A ${r} ${r} 0 0 1 ${CX + r} ${BASE}`;
const arcLen = (r) => Math.round(Math.PI * r) + 2;

// the world: grey layer always drawn; colour layer fades in over it when asked
function world(p, colored) {
  const r = rng(5);
  let flowers = "";
  for (let i = 0; i < 14; i++) {
    const x = 120 + i * 130 + r() * 40, y = BASE + 60 + r() * 260, c = BANDS[i % 6];
    flowers += `<g id="${p}-fl${i}" opacity="${colored ? 1 : 0}"><circle cx="${f(x)}" cy="${f(y)}" r="22" fill="${c}"/><circle cx="${f(x)}" cy="${f(y)}" r="9" fill="#fff6c2"/></g>`;
  }
  return `
    <rect width="1920" height="2100" fill="#c9c9d1"/>
    <circle cx="560" cy="560" r="90" fill="#e2e2e8"/>
    <ellipse cx="380" cy="${BASE + 40}" rx="520" ry="150" fill="#a9a9b3"/>
    <ellipse cx="1560" cy="${BASE + 50}" rx="560" ry="170" fill="#a1a1ab"/>
    <rect y="${BASE}" width="1920" height="1000" fill="#9a9aa3"/>
    <g id="${p}-color" opacity="${colored ? 1 : 0}">
      <rect width="1920" height="2100" fill="#7fd3ff"/>
      <g id="${p}-sun"><circle cx="560" cy="560" r="90" fill="#ffd23f"/><circle cx="560" cy="560" r="130" fill="#ffd23f" opacity="0.25"/></g>
      <ellipse cx="380" cy="${BASE + 40}" rx="520" ry="150" fill="#5ccf7a"/>
      <ellipse cx="1560" cy="${BASE + 50}" rx="560" ry="170" fill="#4cbf6c"/>
      <rect y="${BASE}" width="1920" height="1000" fill="#3fb565"/>
    </g>
    ${flowers}`;
}

// rainbow: bands [0, done) static, bands in `draw` animated at given times
function rainbow(p, done, draw = []) {
  let svg = "", js = "";
  BANDS.forEach((c, i) => {
    const r = R0 - i * BW;
    const anim = draw.find((d) => d.i === i);
    if (i < done || anim)
      svg += `<path id="${p}-band${i}" d="${arcD(r)}" stroke="${c}" stroke-width="${BW - 4}" fill="none" stroke-linecap="butt"/>`;
    if (anim) {
      js += `tl.set("#${p}-band${i}", { opacity: 0 }, 0);\ntl.set("#${p}-band${i}", { opacity: 1 }, ${anim.at});\n`;
      js += `tl.fromTo("#${p}-band${i}", { strokeDasharray: ${arcLen(r)}, strokeDashoffset: ${arcLen(r)} }, { strokeDashoffset: 0, duration: 0.55, ease: "power2.out" }, ${anim.at});\n`;
    }
  });
  return { svg, js };
}

// Pip: a round paint-bot. Wrappers: -jump (y), -squash (scale, origin at the feet), -arm (rotation)
function pip(p, { brush = null, mood = "happy" } = {}) {
  return `
  <g id="${p}-jump"><g id="${p}-squash">
    <ellipse cx="960" cy="1100" rx="95" ry="16" fill="${OUT}" opacity="0.18"/>
    <ellipse cx="925" cy="1082" rx="30" ry="16" fill="#ff7aa8" stroke="${OUT}" stroke-width="7"/>
    <ellipse cx="995" cy="1082" rx="30" ry="16" fill="#ff7aa8" stroke="${OUT}" stroke-width="7"/>
    <line x1="960" y1="895" x2="960" y2="850" stroke="${OUT}" stroke-width="8"/>
    <circle id="${p}-bulb" cx="960" cy="842" r="16" fill="#ff4d4d" stroke="${OUT}" stroke-width="7"/>
    <g id="${p}-arm">
      <path d="M1040 1000 L1095 960" stroke="${OUT}" stroke-width="14" stroke-linecap="round"/>
      ${brush ? `<g id="${p}-brush"><path d="M1095 960 L1150 880" stroke="#a0673a" stroke-width="16" stroke-linecap="round"/><path d="M1150 880 l-6 -10 l20 -38 l26 14 l-14 40 Z" fill="${brush}" stroke="${OUT}" stroke-width="6" stroke-linejoin="round"/></g>` : `<circle cx="1098" cy="958" r="14" fill="#ffcc33" stroke="${OUT}" stroke-width="6"/>`}
    </g>
    <path d="M880 1000 L835 1035" stroke="${OUT}" stroke-width="14" stroke-linecap="round"/>
    <circle cx="960" cy="985" r="98" fill="#ffcc33" stroke="${OUT}" stroke-width="10"/>
    <g id="${p}-eyes">
      <ellipse cx="930" cy="962" rx="22" ry="28" fill="#fff" stroke="${OUT}" stroke-width="6"/>
      <ellipse cx="990" cy="962" rx="22" ry="28" fill="#fff" stroke="${OUT}" stroke-width="6"/>
      <circle id="${p}-pl" cx="934" cy="966" r="11" fill="${OUT}"/><circle id="${p}-pr" cx="994" cy="966" r="11" fill="${OUT}"/>
    </g>
    <circle cx="905" cy="1005" r="13" fill="#ff7aa8" opacity="0.7"/><circle cx="1015" cy="1005" r="13" fill="#ff7aa8" opacity="0.7"/>
    <path id="${p}-happy" d="M930 1012 Q960 1046 990 1012" stroke="${OUT}" stroke-width="8" fill="none" stroke-linecap="round" opacity="${mood === "happy" ? 1 : 0}"/>
    <path id="${p}-sad" d="M935 1032 Q960 1010 985 1032" stroke="${OUT}" stroke-width="8" fill="none" stroke-linecap="round" opacity="${mood === "sad" ? 1 : 0}"/>
    <ellipse id="${p}-oh" cx="960" cy="1025" rx="13" ry="16" fill="${OUT}" opacity="0"/>
  </g></g>`;
}

const ORIGIN = "960px 1098px";
// a hop: anticipation squash, stretch up, fall, land squash, settle
const hop = (p, at, h = 140) => {
  const t = (n) => f((at + n) * 100) / 100;
  return (
    `tl.to("#${p}-squash", { scaleY: 0.82, scaleX: 1.14, transformOrigin: "${ORIGIN}", duration: 0.12, ease: "power2.out" }, ${t(0)});\n` +
    `tl.to("#${p}-squash", { scaleY: 1.12, scaleX: 0.9, transformOrigin: "${ORIGIN}", duration: 0.14, ease: "power2.out" }, ${t(0.12)});\n` +
    `tl.to("#${p}-jump", { y: ${-h}, duration: 0.3, ease: "power2.out" }, ${t(0.12)});\n` +
    `tl.to("#${p}-squash", { scaleY: 1, scaleX: 1, transformOrigin: "${ORIGIN}", duration: 0.16, ease: "sine.inOut" }, ${t(0.26)});\n` +
    `tl.to("#${p}-jump", { y: 0, duration: 0.26, ease: "power2.in" }, ${t(0.42)});\n` +
    `tl.to("#${p}-squash", { scaleY: 0.8, scaleX: 1.16, transformOrigin: "${ORIGIN}", duration: 0.07, ease: "power2.out" }, ${t(0.68)});\n` +
    `tl.to("#${p}-squash", { scaleY: 1, scaleX: 1, transformOrigin: "${ORIGIN}", duration: 0.35, ease: "elastic.out(1, 0.45)" }, ${t(0.75)});\n`
  );
};
const blink = (p, at) =>
  `tl.to("#${p}-eyes", { scaleY: 0.1, transformOrigin: "960px 962px", duration: 0.06 }, ${f(at * 100) / 100});\n` +
  `tl.to("#${p}-eyes", { scaleY: 1, transformOrigin: "960px 962px", duration: 0.09 }, ${f((at + 0.1) * 100) / 100});\n`;
const look = (p, at, dx, dy = 0) => `tl.to(["#${p}-pl", "#${p}-pr"], { x: ${dx}, y: ${dy}, duration: 0.2, ease: "power2.out" }, ${f(at * 100) / 100});\n`;
const mood = (p, at, to) => {
  const all = ["happy", "sad", "oh"];
  return all.map((m) => `tl.to("#${p}-${m}", { opacity: ${m === to ? 1 : 0}, duration: 0.12 }, ${f(at * 100) / 100});\n`).join("");
};
// a paint swish: wind up, swing through as the band draws
const swish = (p, at) =>
  `tl.to("#${p}-arm", { rotation: 25, svgOrigin: "1040 1000", duration: 0.15, ease: "power2.in" }, ${f((at - 0.15) * 100) / 100});\n` +
  `tl.to("#${p}-arm", { rotation: -60, svgOrigin: "1040 1000", duration: 0.35, ease: "back.out(2)" }, ${f(at * 100) / 100});\n` +
  `tl.to("#${p}-arm", { rotation: 0, svgOrigin: "1040 1000", duration: 0.3, ease: "sine.inOut" }, ${f((at + 0.55) * 100) / 100});\n`;
const label = (p, text, y = 640, size = 150, color = "#ffffff") =>
  `<text id="${p}-big" x="960" y="${y}" font-family="Nunito" font-weight="900" font-size="${size}" fill="${color}" stroke="${OUT}" stroke-width="14" paint-order="stroke" text-anchor="middle" opacity="0">${text}</text>`;
const pop = (sel, at, origin = "960px 600px") =>
  `tl.fromTo("${sel}", { opacity: 0, scale: 0.3, transformOrigin: "${origin}" }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(3)" }, ${at});\n`;

export default {
  id: "kids-pip-rainbow",
  title: "Pip Paints a Rainbow",
  voice: "af_heart",
  speed: 1.08,
  ground: "#c9c9d1",
  lead: 0.3,
  hold: 0.5,
  gap: 0.3,
  fadeIn: 0.2,
  fadeOut: 0.15,
  frameVY: 120,
  captionWords: 3,
  captionStyle: { font: "Nunito", weight: 900, color: "#ffffff", highlight: "#ffd23f", bg: "rgba(43,33,64,.82)", sizeV: 64, sizeH: 60, shadow: "none" },
  scenes: [
    {
      say: ["This is Pip!", "Pip loves colours."],
      draw: ({ p, dur, at }) => ({
        svg: world(p, false) + pip(p) + label(p, "PIP!", 700, 190, "#ffcc33"),
        js:
          `tl.fromTo("#${p}-jump", { y: -900 }, { y: 0, duration: 0.45, ease: "power2.in" }, 0);\n` +
          `tl.fromTo("#${p}-squash", { scaleY: 1.2, scaleX: 0.85, transformOrigin: "${ORIGIN}" }, { scaleY: 0.75, scaleX: 1.2, transformOrigin: "${ORIGIN}", duration: 0.08 }, 0.45);\n` +
          `tl.to("#${p}-squash", { scaleY: 1, scaleX: 1, transformOrigin: "${ORIGIN}", duration: 0.45, ease: "elastic.out(1, 0.4)" }, 0.53);\n` +
          pop(`#${p}-big`, at("Pip!"), "960px 640px") +
          `tl.to("#${p}-arm", { rotation: -40, svgOrigin: "1040 1000", duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 5 }, ${at("Pip!") + 0.1});\n` +
          blink(p, 1.6) + hop(p, at("colours")) +
          `tl.to("#${p}-big", { opacity: 0, y: -30, duration: 0.25 }, ${f(dur - 0.6)});\n`,
      }),
      sfx: [{ file: "pop.mp3", at: 0.43, volume: 0.4 }],
    },
    {
      say: ["But oh no!", "The whole world is grey."],
      draw: ({ p, dur, at }) => ({
        svg: world(p, false) + pip(p),
        js:
          mood(p, at("oh"), "oh") +
          `tl.fromTo("#${p}-squash", { scaleY: 1 }, { scaleY: 1.15, scaleX: 0.92, transformOrigin: "${ORIGIN}", duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1 }, ${at("oh")});\n` +
          look(p, at("whole"), -9) + look(p, at("world"), 9) + look(p, at("grey") + 0.2, 0, 6) +
          mood(p, at("grey"), "sad") +
          `tl.to("#${p}-squash", { scaleY: 0.92, scaleX: 1.05, transformOrigin: "${ORIGIN}", duration: 0.5, ease: "sine.inOut" }, ${at("grey")});\n` +
          `tl.to("#${p}-bulb", { opacity: 0.35, duration: 0.4 }, ${at("grey")});\n`,
      }),
    },
    {
      say: ["Pip grabs a giant brush.", "Swish!", "Red!"],
      draw: ({ p, dur, at }) => {
        const rb = rainbow(p, 0, [{ i: 0, at: at("Swish") }]);
        return {
          svg: world(p, false) + rb.svg + pip(p, { brush: BANDS[0], mood: "sad" }),
          js:
            `tl.set("#${p}-bulb", { opacity: 0.35 }, 0);\n` +
            `tl.fromTo("#${p}-brush", { scale: 0, transformOrigin: "1095px 960px" }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, ${at("grabs")});\n` +
            mood(p, at("grabs"), "happy") + `tl.to("#${p}-bulb", { opacity: 1, duration: 0.2 }, ${at("grabs")});\n` +
            look(p, at("giant"), 8, -8) + swish(p, at("Swish")) + rb.js + hop(p, at("Red"), 90),
        };
      },
      sfx: [{ file: "whoosh-short.mp3", word: "Swish", volume: 0.4 }, { file: "pop.mp3", word: "Red", volume: 0.3, dur: 0.5 }],
    },
    {
      say: ["Swoosh!", "Orange!", "Yellow!"],
      draw: ({ p, at }) => {
        const rb = rainbow(p, 1, [{ i: 1, at: at("Orange") - 0.2 }, { i: 2, at: at("Yellow") - 0.2 }]);
        return {
          svg: world(p, false) + rb.svg + pip(p, { brush: BANDS[2] }),
          js: rb.js + swish(p, at("Orange") - 0.2) + swish(p, at("Yellow") - 0.2) + look(p, 0, 6, -10) + hop(p, at("Yellow") + 0.6, 80),
        };
      },
      sfx: [{ file: "whoosh-short.mp3", word: "Orange", offset: -0.2, volume: 0.35 }, { file: "whoosh.mp3", word: "Yellow", offset: -0.2, volume: 0.35 }],
    },
    {
      say: ["Green!", "Blue!", "And purple too!"],
      draw: ({ p, at }) => {
        const rb = rainbow(p, 3, [{ i: 3, at: at("Green") - 0.15 }, { i: 4, at: at("Blue") - 0.15 }, { i: 5, at: at("purple") - 0.15 }]);
        return {
          svg: world(p, false) + rb.svg + pip(p, { brush: BANDS[5] }),
          js: rb.js + swish(p, at("Green") - 0.15) + swish(p, at("Blue") - 0.15) + swish(p, at("purple") - 0.15) + look(p, 0, 6, -10),
        };
      },
      sfx: [
        { file: "whoosh-short.mp3", word: "Green", offset: -0.15, volume: 0.35 },
        { file: "whoosh.mp3", word: "Blue", offset: -0.15, volume: 0.35 },
        { file: "whoosh-short.mp3", word: "purple", offset: -0.15, volume: 0.35 },
      ],
    },
    {
      say: ["And the whole world", "wakes up in colour!"],
      draw: ({ p, at }) => {
        const rb = rainbow(p, 6);
        let fl = "";
        for (let i = 0; i < 14; i++) fl += `tl.fromTo("#${p}-fl${i}", { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, ${f((at("colour") + 0.1 + i * 0.05) * 100) / 100});\n`;
        return {
          svg: world(p, false) + rb.svg + pip(p, { brush: BANDS[5] }) + label(p, "COLOUR!", 500, 120, "#ffd23f"),
          js:
            `tl.fromTo("#${p}-color", { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "sine.inOut" }, ${at("wakes")});\n` +
            `tl.fromTo("#${p}-sun", { y: 200 }, { y: 0, duration: 1.0, ease: "back.out(1.5)" }, ${at("wakes")});\n` +
            fl + pop(`#${p}-big`, at("colour"), "960px 460px") + look(p, at("wakes"), -8, -8) + hop(p, at("colour"), 160),
        };
      },
      sfx: [{ file: "sparkle.mp3", word: "wakes", volume: 0.35 }],
    },
    {
      say: ["Thank you, Pip!"],
      hold: 1.6,
      fadeOut: 0,
      draw: ({ p, dur, at }) => {
        const rb = rainbow(p, 6);
        const r = rng(9);
        let conf = "", js = "";
        for (let i = 0; i < 40; i++) {
          const x = 300 + r() * 1320, c = BANDS[i % 6], rot = Math.round(r() * 360);
          conf += `<g id="${p}-cf${i}"><rect x="${f(x)}" y="200" width="22" height="34" rx="4" fill="${c}" transform="rotate(${rot} ${f(x + 11)} 217)"/></g>`;
          js += `tl.fromTo("#${p}-cf${i}", { y: ${-200 - Math.round(r() * 300)} }, { y: ${900 + Math.round(r() * 400)}, duration: ${f(2.2 + r() * 1.2)}, ease: "none" }, ${f(r() * 0.6)});\n`;
        }
        return {
          svg: world(p, true) + rb.svg + conf + pip(p, { brush: BANDS[5] }),
          js: js + hop(p, at("Thank"), 150) + hop(p, at("Thank") + 1.2, 200) + blink(p, dur - 0.6),
        };
      },
      sfx: [{ file: "chime.mp3", word: "Pip", volume: 0.3 }],
    },
  ],
};
