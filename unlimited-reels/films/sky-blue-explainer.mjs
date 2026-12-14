// Style 5: a 20-second explainer. "Why is the sky blue?"
// One idea: air scatters short (blue) waves far more than long (red) ones.
// Rayleigh scattering goes as 1/wavelength^4: (700 nm / 450 nm)^4 = 5.9, "about six times".
import { sine, drawOn, f } from "../lib/art.mjs";

const NAVY = "#0d1b2e", INK = "#f4efe6", BLUE = "#4aa8ff", RED = "#ff5a4e", SUN = "#ffd166";
const label = (id, x, y, text, size = 46, fill = INK, anchor = "middle", weight = 800) =>
  `<text id="${id}" x="${x}" y="${y}" font-family="Outfit" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" opacity="0">${text}</text>`;
const show = (sel, at, d = 0.3) => `tl.fromTo("${sel}", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: ${d}, ease: "power3.out" }, ${at});\n`;

const sunSvg = (p, cx, cy) => {
  let rays = "";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    rays += `<line x1="${f(cx + Math.cos(a) * 120)}" y1="${f(cy + Math.sin(a) * 120)}" x2="${f(cx + Math.cos(a) * 165)}" y2="${f(cy + Math.sin(a) * 165)}" stroke="${SUN}" stroke-width="14" stroke-linecap="round"/>`;
  }
  return `<g id="${p}-sun"><g id="${p}-rays">${rays}</g><circle cx="${cx}" cy="${cy}" r="92" fill="${SUN}"/></g>`;
};

const RAINBOW = ["#ff5a4e", "#ff9f43", "#ffd166", "#5fd37a", "#4aa8ff", "#7d6bff"];

export default {
  id: "sky-blue-explainer",
  title: "Why Is the Sky Blue?",
  voice: "am_adam",
  speed: 1.0,
  ground: NAVY,
  lead: 0.35,
  hold: 1.25,
  fadeIn: 0.25,
  fadeOut: 0.2,
  captionWords: 4,
  // the vertical cut shows y 1100-1920 too (under the platform UI): a quiet floor there
  underlay: (p) => p === "s4" ? "" : `<rect y="1240" width="1920" height="680" fill="#13263f"/><rect y="1240" width="1920" height="6" fill="${INK}" opacity="0.12"/>`,
  captionStyle: { font: "Outfit", weight: 800, color: INK, highlight: SUN, sizeV: 56, sizeH: 56 },
  scenes: [
    {
      say: "Why is the sky blue, when sunlight is white?",
      draw: ({ p, dur }) => ({
        svg: `
          <rect width="1920" height="1920" fill="${NAVY}"/>
          ${sunSvg(p, 680, 840)}
          <path id="${p}-beam" d="M800 900 L1180 1040" stroke="#ffffff" stroke-width="18" stroke-linecap="round" fill="none"/>
          <g id="${p}-q"><text x="1290" y="980" font-family="Archivo Black" font-size="300" fill="${BLUE}" text-anchor="middle">?</text></g>
          ${label(`${p}-t`, 960, 580, "WHY IS THE SKY BLUE?", 76, INK, "middle", 900)}
          `,
        js:
          show(`#${p}-t`, 0.05) +
          `tl.fromTo("#${p}-sun", { scale: 0.6, transformOrigin: "680px 840px" }, { scale: 1, duration: 0.6, ease: "back.out(2)" }, 0);\n` +
          `tl.to("#${p}-rays", { rotation: 30, svgOrigin: "680 840", duration: ${dur}, ease: "none" }, 0);\n` +
          drawOn(`#${p}-beam`, 420, 0.5, 0.7) +
          `tl.fromTo("#${p}-q", { scale: 0, transformOrigin: "1290px 880px" }, { scale: 1, duration: 0.45, ease: "back.out(3)" }, 1.4);\n`,
      }),
      sfx: [{ file: "whoosh-short.mp3", at: 0.5, volume: 0.25 }],
    },
    {
      say: "White light is every colour mixed together.",
      draw: ({ p }) => {
        let fan = "", js = "";
        RAINBOW.forEach((c, i) => {
          const y2 = 640 + i * 70;
          fan += `<path id="${p}-r${i}" d="M1000 820 L1440 ${y2}" stroke="${c}" stroke-width="22" stroke-linecap="round" fill="none"/>`;
          js += drawOn(`#${p}-r${i}`, 500, f(0.9 + i * 0.07), 0.55);
        });
        return {
          svg: `
            <rect width="1920" height="1920" fill="${NAVY}"/>
            <path id="${p}-in" d="M380 820 L930 820" stroke="#fff" stroke-width="22" stroke-linecap="round" fill="none"/>
            ${fan}
            <path id="${p}-prism" d="M960 690 L1080 930 L840 930 Z" fill="#cfe8ff" fill-opacity="0.25" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
            ${label(`${p}-l1`, 640, 770, "white light", 48)}
            ${label(`${p}-l2`, 960, 580, "WHITE = ALL COLOURS", 64, SUN, "middle", 900)}`,
          js:
            drawOn(`#${p}-in`, 550, 0.1, 0.6) +
            show(`#${p}-l1`, 0.3) +
            `tl.fromTo("#${p}-prism", { scale: 0.7, opacity: 0, transformOrigin: "960px 840px" }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" }, 0.05);\n` +
            js +
            show(`#${p}-l2`, 1.6),
        };
      },
      sfx: [{ file: "sparkle.mp3", at: 0.9, volume: 0.25 }],
    },
    {
      say: "Air scatters short blue waves about six times more than long red ones.",
      draw: ({ p, dur }) => {
        // a molecule in the middle; red long wave passes straight through, blue short wave scatters
        let spray = "", js = "";
        for (let i = 0; i < 10; i++) {
          const a = (-115 + i * 25) * (Math.PI / 180);
          const x2 = 960 + Math.cos(a) * 230, y2 = 850 + Math.sin(a) * 230;
          spray += `<path id="${p}-s${i}" d="M${f(960 + Math.cos(a) * 60)} ${f(850 + Math.sin(a) * 60)} L${f(x2)} ${f(y2)}" stroke="${BLUE}" stroke-width="12" stroke-linecap="round" fill="none"/>`;
          js += drawOn(`#${p}-s${i}`, 175, f(1.4 + (i % 5) * 0.08), 0.5, "power2.out");
        }
        return {
          svg: `
            <rect width="1920" height="1920" fill="${NAVY}"/>
            <clipPath id="${p}-clipR"><rect x="300" y="600" width="1320" height="120"/></clipPath>
            <clipPath id="${p}-clipB"><rect x="300" y="790" width="660" height="120"/></clipPath>
            <g clip-path="url(#${p}-clipR)"><path id="${p}-red" d="${sine(-300, 2200, 660, 36, 260)}" stroke="${RED}" stroke-width="12" fill="none"/></g>
            <g clip-path="url(#${p}-clipB)"><path id="${p}-blue" d="${sine(-300, 2200, 850, 36, 90)}" stroke="${BLUE}" stroke-width="12" fill="none"/></g>
            ${spray}
            <circle id="${p}-mol" cx="960" cy="850" r="46" fill="${INK}"/>
            <circle cx="945" cy="835" r="14" fill="${NAVY}" opacity="0.25"/>
            ${label(`${p}-lr`, 480, 590, "red: long waves", 44, RED, "start")}
            ${label(`${p}-lb`, 480, 960, "blue: short waves", 44, BLUE, "start")}
            ${label(`${p}-lm`, 1440, 590, "≈ 6× more", 60, SUN, "end", 900)}
            <text x="480" y="1010" font-family="Outfit" font-size="30" fill="${INK}" opacity="0.6" text-anchor="start" id="${p}-ln">(450 vs 700 nm)</text>`,
          js:
            `tl.fromTo("#${p}-red", { x: 0 }, { x: 520, duration: ${dur}, ease: "none" }, 0);\n` +
            `tl.fromTo("#${p}-blue", { x: 0 }, { x: 360, duration: ${dur}, ease: "none" }, 0);\n` +
            show(`#${p}-lr`, 0.1) +
            show(`#${p}-lb`, 0.5) +
            `tl.fromTo("#${p}-mol", { scale: 0, transformOrigin: "960px 850px" }, { scale: 1, duration: 0.35, ease: "back.out(3)" }, 0.9);\n` +
            js +
            show(`#${p}-lm`, 2.2) +
            `tl.fromTo("#${p}-ln", { opacity: 0 }, { opacity: 0.6, duration: 0.3 }, 2.5);\n`,
        };
      },
      sfx: [{ file: "pop.mp3", at: 0.9, volume: 0.3 }],
    },
    {
      say: "So scattered blue reaches your eyes from every direction. The whole sky glows.",
      fadeOut: 0,
      hold: 1.6,
      draw: ({ p, dur }) => {
        let arrows = "", js = "";
        const eye = [960, 935];
        for (let i = 0; i < 9; i++) {
          const a = (-160 + i * 17.5) * (Math.PI / 180);
          const sx = eye[0] + Math.cos(a) * 340, sy = eye[1] + Math.sin(a) * 340;
          const ex = eye[0] + Math.cos(a) * 90, ey = eye[1] + Math.sin(a) * 90;
          arrows += `<path id="${p}-a${i}" d="M${f(sx)} ${f(sy)} L${f(ex)} ${f(ey)}" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.9"/>`;
          js += drawOn(`#${p}-a${i}`, 250, f(0.5 + i * 0.09), 0.6, "power2.in");
        }
        return {
          svg: `
            <defs><linearGradient id="${p}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7fe0"/><stop offset="1" stop-color="#9fd4ff"/></linearGradient></defs>
            <rect width="1920" height="1920" fill="${NAVY}"/>
            <rect id="${p}-skyfill" width="1920" height="1100" fill="url(#${p}-sky)" opacity="0"/>
            <rect y="1100" width="1920" height="820" fill="#2b6b45"/><rect id="${p}-skyfill-pad" y="0" width="0" height="0"/>
            ${arrows}
            <g id="${p}-kid">
              <circle cx="960" cy="950" r="46" fill="#f2c9a0"/>
              <circle cx="945" cy="940" r="6" fill="${NAVY}"/><circle cx="975" cy="940" r="6" fill="${NAVY}"/>
              <path d="M946 968 Q960 978 974 968" stroke="${NAVY}" stroke-width="6" fill="none" stroke-linecap="round"/>
              <rect x="918" y="994" width="84" height="110" rx="32" fill="${SUN}"/>
            </g>
            ${label(`${p}-end`, 960, 560, "BLUE SCATTERS MOST", 76, "#ffffff", "middle", 900)}`,
          js:
            js +
            `tl.to("#${p}-skyfill", { opacity: 1, duration: 1.4, ease: "sine.inOut" }, 1.6);\n` +
            `tl.fromTo("#${p}-kid", { y: 30 }, { y: 0, duration: 0.5, ease: "back.out(2)" }, 0);\n` +
            show(`#${p}-end`, 2.6, 0.4),
        };
      },
      sfx: [{ file: "chime.mp3", at: 2.6, volume: 0.25 }],
    },
  ],
};
