# unlimited-reels

A one-sentence idea goes in and an animated MP4 comes out, rendered locally with [HyperFrames](https://www.npmjs.com/package/hyperframes), which is free and open source. It needs Node 22+, a local Kokoro voice and art drawn in code. Every film comes in a vertical (1080×1920) and a horizontal (1920×1080) cut.

```bash
npm install && pip install kokoro-onnx soundfile
tools/render.sh films/koi-pond.mjs     # -> renders/koi-pond-vertical.mp4, renders/koi-pond-horizontal.mp4
```

| Style | Film | Length | Vertical | Horizontal |
|---|---|---|---|---|
| Bedtime story | The Fox Who Counted Stars | 41 s | [mp4](renders/bedtime-fox-vertical.mp4) | [mp4](renders/bedtime-fox-horizontal.mp4) |
| Kids' animation | Pip Paints a Rainbow | 25 s | [mp4](renders/kids-pip-rainbow-vertical.mp4) | [mp4](renders/kids-pip-rainbow-horizontal.mp4) |
| Koi pond | Koi Pond | 36 s | [mp4](renders/koi-pond-vertical.mp4) | [mp4](renders/koi-pond-horizontal.mp4) |
| Illustrated short | The Lighthouse Keeper | 45 s | [mp4](renders/lighthouse-illustrated-vertical.mp4) | [mp4](renders/lighthouse-illustrated-horizontal.mp4) |
| 20-second explainer | Why Is the Sky Blue? | 20 s | [mp4](renders/sky-blue-explainer-vertical.mp4) | [mp4](renders/sky-blue-explainer-horizontal.mp4) |

### Serial: "Two Seconds Early" (an original anthology-style story in four parts)

Each part ends on a cliffhanger and a hard cut to a "to be continued" card that names the next part. Parts 2–4 open with a short "Previously" recap. The full film tells the same scenes as one story, with a title card and chapter cards between the parts and no recaps.

| Cut | Length | Vertical | Horizontal |
|---|---|---|---|
| Part 1: The Echo | 57 s | [mp4](renders/two-seconds-early-part1-vertical.mp4) | [mp4](renders/two-seconds-early-part1-horizontal.mp4) |
| Part 2: The Visitor | 54 s | [mp4](renders/two-seconds-early-part2-vertical.mp4) | [mp4](renders/two-seconds-early-part2-horizontal.mp4) |
| Part 3: The Message | 59 s | [mp4](renders/two-seconds-early-part3-vertical.mp4) | [mp4](renders/two-seconds-early-part3-horizontal.mp4) |
| Part 4: The Catch-Up | 69 s | [mp4](renders/two-seconds-early-part4-vertical.mp4) | [mp4](renders/two-seconds-early-part4-horizontal.mp4) |
| **Full film** | 3 min 32 s | [mp4](renders/two-seconds-early-full-vertical.mp4) | [mp4](renders/two-seconds-early-full-horizontal.mp4) |

The story is written once in `films/serial/two-seconds-early.mjs`, with every scene tagged by part, and `makeFilm(1..4 | "full")` assembles each cut. The parts and the full film can't drift apart. It has four speakers (narrator, Nora, the assistant Halo with a filtered voice, and Sam), and each speaker's captions have their own colour.

- **Workflow and rules:** [skill/unlimited-reels/SKILL.md](skill/unlimited-reels/SKILL.md). It is linked as `.claude/skills/unlimited-reels`, so Claude Code loads it in this repository.
- **Your own voice:** record the lines and drop them in `recordings/<film>/`. See [recordings/README.md](recordings/README.md).
- **Prompts, in order** (setup, plan, voice, build, fix, render, next film): [PROMPTS.md](PROMPTS.md)
- **Plans and scripts:** [PLANS.md](PLANS.md)
- **Pipeline:** `tools/build.mjs` turns a spec into HyperFrames projects in `out/`, `tools/render.sh` checks and renders them, and `lib/art.mjs` holds the drawing helpers.

## How this was built

The guide this recreates (guipaulino.app/unlimited) could not be fetched from the build environment, because its host was not on the network allowlist. The workflow follows the brief instead: one-sentence prompt, plan, script, scenes in code, local render with HyperFrames on Node 22+, and five styles. It also follows HyperFrames' own skill and CLI documentation.

## Substitutions

| The guide's tool | Used here |
|---|---|
| ElevenLabs voice | Local Kokoro-82M (`hyperframes tts`), plus burned-in captions |
| Whisper word timing | Lines voiced in pieces; word times inside a piece estimated by character weight (the whisper model host was blocked) |
| Image model | SVG drawn in code: vector characters, watercolour washes from turbulence displacement, boiling ink lines, paper grain |
| Blender / 3D | 2D layered scenes with camera push-ins |
| Music | None for the five styles. The serial has an ambient drone generated with ffmpeg (`lib/sfx/drone-dread.mp3`). Effects are free Pixabay sounds (`lib/sfx/CREDITS.md`) |
| Voice actors | Several Kokoro voices, some passed through ffmpeg filters: a glassy assistant, and a phone-line "recorded message" |
| GSAP from the CDN | GSAP from npm, copied into each project's `assets/` (the CDN was blocked) |
