#!/usr/bin/env node
// unlimited-reels: film spec (films/<id>.mjs) -> HyperFrames project(s) in out/<id>-<orient>/
//
//   node tools/build.mjs films/koi-pond.mjs            # vertical + horizontal
//   node tools/build.mjs films/koi-pond.mjs --only v   # vertical only
//
// Steps: voice every scene line with local Kokoro TTS (cached), measure each clip,
// lay scenes back to back on the voice clock, write index.html + one composition per
// scene + one captions composition, copy GSAP and the sound effects into assets/.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HF = path.join(ROOT, "node_modules", ".bin", "hyperframes");

const args = process.argv.slice(2);
const specPath = args.find((a) => !a.startsWith("--"));
if (!specPath) {
  console.error("usage: node tools/build.mjs films/<id>.mjs [--only v|h]");
  process.exit(1);
}
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
const film = (await import(pathToFileURL(path.resolve(specPath)).href)).default;

// ---------- your own voice ----------
// Put recordings in recordings/<film id>/ named after the scene: s1.m4a, s2.wav ...
// A line written as pieces can be recorded as one file (s2.m4a) or one file per piece
// (s2-1.m4a, s2-2.m4a ...); per-piece files keep beats landing exactly on their words.
// Any format ffmpeg reads works (wav, mp3, m4a, ogg, webm). Missing files fall back to Kokoro.
const REC_DIR = path.join(ROOT, "recordings", film.id);
const REC_EXT = [".wav", ".mp3", ".m4a", ".aac", ".ogg", ".opus", ".webm", ".flac", ".mp4", ".mov"];
function findRecording(name) {
  for (const ext of REC_EXT) {
    const f = path.join(REC_DIR, name + ext);
    if (fs.existsSync(f)) return f;
  }
  return null;
}
if (args.includes("--script")) {
  console.log(`Recording script for "${film.title}". Save the files in recordings/${film.id}/\n`);
  film.scenes.forEach((s, i) => {
    const id = s.id || `s${i + 1}`;
    if (!s.say) return;
    if (Array.isArray(s.say)) {
      console.log(`${id}  (one file ${id}.m4a, or one per piece for exact beats)`);
      s.say.forEach((t, k) => console.log(`   ${id}-${k + 1}   ${t}`));
    } else console.log(`${id}   ${s.say}`);
  });
  console.log("\nTips: quiet room, phone 20 cm away, one take per file. Leading and trailing silence is trimmed for you.");
  process.exit(0);
}

// clean a recording: mono, trim silence at both ends, gentle high-pass, loudness to -16 LUFS
function useRecording(src) {
  const key = createHash("sha1").update(fs.readFileSync(src)).digest("hex").slice(0, 12);
  const out = path.join(ROOT, "cache", "vo", `rec-${key}.wav`);
  if (!fs.existsSync(out)) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const trim = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05";
    const af = `highpass=f=70,${trim},areverse,${trim},areverse,loudnorm=I=-16:TP=-1.5:LRA=11,apad=pad_dur=0.25`;
    execFileSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-vn", "-ac", "1", "-ar", "44100", "-af", af, out]);
  }
  console.log(`  using your recording ${path.relative(ROOT, src)}`);
  return { file: out, dur: probe(out) };
}

const ORIENTS = {
  v: { name: "vertical", W: 1080, H: 1920 },
  h: { name: "horizontal", W: 1920, H: 1080 },
};

// ---------- voice ----------
function probe(file) {
  return Number(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file])
      .toString()
      .trim(),
  );
}
function voice(text, voiceId, speed, rec = null) {
  if (rec) return useRecording(rec);
  const key = createHash("sha1").update(`${voiceId}|${speed}|${text}`).digest("hex").slice(0, 12);
  const out = path.join(ROOT, "cache", "vo", `${key}.wav`);
  if (!fs.existsSync(out)) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    execFileSync(HF, ["tts", "--voice", voiceId, "--speed", String(speed), "-o", out, "--", text], {
      cwd: ROOT,
      stdio: ["ignore", "ignore", "inherit"],
    });
  }
  return { file: out, dur: probe(out) };
}

// A line is a string, or an array of pieces voiced one by one and joined with a gap:
// each piece's span is then exact, so beats can land on it ("One." "Two." "Three.").
function voiceLine(say, voiceId, speed, gap, sceneId) {
  const whole = findRecording(sceneId);
  if (!Array.isArray(say) || (whole && !say.some((_, i) => findRecording(`${sceneId}-${i + 1}`)))) {
    const text = Array.isArray(say) ? say.join(" ") : say;
    const v = voice(text, voiceId, speed, whole);
    return { ...v, pieces: [{ text, start: 0, dur: v.dur }] };
  }
  const parts = say.map((t, i) => voice(t, voiceId, speed, findRecording(`${sceneId}-${i + 1}`)));
  const key = createHash("sha1").update(parts.map((x) => x.file).join("|") + gap).digest("hex").slice(0, 12);
  const out = path.join(ROOT, "cache", "vo", `join-${key}.wav`);
  if (!fs.existsSync(out)) {
    const inputs = parts.flatMap((x) => ["-i", x.file]);
    const chain = parts.map((_, i) => (i < parts.length - 1 ? `[${i}:a]apad=pad_dur=${gap}[a${i}];` : `[${i}:a]anull[a${i}];`)).join("");
    const cat = parts.map((_, i) => `[a${i}]`).join("") + `concat=n=${parts.length}:v=0:a=1[o]`;
    execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", chain + cat, "-map", "[o]", out]);
  }
  let t = 0;
  const pieces = parts.map((x, i) => {
    const pc = { text: say[i], start: t, dur: x.dur };
    t += x.dur + gap;
    return pc;
  });
  return { file: out, dur: probe(out), pieces };
}

// ---------- timing ----------
const lead = film.lead ?? 0.5; // silence before each line inside its scene
const r2 = (n) => Math.round(n * 1000) / 1000;
let t = 0;
const scenes = film.scenes.map((s, i) => {
  const id = s.id || `s${i + 1}`;
  const vo = s.say ? voiceLine(s.say, s.voice || film.voice, s.speed || film.speed || 1, s.gap ?? film.gap ?? 0.35, id) : null;
  const dur = r2(s.dur ?? (vo ? lead + vo.dur + (s.hold ?? film.hold ?? 0.7) : 3));
  const sc = { ...s, id, start: r2(t), dur, vo, voStart: r2(t + lead) };
  t += dur;
  return sc;
});
const total = r2(t + (film.tail ?? 0.6));
// the last scene's slot runs to the end of the video: a slot that ends early shows blank frames
scenes[scenes.length - 1].dur = r2(total - scenes[scenes.length - 1].start);

// words timed by character weight across their clip (no whisper model offline)
function timeWords(sc) {
  if (!sc.vo) return [];
  return sc.vo.pieces.flatMap((pc) => {
    const words = pc.text.split(/\s+/).filter(Boolean);
    const speak = Math.max(0.2, pc.dur - 0.25); // Kokoro leaves a short tail
    const weight = words.map((w) => w.replace(/[^\w']/g, "").length + 1.5 + (/[.!?]$/.test(w) ? 2.5 : /[,;:]$/.test(w) ? 1.2 : 0));
    const sum = weight.reduce((a, b) => a + b, 0);
    let acc = sc.voStart + pc.start + 0.05;
    return words.map((w, k) => {
      const d = (weight[k] / sum) * speak;
      const o = { text: w, start: r2(acc), end: r2(acc + d) };
      acc += d;
      return o;
    });
  });
}
scenes.forEach((sc) => (sc.words = timeWords(sc)));

function groupsFor(sc) {
  if (!sc.vo || film.captions === false || sc.captions === false) return [];
  const timed = sc.words;
  const max = film.captionWords ?? 4;
  const groups = [];
  let cur = [];
  for (const w of timed) {
    cur.push(w);
    if (cur.length >= max || /[.!?,;:]$/.test(w.text)) {
      groups.push(cur);
      cur = [];
    }
  }
  if (cur.length) groups.push(cur);
  // merge a dangling single word into the previous group of the same sentence
  return groups;
}

// ---------- html ----------
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Art is drawn once in a 1920x1920 space. Vertical shows x 420-1500 at full height;
// horizontal shows the full width at y (cy-540)-(cy+540), cy = film.frameCY (default 900).
// Text that must read in both cuts: x 470-1450, y 470-1080 (title-safe in both, above captions).
// film.frameVY shifts the vertical window down (draw backgrounds to 1920 + frameVY).
const viewBox = (O) => (O.name === "vertical" ? `420 ${film.frameVY ?? 0} 1080 1920` : `0 ${(film.frameCY ?? 900) - 540} 1920 1080`);

function sceneHtml(sc, O, idx) {
  const ctx = {
    p: sc.id, // id prefix
    dur: sc.dur,
    vo: sc.vo ? r2(sc.voStart - sc.start) : 0, // when the line starts, scene-local
    voDur: sc.vo ? sc.vo.dur : 0,
    orient: O.name,
    W: O.W,
    H: O.H,
    index: idx,
    start: sc.start, // global start, for motion that continues across cuts
    words: sc.words.map((w) => ({ text: w.text, start: r2(w.start - sc.start), end: r2(w.end - sc.start) })),
    // scene-local time of the first word matching re
    at: (re, k = 0) => {
      const m = sc.words.filter((w) => new RegExp(re, "i").test(w.text))[k];
      return m ? r2(m.start - sc.start) : r2(sc.voStart - sc.start);
    },
  };
  const art = sc.draw(ctx);
  const fadeIn = sc.fadeIn ?? film.fadeIn ?? 0.5;
  const fadeOut = sc.fadeOut ?? film.fadeOut ?? 0.45;
  return `<template>
  <style>
    #root { position: absolute; inset: 0; overflow: hidden; background: ${film.ground}; }
    #${sc.id}-art { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
    ${film.css || ""}
    ${art.css || ""}
  </style>
  <div id="root" data-composition-id="${sc.id}" data-width="${O.W}" data-height="${O.H}">
    <div id="${sc.id}-stage" style="position:absolute;inset:0" data-layout-allow-overflow>
      <svg id="${sc.id}-art" viewBox="${viewBox(O)}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" data-layout-ignore>
        ${typeof film.defs === "function" ? film.defs(sc.id) : film.defs || ""}
        ${art.svg}
        ${typeof film.underlay === "function" ? film.underlay(sc.id) : film.underlay || ""}
      </svg>
      ${art.html || ""}
    </div>
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      const P = "${sc.id}";
      ${fadeIn > 0 ? `tl.fromTo("#${sc.id}-stage", { opacity: ${idx === 0 && !film.fadeFirst ? 1 : 0} }, { opacity: 1, duration: ${fadeIn}, ease: "sine.out" }, 0);` : ""}
      ${art.js || ""}
      ${fadeOut > 0 ? `tl.to("#${sc.id}-stage", { opacity: 0, duration: ${fadeOut}, ease: "sine.in" }, ${r2(sc.dur - fadeOut - 0.04)});` : ""}
      window.__timelines["${sc.id}"] = tl;
    })();
  </script>
</template>
`;
}

// One caption group on screen at a time: each window ends where the next begins.
function windows(groups) {
  return groups.map((g, k) => {
    const start = r2(g[0].start - 0.08);
    let end = r2(g[g.length - 1].end + 0.12);
    if (groups[k + 1]) end = Math.min(end, r2(groups[k + 1][0].start - 0.08));
    return { start, end };
  });
}

function captionsHtml(O, groups) {
  const win = windows(groups);
  const C = film.captionStyle || {};
  const vertical = O.name === "vertical";
  const size = vertical ? (C.sizeV ?? 58) : (C.sizeH ?? 58);
  // vertical: caption bottom edge at y=1190, inside every 9:16 safe area; horizontal: 100px from bottom
  const bottom = vertical ? O.H - 1190 : 100;
  const items = groups
    .map((g, k) => {
      const { start, end } = win[k];
      const spans = g
        .map((w, j) => `<span id="c${k}-w${j}" class="w">${esc(w.text)}</span>`)
        .join(" ");
      return `    <div id="c${k}" class="clip cap" data-start="${start}" data-duration="${r2(end - start)}" data-track-index="1"><span id="c${k}-in" class="cap-in">${spans}</span></div>`;
    })
    .join("\n");
  const tweens = groups
    .map((g, k) => {
      const { start, end } = win[k];
      const lines = [
        `tl.fromTo("#c${k}-in", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.16, ease: "power2.out" }, ${start});`,
      ];
      if (C.highlight)
        g.forEach((w, j) =>
          lines.push(`tl.fromTo("#c${k}-w${j}", { color: "${C.color || "#fff"}" }, { color: "${C.highlight}", duration: 0.06 }, ${r2(w.start)});`),
        );
      lines.push(`tl.to("#c${k}-in", { opacity: 0, duration: 0.1, ease: "power2.in" }, ${r2(Math.max(end - 0.11, start + 0.17))});`);
      return lines.join("\n      ");
    })
    .join("\n      ");
  return `<template>
  <style>
    #root { position: absolute; inset: 0; pointer-events: none; }
    /* vertical: below y 840 TikTok's action rail leaves only x 120-780 clear */
    .cap { position: absolute; left: ${vertical ? 120 : 0}px; right: ${vertical ? 300 : 0}px; bottom: ${bottom}px; text-align: center; overflow: visible; }
    .cap-in {
      display: inline-block; max-width: ${vertical ? 650 : 1500}px;
      font-family: ${C.font || "Nunito"}, sans-serif; font-weight: ${C.weight || 800};
      font-size: ${size}px; line-height: 1.15; color: ${C.color || "#fff"};
      padding: ${C.bg ? "10px 26px 14px" : "0"}; border-radius: 22px; background: ${C.bg || "transparent"};
      text-shadow: ${C.shadow || "0 3px 0 rgba(0,0,0,.35), 0 0 18px rgba(0,0,0,.45)"};
      letter-spacing: ${C.tracking || "0"};
    }
    .w { display: inline; }
  </style>
  <div id="root" data-composition-id="captions" data-width="${O.W}" data-height="${O.H}" data-layout-allow-overlap>
${items}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      ${tweens}
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
`;
}

function indexHtml(O, groups) {
  const hosts = scenes
    .map(
      (sc) =>
        `      <div id="${sc.id}" data-composition-id="${sc.id}" data-composition-src="compositions/${sc.id}.html" data-start="${sc.start}" data-duration="${sc.dur}" data-track-index="1" data-track-kind="graphics" data-width="${O.W}" data-height="${O.H}"></div>`,
    )
    .join("\n");
  const vo = scenes
    .filter((sc) => sc.vo)
    .map(
      (sc) =>
        `      <audio id="vo-${sc.id}" class="clip" src="assets/vo/${sc.id}.wav" data-start="${sc.voStart}" data-duration="${r2(sc.vo.dur)}" data-track-index="3" data-volume="${film.voiceVolume ?? 1}"></audio>`,
    )
    .join("\n");
  const sfx = [];
  scenes.forEach((sc) =>
    (sc.sfx || []).forEach((e, k) => {
      // an effect lands at a scene-local time (at) or on a spoken word (word: regex, nth)
      const w = e.word ? sc.words.filter((x) => new RegExp(e.word, "i").test(x.text))[e.nth ?? 0] : null;
      const at = r2((w ? w.start : sc.start + (e.at ?? 0)) + (e.offset ?? 0));
      const d = r2(Math.min(e.dur ?? probe(path.join(ROOT, "lib", "sfx", e.file)), total - at));
      sfx.push(
        `      <audio id="fx-${sc.id}-${k}" class="clip" src="assets/sfx/${e.file}" data-start="${at}" data-duration="${d}" data-track-index="4" data-volume="${e.volume ?? 0.35}"${e.fadeOut ? ` data-fade-out="${e.fadeOut}"` : ""}></audio>`,
      );
    }),
  );
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${O.W}, height=${O.H}" />
    <title>${esc(film.title)} (${O.name})</title>
    <script src="assets/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${O.W}px; height: ${O.H}px; overflow: hidden; background: ${film.ground}; }
      #root { position: relative; width: 100%; height: 100%; }
      #captions { z-index: 10; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="${O.W}" data-height="${O.H}">
${hosts}
${groups.length ? `      <div id="captions" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${total}" data-track-index="2" data-track-kind="captions" data-width="${O.W}" data-height="${O.H}"></div>` : ""}
${vo}
${sfx.join("\n")}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
}

// ---------- write ----------
const groups = scenes.flatMap(groupsFor);
for (const key of only ? [only] : film.orients || ["v", "h"]) {
  const O = ORIENTS[key];
  const dir = path.join(ROOT, "out", `${film.id}-${O.name}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, "compositions"), { recursive: true });
  fs.mkdirSync(path.join(dir, "assets", "vo"), { recursive: true });
  fs.mkdirSync(path.join(dir, "assets", "sfx"), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "lib", "gsap.min.js"), path.join(dir, "assets", "gsap.min.js"));
  for (const sc of scenes) {
    if (sc.vo) fs.copyFileSync(sc.vo.file, path.join(dir, "assets", "vo", `${sc.id}.wav`));
    for (const e of sc.sfx || []) fs.copyFileSync(path.join(ROOT, "lib", "sfx", e.file), path.join(dir, "assets", "sfx", e.file));
    fs.writeFileSync(path.join(dir, "compositions", `${sc.id}.html`), sceneHtml(sc, O, scenes.indexOf(sc)));
  }
  if (groups.length) fs.writeFileSync(path.join(dir, "compositions", "captions.html"), captionsHtml(O, groups));
  fs.writeFileSync(path.join(dir, "index.html"), indexHtml(O, groups));
  fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify({ id: `${film.id}-${O.name}`, name: `${film.title} (${O.name})` }, null, 2));
  fs.writeFileSync(
    path.join(dir, "hyperframes.json"),
    JSON.stringify({ paths: { blocks: "compositions", components: "compositions/components", assets: "assets" } }, null, 2),
  );
  console.log(`built ${path.relative(ROOT, dir)}  ${total}s  ${scenes.length} scenes  ${groups.length} caption groups`);
}
