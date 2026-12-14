---
name: unlimited-reels
description: Turn a one-sentence idea into a finished animated reel (MP4) rendered locally with HyperFrames and Node 22+, free and offline. It plans the film, writes the script, voices it with local Kokoro TTS, draws every scene in code (SVG + GSAP), checks the frames and renders vertical 9:16 and horizontal 16:9 cuts. Use for bedtime stories, kids' animations, ambient loops (koi pond), illustrated storybook shorts and short explainers, or when asked for "a reel", "an animated short", "a video from this sentence" or "the next film".
---

# unlimited-reels

One sentence in, an MP4 out. Everything runs locally: HyperFrames renders HTML to video frame by frame in headless Chrome, Kokoro speaks the lines, and the art is drawn in code. No API keys are needed.

The project lives in `unlimited-reels/` (this skill's folder is `unlimited-reels/skill/unlimited-reels/`):

```
tools/build.mjs    film spec -> HyperFrames projects out/<id>-vertical, out/<id>-horizontal
tools/render.sh    build + check + render -> renders/<id>-<orientation>.mp4
lib/art.mjs        seeded rng, sine, blob, stars, drawOn, boil (hand-drawn line boil)
lib/sfx/           free sound effects (Pixabay licence, see CREDITS.md)
films/*.mjs        one file per film: the plan, the script and the drawing code
films/_template.mjs
PLANS.md           each film's plan and script
PROMPTS.md         the prompts, in order: setup, plan, voice, build, fix, render, next film
```

## 0. Setup (once)

```bash
node -v                                  # 22 or later
cd unlimited-reels && npm install        # hyperframes (pinned) + gsap
pip install kokoro-onnx soundfile        # local voice
npx hyperframes doctor                   # FFmpeg, FFprobe, Chrome must be ok
npx hyperframes tts "Testing." -o /tmp/t.wav   # first run downloads the Kokoro model
```

If `doctor` fails on FFmpeg, install it (`apt install ffmpeg` or `brew install ffmpeg`). Kokoro needs network access once to fetch its model. With no voice at all, set `captions` only and leave `say` lines silent (see Substitutes).

## 1. Plan: the sentence becomes a film

Write the plan into `PLANS.md` before any code:

- **Style**: pick one of the five, or name a new one. Each style fixes the pace, the palette, the voice and the captions:

  | Style | Length | Voice (Kokoro) | Pace | Look |
  |---|---|---|---|---|
  | Bedtime story | 35–45 s | `bf_emma` 0.86× | lead 0.6 s, hold 1.3 s, 0.8 s fades | night palette, moon, soft vector characters, eyelids carry the arc |
  | Kids' animation | 20–30 s | `af_heart` 1.08× | lines in short pieces, 0.2 s cuts | thick outlines, squash and stretch, word-highlight captions on a pill |
  | Koi pond / ambient | 30–60 s | `bf_isabella` 0.84× | long holds, no fades, global-clock motion | top-down water, orbiting fish, rings, light bands |
  | Illustrated short | 40–50 s | `bm_george` 0.92× | 0.6 s fades, push-ins | watercolour washes, boiling ink, paper grain |
  | Explainer (20 s) | 18–22 s | `am_adam` 1.0× | 4 scenes, one device per beat | flat diagram that grows, labels on the parts they name |

- **Arc** in 4–7 scenes. Each scene has one line (up to about 19 words) and one picture that changes.
- **Beats**: split a line into an array of pieces wherever something must land on a word ("Swish!", "One.").
- **Sound**: the narrator plus 2–5 effects from `lib/sfx/`, each with a cause on screen. There is no music bed: write music in code only if the person asks.
- **Explainer**: check the science of every step before animating it, and give the source of any number.

## 2. Voice

`tools/build.mjs` voices every `say` with `hyperframes tts` (Kokoro) and caches the clip by text, voice and speed in `cache/vo/`. Each scene's length is lead + clip + hold, so the voice is the clock. A line given as an array is voiced piece by piece and joined with `gap` seconds of silence, which makes every piece's start exact. Word times inside a piece are estimated by character weight; whisper transcription is better if its model can be downloaded (`npx hyperframes transcribe`).

**Your own voice:** run `node tools/build.mjs films/<id>.mjs --script` to print the lines and file names, record them, and save them as `recordings/<id>/s1.m4a`, `s2.m4a` (or `s2-1.m4a`, `s2-2.m4a` for pieces). Any audio format works. The build trims, levels and uses each recording in place of Kokoro, and re-times the scene to it. See `recordings/README.md`.

## 3. Build: scenes in code

Copy `films/_template.mjs` to `films/<id>.mjs`. Each scene's `draw(ctx)` returns:

- `svg`: the picture, in a 1920×1920 space. The vertical cut shows x 420–1500; the horizontal cut shows y (frameCY−540)–(frameCY+540). Text that must read in both cuts stays inside x 470–1450, y 470–1080. Set `frameVY` to lift the subject above the vertical caption band, and draw backgrounds to y 2100 when you do.
- `js`: GSAP tweens on `tl`, timed in seconds local to the scene. Use `ctx.at("word")` for the time a word is said, `ctx.dur`, and `ctx.start` (global) for motion that continues across cuts.
- `sfx`: `[{ file, at | word, offset, volume, dur, fadeOut }]`.

HyperFrames rules the build already follows: one sub-composition per scene, one captions composition (one group visible at a time, inside the TikTok/Reels/Shorts safe area), `<audio>` with ids, a paused timeline per composition, and no `Math.random`, `Date.now` or network access in the page (GSAP is copied to `assets/`).

Your own drawing code must follow these too:
- Use `fromTo`, not `from`. Never animate `display` or `visibility`. Wrap an element that has an SVG `transform` attribute in a `<g>` and animate the `<g>`.
- Repeats must be finite (`repeat: n`, never `-1`). Seed randomness with `rng(seed)`.
- Two tweens on the same property of the same element must not overlap in time.
- Prefix every id with `${p}-`, including filter and gradient ids (`defs: (p) => ...`).
- Hand-drawn life: `boil("#" + p + "-boil", dur)` re-seeds an `feTurbulence` 12 times a second.

## 4. Fix: check and look

```bash
node tools/build.mjs films/<id>.mjs
cd out/<id>-vertical
npx hyperframes check --json        # fix every error; weigh every warning
npx hyperframes snapshot --review   # read review-beats.jpg: every scene at its start and middle
npx hyperframes snapshot --at 3,12.5 --no-end   # the moments you changed
```

Repeat for `out/<id>-horizontal`. Problems seen while making the five films, and their fixes:

| Seen | Fix |
|---|---|
| Round-capped dash shows as a dot before a draw-on starts | `drawOn()` hides the path until it starts |
| Two caption groups on screen at once | Each caption window ends where the next begins (done in the build) |
| `outside_safe_zone` on captions | Vertical captions sit in x 120–780, bottom edge at y 1190 |
| `overlapping_gsap_tweens` | Space out the beats, or merge them into one tween |
| `duplicate_audio_track` | Shorten the effect (`dur`, `fadeOut`) so it ends before the next one |
| A script error such as `i is not defined` | An expression was left un-interpolated inside a template string |
| An SVG arc draws a balloon instead of a notch | Flip the sweep flag |
| The film ends on a blank ground colour | Set `fadeOut: 0` on the last scene. The build also stretches the last scene's slot over the `tail`: a slot that ends before the video does goes blank |
| Every word estimate is bunched together | Split the line into pieces |

## 5. Render

```bash
tools/render.sh films/<id>.mjs        # both cuts -> renders/<id>-vertical.mp4, renders/<id>-horizontal.mp4
tools/render.sh films/<id>.mjs v      # vertical only
QUALITY=draft tools/render.sh ...     # fast preview
npx hyperframes audio renders/<id>-vertical.mp4 --json   # loudness around -16 to -14 LUFS, no clipping
```

A 40 s film takes about a minute per cut on a laptop-class CPU.

## 6. Next film

Write a new sentence, add a plan to `PLANS.md`, copy the closest existing film as a starting point, change the art and the script, then run steps 4 and 5. Reuse the rigs: the fox, Pip, the koi and the lighthouse are plain functions.

## Serials: parts with cliffhangers plus one full film

For a story told in episodes, see `films/serial/two-seconds-early.mjs`:

- Write each scene once in a `STORY` array, tagged `part` and optionally `role: "recap" | "cliff"`. `makeFilm(n | "full")` assembles each cut. Each part gets a "PART N" tag over its opening, a recap (parts 2+), a smash cut on the cliff (`fadeOut: 0`, next card `fadeIn: 0`) and a "to be continued" card. The full film gets a title card and chapter cards, and drops the recaps and next-part cards.
- One small file per cut (`films/<id>.mjs` exporting `makeFilm(...)`), so `tools/render.sh` works unchanged: the file name must equal the film id.
- Dialogue: a piece in `say` may be `{ text, who, voice, speed, af, gap }`. `af` is an ffmpeg filter (a robot or phone voice; include `loudnorm` so the levels match). `captionStyle.voiceColors[who]` colours that speaker's captions. `ctx.pieces` gives who speaks when, to pulse a light or a meter.
- `film.bed` runs an ambience under the whole film, `film.fonts` ships extra font files from `lib/fonts/`, and `film.zoomV` magnifies the vertical cut.
- End every part on a question that the next part answers.

## Substitutes for paid or unavailable tools

| The usual tool | Used here instead |
|---|---|
| ElevenLabs voice | Your own recordings (`recordings/<id>/`), else local Kokoro-82M through `hyperframes tts`, plus burned-in captions |
| Whisper word timestamps | Each line voiced in pieces; word times inside a piece estimated by character weight |
| Image model (Midjourney, Flux…) | SVG drawn in code: vector rigs, watercolour washes from turbulence displacement, boiling ink, paper grain |
| Blender / 3D | 2D layered parallax and camera push-ins in SVG |
| Music bed (Suno, HeyGen catalogue, MusicGen) | None, or an ambient drone generated with ffmpeg (`film.bed`; MusicGen needs a model download) |
| Sound-effect library | The bundled Pixabay effects in `lib/sfx/` |
