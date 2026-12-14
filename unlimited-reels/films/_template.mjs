// Copy to films/<id>.mjs, fill in, then: tools/render.sh films/<id>.mjs
// Art is drawn in a 1920x1920 space. Text that must read in both cuts: x 470-1450, y 470-1080.
// Draw backgrounds to y 2100 when you set frameVY.
import { rng, f, sine, blob, stars, drawOn, boil } from "../lib/art.mjs";

export default {
  id: "my-film",
  title: "My Film",
  voice: "af_heart", // Kokoro: af_heart af_nova af_sky am_adam am_michael bf_emma bf_isabella bm_george
  speed: 1.0,
  ground: "#101418", // page colour under every scene
  lead: 0.4, // silence before each line, inside its scene
  hold: 0.8, // silence after each line
  gap: 0.35, // between pieces when `say` is an array
  fadeIn: 0.4,
  fadeOut: 0.3, // 0 = hard cut (use when the world continues across scenes)
  frameVY: 0, // shift the vertical window down (lifts the subject above the caption band)
  frameCY: 900, // centre of the horizontal window
  captionWords: 4,
  captionStyle: { font: "Nunito", weight: 800, color: "#fff", highlight: "#ffd23f", bg: null },
  scenes: [
    {
      // a string, or an array of pieces voiced separately so beats land exactly on them
      say: ["First line.", "Beat!"],
      // ctx: p (id prefix), dur, start (global), vo, voDur, words[], at(regex) -> local time
      draw: ({ p, dur, at }) => ({
        svg: `<rect width="1920" height="2100" fill="#223"/><circle id="${p}-dot" cx="960" cy="800" r="80" fill="#fc3"/>`,
        js: `tl.fromTo("#${p}-dot", { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.4, ease: "back.out(3)" }, ${at("Beat")});\n`,
      }),
      sfx: [{ file: "pop.mp3", word: "Beat", volume: 0.3 }], // lib/sfx/*.mp3
    },
  ],
};
