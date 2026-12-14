// Shared drawing helpers. All art is drawn in a 1920x1920 viewBox rendered with
// "xMidYMid slice", so the middle square (x 420-1500, y 420-1500) shows in both the
// vertical (1080x1920) and horizontal (1920x1080) cut. Keep subjects in y 450-1080:
// captions sit below that in both orientations.

// Seeded PRNG (mulberry32): every render draws the same picture.
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const f = (n) => Math.round(n * 10) / 10;

// A sine wave as an SVG path from x0 to x1.
export function sine(x0, x1, y, amp, wavelength, step = 6) {
  let d = `M${f(x0)} ${f(y)}`;
  for (let x = x0 + step; x <= x1; x += step) d += ` L${f(x)} ${f(y + amp * Math.sin(((x - x0) / wavelength) * Math.PI * 2))}`;
  return d;
}

// Wobbly closed blob around (cx, cy): for hand-drawn shapes.
export function blob(cx, cy, rx, ry, r, wobble = 0.08, n = 14) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + (r() * 2 - 1) * wobble;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  // Catmull-Rom to cubic Bezier, closed
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

// Star field: returns svg circles with ids p-st0.. and a twinkle js snippet.
export function stars(p, n, r, { x0 = 0, x1 = 1920, y0 = 0, y1 = 1100, dur = 10, color = "#fff8e0" } = {}) {
  let svg = "";
  let js = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), s = 1.5 + r() * 3.5;
    svg += `<circle id="${p}-st${i}" cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="${color}" opacity="${f(0.4 + r() * 0.6)}"/>`;
    if (i % 3 === 0) {
      const per = 0.8 + r() * 1.6;
      const reps = Math.max(1, Math.floor(dur / per / 2));
      js += `tl.to("#${p}-st${i}", { opacity: 0.15, duration: ${f(per)}, repeat: ${reps * 2 - 1}, yoyo: true, ease: "sine.inOut" }, ${f(r() * 0.8)});\n`;
    }
  }
  return { svg, js };
}

// Draw-on for a stroked path: dasharray must equal len.
export const drawOn = (sel, len, at, dur, ease = "power2.inOut") =>
  `tl.set("${sel}", { opacity: 0 }, 0);\n` +
  `tl.set("${sel}", { opacity: 1 }, ${at});\n` +
  `tl.fromTo("${sel}", { strokeDasharray: ${len}, strokeDashoffset: ${len} }, { strokeDashoffset: 0, duration: ${dur}, ease: "${ease}" }, ${at});\n`;

// Hand-drawn line boil: re-seed a feTurbulence 12x a second (deterministic).
export function boil(turbSel, dur, fps = 12, seeds = 4) {
  let js = "";
  for (let i = 0, t = 0; t < dur; i++, t = i / fps) js += `tl.set("${turbSel}", { attr: { seed: ${(i % seeds) + 1} } }, ${f(t * 1000) / 1000});\n`;
  return js;
}
