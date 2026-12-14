// Style 1: a bedtime story. "The Fox Who Counted Stars".
// Slow, warm, low contrast; one calm British narrator; long holds; no music, two soft chimes.
import { rng, stars, f } from "../lib/art.mjs";

const SKY0 = "#101a3d", SKY1 = "#2b2f6b", MOON = "#fff1c7", FUR = "#e8773a", FUR2 = "#c95f2a", CREAM = "#fbeedd", INK = "#2a1d2e";

const sky = (p, dur, seed = 3, n = 70) => {
  const st = stars(p, n, rng(seed), { y0: 0, y1: 1000, dur });
  return {
    svg: `<defs>
        <linearGradient id="${p}-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SKY0}"/><stop offset="1" stop-color="${SKY1}"/></linearGradient>
        <radialGradient id="${p}-glow"><stop offset="0" stop-color="${MOON}" stop-opacity="0.55"/><stop offset="1" stop-color="${MOON}" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1920" height="2100" fill="url(#${p}-g)"/>
      ${st.svg}
      <circle cx="1330" cy="560" r="230" fill="url(#${p}-glow)"/>
      <g id="${p}-moon"><circle cx="1330" cy="560" r="82" fill="${MOON}"/><circle cx="1365" cy="535" r="72" fill="${SKY0}" opacity="0.9"/></g>`,
    js: st.js,
  };
};

const hills = `
  <ellipse cx="400" cy="1330" rx="900" ry="260" fill="#1b2d55"/>
  <ellipse cx="1600" cy="1360" rx="900" ry="280" fill="#182848"/>
  <ellipse cx="960" cy="1560" rx="1250" ry="440" fill="#14223f"/>
  <rect y="1700" width="1920" height="400" fill="#14223f"/>`;

// Sitting fox, head up. Origin of the fox group: paws at (960, 1135).
const fox = (p) => `
  <g id="${p}-fox">
    <g id="${p}-tail"><path d="M890 1120 C 760 1130 720 1030 790 980 C 820 1040 860 1080 905 1080 Z" fill="${FUR}"/>
      <path d="M790 980 C 770 1000 765 1030 780 1060 C 790 1035 800 1010 820 1000 Z" fill="${CREAM}"/></g>
    <ellipse cx="955" cy="1045" rx="88" ry="100" fill="${FUR}"/>
    <ellipse cx="985" cy="1055" rx="44" ry="72" fill="${CREAM}"/>
    <ellipse cx="930" cy="1135" rx="34" ry="14" fill="${FUR2}"/><ellipse cx="1000" cy="1135" rx="34" ry="14" fill="${FUR2}"/>
    <g id="${p}-head">
      <path d="M935 860 L915 770 L985 835 Z" fill="${FUR2}"/><path d="M1050 860 L1075 770 L1005 835 Z" fill="${FUR2}"/>
      <path d="M932 852 L922 795 L968 838 Z" fill="${INK}" opacity="0.5"/><path d="M1053 852 L1066 795 L1020 838 Z" fill="${INK}" opacity="0.5"/>
      <path d="M910 890 Q 992 800 1075 890 Q 1040 965 992 985 Q 945 965 910 890 Z" fill="${FUR}"/>
      <path d="M915 900 Q 950 925 992 985 Q 945 968 915 900 Z" fill="${CREAM}"/><path d="M1070 900 Q 1035 925 992 985 Q 1040 968 1070 900 Z" fill="${CREAM}"/>
      <circle cx="992" cy="978" r="10" fill="${INK}"/>
      <circle cx="960" cy="905" r="10" fill="${INK}"/><circle cx="1024" cy="905" r="10" fill="${INK}"/>
      <circle cx="964" cy="901" r="3" fill="#fff"/><circle cx="1028" cy="901" r="3" fill="#fff"/>
      <ellipse id="${p}-lidL" cx="960" cy="903" rx="15" ry="14" fill="${FUR}"/><ellipse id="${p}-lidR" cx="1024" cy="903" rx="15" ry="14" fill="${FUR}"/>
    </g>
  </g>`;

// lids: scaleY 0 = open, 1 = closed (hinged at the top of the eye)
const lidSet = (p, at, v, d = 0.25) => `tl.to(["#${p}-lidL", "#${p}-lidR"], { scaleY: ${v}, transformOrigin: "50% 0%", duration: ${d}, ease: "sine.inOut" }, ${f(at * 100) / 100});\n`;
const blink = (p, at) => lidSet(p, at, 1, 0.09) + lidSet(p, at + 0.12, 0, 0.12);
const breathe = (sel, dur, origin = "50% 100%") =>
  `tl.fromTo("${sel}", { scaleY: 1 }, { scaleY: 1.025, transformOrigin: "${origin}", duration: 1.6, ease: "sine.inOut", repeat: ${Math.max(1, Math.floor(dur / 1.6) - 1)}, yoyo: true }, 0);\n`;
const tailSway = (p, dur) =>
  `tl.fromTo("#${p}-tail", { rotation: -3 }, { rotation: 4, svgOrigin: "900 1110", duration: 2.2, ease: "sine.inOut", repeat: ${Math.max(1, Math.floor(dur / 2.2) - 1)}, yoyo: true }, 0);\n`;
const closeLids = (p) => `tl.set(["#${p}-lidL", "#${p}-lidR"], { scaleY: 0, transformOrigin: "50% 0%" }, 0);\n`;
const title = (p, text, y = 700) =>
  `<text id="${p}-title" x="960" y="${y}" font-family="EB Garamond" font-style="italic" font-weight="700" font-size="72" fill="${MOON}" text-anchor="middle" opacity="0">${text}</text>`;

export default {
  id: "bedtime-fox",
  title: "The Fox Who Counted Stars",
  voice: "bf_emma",
  speed: 0.86,
  ground: SKY0,
  lead: 0.6,
  hold: 1.3,
  fadeIn: 0.8,
  fadeOut: 0.6,
  tail: 1.2,
  captionWords: 5,
  captionStyle: { font: "EB Garamond", weight: 700, color: "#fbeedd", sizeV: 60, sizeH: 58, shadow: "0 2px 12px rgba(5,8,30,.9)" },
  frameVY: 140, // lift the hill above the vertical caption band
  underlay: "",
  scenes: [
    {
      say: "High on a quiet hill, a little fox named Juniper could not fall asleep.",
      draw: ({ p, dur, at }) => {
        const s = sky(p, dur, 3);
        return {
          svg: s.svg + hills + fox(p) + title(p, "The Fox Who Counted Stars"),
          js:
            s.js + closeLids(p) + breathe(`#${p}-fox`, dur) + tailSway(p, dur) +
            `tl.fromTo("#${p}-title", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.2, ease: "sine.out" }, 0.3);\n` +
            `tl.to("#${p}-title", { opacity: 0, duration: 0.8 }, ${f(dur - 1.6)});\n` +
            `tl.fromTo("#${p}-head", { rotation: 0 }, { rotation: -6, svgOrigin: "992 960", duration: 1.4, ease: "sine.inOut" }, ${at("asleep")});\n` +
            blink(p, 2.2) + blink(p, at("asleep") + 0.6),
        };
      },
      sfx: [{ file: "chime.mp3", at: 0.3, volume: 0.12 }],
    },
    {
      say: ["So she began to count the stars.", "One.", "Two.", "Three."],
      gap: 0.6,
      draw: ({ p, dur, at }) => {
        const s = sky(p, dur, 3);
        const big = [[700, 520], [960, 430], [1180, 600]];
        let svg = "", js = "";
        big.forEach(([x, y], i) => {
          svg += `<g id="${p}-b${i}" opacity="0"><circle cx="${x}" cy="${y}" r="46" fill="${MOON}" opacity="0.18"/><path d="M${x} ${y - 34} L${x + 9} ${y - 9} L${x + 34} ${y} L${x + 9} ${y + 9} L${x} ${y + 34} L${x - 9} ${y + 9} L${x - 34} ${y} L${x - 9} ${y - 9} Z" fill="${MOON}"/></g>`;
          const t = at(["one", "two", "three"][i]);
          js += `tl.fromTo("#${p}-b${i}", { opacity: 0, scale: 0.2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: 0.5, ease: "back.out(2.5)" }, ${t});\n`;
          js += `tl.to("#${p}-head", { rotation: ${[-14, -4, 8][i]}, svgOrigin: "992 960", duration: 0.5, ease: "sine.inOut" }, ${f(t - 0.25)});\n`;
        });
        return {
          svg: s.svg + svg + hills + fox(p),
          js: s.js + closeLids(p) + `tl.set("#${p}-head", { rotation: -6, svgOrigin: "992 960" }, 0);\n` + breathe(`#${p}-fox`, dur) + tailSway(p, dur) + js + blink(p, 1.0),
        };
      },
      sfx: [
        { file: "sparkle.mp3", word: "^one", volume: 0.14, dur: 0.8, fadeOut: 0.3 },
        { file: "sparkle.mp3", word: "^two", volume: 0.14, dur: 0.8, fadeOut: 0.3 },
        { file: "sparkle.mp3", word: "^three", volume: 0.14, dur: 0.8, fadeOut: 0.3 },
      ],
    },
    {
      say: "But the sky kept making more, and more, and Juniper's eyes grew heavy.",
      draw: ({ p, dur, at }) => {
        const s = sky(p, dur, 3);
        const more = stars(`${p}-m`, 90, rng(11), { y0: 0, y1: 1050, dur });
        let js = "";
        for (let i = 0; i < 90; i++) js += `tl.fromTo("#${p}-m-st${i}", { opacity: 0 }, { opacity: 0.9, duration: 0.4 }, ${f(0.4 + (i / 90) * (at("heavy") - 0.6))});\n`;
        return {
          svg: s.svg + more.svg + hills + fox(p),
          js:
            s.js + js + closeLids(p) + breathe(`#${p}-fox`, dur) + tailSway(p, dur) +
            `tl.fromTo("#${p}-head", { rotation: 8 }, { rotation: 4, svgOrigin: "992 960", duration: 2, ease: "sine.inOut" }, 0);\n` +
            blink(p, 1.4) + lidSet(p, at("eyes"), 0.6, 0.9) + lidSet(p, at("heavy") + 0.4, 0.2, 0.5) + lidSet(p, at("heavy") + 1.1, 0.75, 0.9),
        };
      },
    },
    {
      say: "An old owl whispered, you don't need to count them all. They will be here tomorrow.",
      draw: ({ p, dur, at }) => {
        const s = sky(p, dur, 3);
        const owl = `
          <path d="M300 780 C 450 770 600 800 760 790" stroke="#3a2a2a" stroke-width="26" stroke-linecap="round" fill="none"/>
          <g id="${p}-owl">
            <ellipse cx="610" cy="700" rx="70" ry="88" fill="#8a6a50"/><ellipse cx="610" cy="725" rx="46" ry="56" fill="#c9a87f"/>
            <path d="M548 630 L560 590 L585 622 Z M672 630 L660 590 L635 622 Z" fill="#8a6a50"/>
            <circle cx="585" cy="660" r="24" fill="${CREAM}"/><circle cx="635" cy="660" r="24" fill="${CREAM}"/>
            <circle cx="588" cy="662" r="11" fill="${INK}"/><circle cx="632" cy="662" r="11" fill="${INK}"/>
            <ellipse id="${p}-olid" cx="610" cy="650" rx="56" ry="20" fill="#8a6a50"/>
            <path d="M603 682 L617 682 L610 698 Z" fill="#e7b04a"/>
          </g>`;
        return {
          svg: s.svg + owl + hills + fox(p),
          js:
            s.js + closeLids(p) + lidSet(p, 0, 0.6, 0.01) + breathe(`#${p}-fox`, dur) + tailSway(p, dur) +
            `tl.fromTo("#${p}-olid", { scaleY: 1, transformOrigin: "50% 0%" }, { scaleY: 0.05, duration: 0.6, ease: "sine.out" }, 0.4);\n` +
            `tl.to("#${p}-olid", { scaleY: 1, duration: 0.1 }, ${f(at("tomorrow") + 0.2)});\n` +
            `tl.to("#${p}-olid", { scaleY: 0.05, duration: 0.15 }, ${f(at("tomorrow") + 0.35)});\n` +
            `tl.fromTo("#${p}-owl", { rotation: 0 }, { rotation: 6, svgOrigin: "610 780", duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: 1 }, ${at("whispered")});\n` +
            `tl.fromTo("#${p}-head", { rotation: 4 }, { rotation: -10, svgOrigin: "992 960", duration: 1.0, ease: "sine.inOut" }, ${at("whispered")});\n` +
            lidSet(p, at("need"), 0.1, 0.4) + lidSet(p, at("here") + 0.6, 0.7, 0.8),
        };
      },
    },
    {
      say: "Juniper curled her tail around her nose, warm and soft.",
      draw: ({ p, dur, at }) => {
        const s = sky(p, dur, 3);
        const curled = `
          <g id="${p}-curl" opacity="0">
            <ellipse cx="960" cy="1090" rx="150" ry="68" fill="${FUR}"/>
            <path d="M840 1110 C 830 1040 900 1010 960 1030 C 900 1050 870 1090 900 1130 Z" fill="${FUR2}"/>
            <path id="${p}-ctail" d="M1100 1120 C 1180 1110 1170 1010 1080 1040 C 1010 1060 980 1120 1030 1140 Z" fill="${FUR}"/>
            <path d="M1100 1120 C 1140 1110 1150 1075 1140 1055 C 1120 1080 1100 1095 1070 1100 Z" fill="${CREAM}"/>
            <path d="M925 1060 Q 940 1070 955 1060" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M880 1032 L866 985 L905 1018 Z" fill="${FUR2}"/>
          </g>`;
        const t = at("curled");
        return {
          svg: s.svg + hills + fox(p) + curled,
          js:
            s.js + closeLids(p) + lidSet(p, 0, 0.7, 0.01) +
            `tl.to("#${p}-fox", { opacity: 0, scaleY: 0.7, transformOrigin: "960px 1135px", duration: 1.2, ease: "sine.inOut" }, ${t});\n` +
            `tl.to("#${p}-curl", { opacity: 1, duration: 1.2, ease: "sine.inOut" }, ${f(t + 0.3)});\n` +
            `tl.fromTo("#${p}-curl", { scaleY: 1 }, { scaleY: 1.04, transformOrigin: "960px 1150px", duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: ${Math.max(1, Math.floor((dur - t) / 1.7) - 1)} }, ${f(t + 1.5)});\n`,
        };
      },
    },
    {
      say: "The moon tucked a cloud around the hill, and everything was still. Goodnight, little fox.",
      draw: ({ p, dur, at }) => {
        const s = sky(p, dur, 3);
        const cloud = (id, x, y, sc) =>
          `<g id="${id}"><g transform="translate(${x} ${y}) scale(${sc})"><ellipse cx="0" cy="0" rx="190" ry="60" fill="#c9c6e8" opacity="0.55"/><ellipse cx="-70" cy="-30" rx="90" ry="62" fill="#c9c6e8" opacity="0.55"/><ellipse cx="60" cy="-40" rx="110" ry="74" fill="#c9c6e8" opacity="0.55"/></g></g>`;
        const zz = `<g id="${p}-z" opacity="0"><text x="1060" y="1010" font-family="EB Garamond" font-style="italic" font-size="54" fill="${MOON}">z</text><text x="1095" y="960" font-family="EB Garamond" font-style="italic" font-size="68" fill="${MOON}">z</text></g>`;
        const curled = `
          <g id="${p}-curl">
            <ellipse cx="960" cy="1090" rx="150" ry="68" fill="${FUR}"/>
            <path d="M840 1110 C 830 1040 900 1010 960 1030 C 900 1050 870 1090 900 1130 Z" fill="${FUR2}"/>
            <path d="M1100 1120 C 1180 1110 1170 1010 1080 1040 C 1010 1060 980 1120 1030 1140 Z" fill="${FUR}"/>
            <path d="M1100 1120 C 1140 1110 1150 1075 1140 1055 C 1120 1080 1100 1095 1070 1100 Z" fill="${CREAM}"/>
            <path d="M925 1060 Q 940 1070 955 1060" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>
            <path d="M880 1032 L866 985 L905 1018 Z" fill="${FUR2}"/>
          </g>`;
        return {
          svg: `<g id="${p}-world">${s.svg}${hills}${curled}${cloud(`${p}-c1`, 520, 1180, 1.6)}${cloud(`${p}-c2`, 1450, 1200, 1.8)}${zz}</g>
            <rect id="${p}-night" width="1920" height="2100" fill="#05081a" opacity="0"/>
            ${title(p, "Goodnight.", 720)}`,
          js:
            s.js +
            `tl.fromTo("#${p}-world", { scale: 1.08, transformOrigin: "960px 1000px" }, { scale: 1, duration: ${dur}, ease: "sine.out" }, 0);\n` +
            `tl.fromTo("#${p}-c1", { x: -500, opacity: 0 }, { x: 0, opacity: 1, duration: 3.5, ease: "sine.out" }, ${at("cloud")});\n` +
            `tl.fromTo("#${p}-c2", { x: 500, opacity: 0 }, { x: 0, opacity: 1, duration: 3.5, ease: "sine.out" }, ${f(at("cloud") + 0.3)});\n` +
            `tl.fromTo("#${p}-curl", { scaleY: 1 }, { scaleY: 1.04, transformOrigin: "960px 1150px", duration: 1.7, ease: "sine.inOut", yoyo: true, repeat: ${Math.max(1, Math.floor(dur / 1.7) - 1)} }, 0);\n` +
            `tl.fromTo("#${p}-z", { opacity: 0, y: 10 }, { opacity: 0.85, y: -30, duration: 2.2, ease: "sine.out" }, ${at("still")});\n` +
            `tl.fromTo("#${p}-title", { opacity: 0 }, { opacity: 1, duration: 1.4, ease: "sine.inOut" }, ${f(at("goodnight") + 0.2)});\n` +
            `tl.to("#${p}-night", { opacity: 0.55, duration: 2.5, ease: "sine.in" }, ${f(dur - 2.8)});\n`,
        };
      },
      sfx: [{ file: "chime.mp3", word: "goodnight", offset: 0.2, volume: 0.1 }],
    },
  ],
};

