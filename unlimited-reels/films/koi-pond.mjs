// Style 3: a koi pond. Ambient, top-down, unhurried. One pond is drawn in every scene and
// every fish's angle is a function of the film's global clock, so the cuts are invisible
// (scenes use no fades) and the koi keep swimming straight through them.
import { rng, f, blob } from "../lib/art.mjs";

const WATER0 = "#0e3b47", WATER1 = "#1f6f78", CREAM = "#f6efe2";
const CX = 960, CY = 900;

// [orbit radius, degrees per second (sign = direction), phase, palette, scale, centre offset]
const KOI = [
  [170, 6.0, 0, ["#ff7b2e", "#fff6ea", "#ff7b2e"], 1.0, [-200, -60]],
  [260, 4.5, 72, ["#fff6ea", "#e8432e", "#fff6ea"], 1.15, [180, 80]],
  [350, 5.2, 150, ["#ffb02e", "#ffb02e", "#2a2a2a"], 1.1, [0, 0]],
  [420, -3.5, 230, ["#fff6ea", "#2a2a2a", "#ff7b2e"], 1.25, [-40, 40]],
  [220, 7.0, 300, ["#e8432e", "#fff6ea", "#e8432e"], 0.9, [160, -140]],
]

// a koi pointing along +x, about 200 long at scale 1
function koi(id, [a, b, c]) {
  return `
    <g opacity="0.22" transform="translate(16 22)"><path d="M90 0 C 70 -34 -20 -38 -66 -10 L -100 0 L -66 10 C -20 38 70 34 90 0 Z" fill="#031c22"/></g>
    <g id="${id}-tail"><path d="M-62 0 C -90 -10 -115 -40 -135 -34 C -120 -10 -120 10 -135 34 C -115 40 -90 10 -62 0 Z" fill="${a}" opacity="0.92"/></g>
    <ellipse cx="18" cy="-30" rx="26" ry="9" transform="rotate(-35 18 -30)" fill="${a}" opacity="0.85"/>
    <ellipse cx="18" cy="30" rx="26" ry="9" transform="rotate(35 18 30)" fill="${a}" opacity="0.85"/>
    <path d="M90 0 C 70 -34 -20 -38 -66 -10 L -80 0 L -66 10 C -20 38 70 34 90 0 Z" fill="${a}"/>
    <path d="M60 -18 C 30 -30 0 -20 -10 0 C 0 20 30 30 60 18 C 45 6 45 -6 60 -18 Z" fill="${b}"/>
    <ellipse cx="-30" cy="0" rx="22" ry="12" fill="${c}" opacity="0.9"/>
    <circle cx="70" cy="-11" r="4" fill="#1a1a1a"/><circle cx="70" cy="11" r="4" fill="#1a1a1a"/>`;
}

function pond(p, start, dur) {
  const r = rng(21);
  let svg = `<defs>
      <radialGradient id="${p}-w" cx="50%" cy="47%" r="60%"><stop offset="0" stop-color="${WATER1}"/><stop offset="1" stop-color="${WATER0}"/></radialGradient>
    </defs>
    <rect width="1920" height="2100" fill="url(#${p}-w)"/>`;
  // pebbles on the floor of the pond, under the water
  for (let i = 0; i < 60; i++) svg += `<ellipse cx="${f(r() * 1920)}" cy="${f(r() * 2000)}" rx="${f(6 + r() * 16)}" ry="${f(5 + r() * 10)}" fill="#0a2f38" opacity="0.5"/>`;
  let js = "";
  // koi
  KOI.forEach((k, i) => {
    const [rad, w, ph, pal, sc, [ox, oy]] = k;
    const cx = CX + ox, cy = CY + oy;
    const a0 = ph + w * start, a1 = ph + w * (start + dur);
    // fish faces along the tangent: +90 for clockwise (w>0), -90 for counter-clockwise
    svg += `<g id="${p}-k${i}"><g transform="translate(${cx + rad} ${cy}) rotate(${w > 0 ? 90 : -90}) scale(${sc})">${koi(`${p}-k${i}`, pal)}</g></g>`;
    js += `tl.fromTo("#${p}-k${i}", { rotation: ${f(a0)} }, { rotation: ${f(a1)}, svgOrigin: "${cx} ${cy}", duration: ${dur}, ease: "none" }, 0);\n`;
    // tail beat: phase from the global clock so it continues across cuts
    const per = 0.55 + i * 0.07, reps = Math.ceil(dur / per) + 1;
    const startSide = Math.floor(start / per) % 2 === 0 ? -14 : 14;
    js += `tl.fromTo("#${p}-k${i}-tail", { rotation: ${startSide} }, { rotation: ${-startSide}, transformOrigin: "100% 50%", duration: ${per}, ease: "sine.inOut", repeat: ${reps}, yoyo: true }, 0);\n`;
  });
  // lily pads, drifting a few degrees on the global clock
  const pads = [[560, 560, 120], [1360, 520, 95], [1420, 1180, 130], [520, 1260, 105], [1000, 340, 80], [860, 1560, 120], [1500, 1650, 90], [400, 1800, 110], [1250, 200, 90]];
  pads.forEach(([x, y, s], i) => {
    const notch = r() * 360;
    const flower = i % 3 === 0
      ? `<g><circle cx="${x + s * 0.2}" cy="${y - s * 0.15}" r="${f(s * 0.32)}" fill="#f7b8cf"/><circle cx="${x + s * 0.2}" cy="${y - s * 0.15}" r="${f(s * 0.18)}" fill="#fde2ec"/><circle cx="${x + s * 0.2}" cy="${y - s * 0.15}" r="${f(s * 0.07)}" fill="#ffd66b"/></g>`
      : "";
    svg += `<g id="${p}-pad${i}"><ellipse cx="${x + 14}" cy="${y + 18}" rx="${s}" ry="${s * 0.95}" fill="#031c22" opacity="0.25"/>
      <path d="M${x} ${y} L${f(x + Math.cos((notch * Math.PI) / 180) * s)} ${f(y + Math.sin((notch * Math.PI) / 180) * s * 0.95)} A ${s} ${f(s * 0.95)} 0 1 0 ${f(x + Math.cos(((notch + 28) * Math.PI) / 180) * s)} ${f(y + Math.sin(((notch + 28) * Math.PI) / 180) * s * 0.95)} Z" fill="${i % 2 ? "#4f9a52" : "#5fae5c"}"/>
      <path d="M${x} ${y} L${f(x + Math.cos(((notch + 180) * Math.PI) / 180) * s * 0.8)} ${f(y + Math.sin(((notch + 180) * Math.PI) / 180) * s * 0.75)}" stroke="#3f8443" stroke-width="3"/>${flower}</g>`;
    const w = (i % 2 ? 1 : -1) * 0.6;
    js += `tl.fromTo("#${p}-pad${i}", { rotation: ${f(w * start)} }, { rotation: ${f(w * (start + dur))}, svgOrigin: "${x} ${y}", duration: ${dur}, ease: "none" }, 0);\n`;
  });
  // surface light: soft bands drifting on the global clock
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 330, x0 = -200 + ((start * 12 + i * 170) % 400);
    svg += `<ellipse id="${p}-lt${i}" cx="960" cy="${y}" rx="900" ry="34" fill="#bff3f0" opacity="0.05" transform="rotate(-12 960 ${y})"/>`;
    js += `tl.fromTo("#${p}-lt${i}", { x: ${f(x0)} }, { x: ${f(x0 + dur * 12)}, duration: ${dur}, ease: "none" }, 0);\n`;
  }
  return { svg, js };
}

// rings spreading from (x, y) starting at t
const rings = (p, x, y, t, n = 3) => {
  let svg = "", js = "";
  for (let i = 0; i < n; i++) {
    svg += `<circle id="${p}-ring${i}" cx="${x}" cy="${y}" r="120" fill="none" stroke="#d9fbf6" stroke-width="5" opacity="0"/>`;
    js += `tl.fromTo("#${p}-ring${i}", { scale: 0.05, opacity: 0.7, transformOrigin: "50% 50%" }, { scale: ${f(1.6 + i * 0.5)}, opacity: 0, duration: 3.2, ease: "sine.out" }, ${f((t + i * 0.45) * 100) / 100});\n`;
  }
  return { svg, js };
};

const scene = (extra) => ({ p, dur, start, at, ...rest }) => {
  const pd = pond(p, start, dur);
  const ex = extra ? extra({ p, dur, start, at, ...rest }) : { svg: "", js: "" };
  return { svg: pd.svg + ex.svg, js: pd.js + ex.js };
};

export default {
  id: "koi-pond",
  title: "Koi Pond",
  voice: "bf_isabella",
  speed: 0.84,
  ground: WATER0,
  lead: 0.9,
  hold: 1.6,
  gap: 1.1,
  fadeIn: 0,
  fadeOut: 0,
  tail: 0.4,
  frameCY: 960,
  captionWords: 5,
  captionStyle: { font: "EB Garamond", weight: 600, color: CREAM, sizeV: 60, sizeH: 58, shadow: "0 2px 14px rgba(2,20,26,.95)" },
  scenes: [
    {
      say: "Morning, on the koi pond.",
      draw: scene(({ p, dur }) => ({
        svg: `<rect id="${p}-dawn" width="1920" height="2100" fill="#020d12"/>
          <text id="${p}-t" x="960" y="760" font-family="EB Garamond" font-style="italic" font-weight="600" font-size="120" fill="${CREAM}" text-anchor="middle" opacity="0" style="paint-order:stroke" stroke="#02141a" stroke-width="10" stroke-opacity="0.35">Koi Pond</text>`,
        js:
          `tl.fromTo("#${p}-dawn", { opacity: 0.8 }, { opacity: 0, duration: 1.6, ease: "sine.inOut" }, 0);\n` +
          `tl.fromTo("#${p}-t", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 1.6, ease: "sine.out" }, 0.8);\n` +
          `tl.to("#${p}-t", { opacity: 0, duration: 1.2, ease: "sine.in" }, ${f(dur - 1.3)});\n`,
      })),
      sfx: [{ file: "chime.mp3", at: 0.6, volume: 0.08 }],
    },
    { say: "Orange and white, they drift beneath the lily pads.", draw: scene() },
    {
      say: ["A petal falls.", "The water answers, in rings."],
      draw: scene(({ p, at }) => {
        const t = at("falls") + 0.4, x = 1180, y = 820;
        const rg = rings(p, x, y, t);
        return {
          svg: `<g id="${p}-petal"><path d="M${x} ${y - 26} C ${x + 26} ${y - 20} ${x + 20} ${y + 20} ${x} ${y + 26} C ${x - 14} ${y + 8} ${x - 14} ${y - 8} ${x} ${y - 26} Z" fill="#f7b8cf"/></g>${rg.svg}`,
          js:
            `tl.fromTo("#${p}-petal", { scale: 2.4, x: -160, y: -260, opacity: 0, rotation: -80, transformOrigin: "50% 50%" }, { scale: 1, x: 0, y: 0, opacity: 1, rotation: 0, duration: 1.6, ease: "sine.inOut" }, ${Math.max(0, f((t - 1.6) * 100) / 100)});\n` +
            `tl.to("#${p}-petal", { x: 40, y: 18, rotation: 25, duration: 6, ease: "sine.out" }, ${t});\n` +
            rg.js,
        };
      }),
      sfx: [{ file: "pop.mp3", word: "falls", offset: 0.4, volume: 0.06, dur: 0.4 }],
    },
    { say: "Nothing here is in a hurry.", draw: scene() },
    {
      say: ["Breathe in.", "Breathe out."],
      gap: 2.2,
      draw: scene(({ p, at }) => {
        // a slow light swell on the in-breath, settling on the out-breath
        return {
          svg: `<rect id="${p}-glow" width="1920" height="2100" fill="#bff3f0" opacity="0"/>`,
          js:
            `tl.to("#${p}-glow", { opacity: 0.09, duration: 2.0, ease: "sine.inOut" }, ${at("in")});\n` +
            `tl.to("#${p}-glow", { opacity: 0, duration: 2.4, ease: "sine.inOut" }, ${at("out")});\n`,
        };
      }),
    },
    {
      say: "Stay as long as you like.",
      hold: 3.2,
      draw: scene(({ p, dur, at }) => {
        const rg = rings(p, 760, 1000, at("long") + 0.3, 2);
        return {
          svg: rg.svg + `<rect id="${p}-dusk" width="1920" height="2100" fill="#020d12" opacity="0"/>`,
          js: rg.js + `tl.to("#${p}-dusk", { opacity: 1, duration: 2.0, ease: "sine.in" }, ${f(dur - 2.1)});\n`,
        };
      }),
    },
  ],
};
