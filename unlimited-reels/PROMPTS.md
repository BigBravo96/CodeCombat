# Prompts, in order

These are the prompts that drive the `unlimited-reels` workflow, one per stage. Paste them into Claude Code in this repository; the skill at `.claude/skills/unlimited-reels` gives Claude the details. Text in `<angle brackets>` is yours to fill in. Each stage notes what it produced for the five example films.

## 1. Setup

> Set up `unlimited-reels/` to make animated reels locally with HyperFrames. Check Node is 22 or later, run `npm install`, install the local voice with `pip install kokoro-onnx soundfile`, and run `npx hyperframes doctor`. Then voice a test line with `npx hyperframes tts`. If anything fails, fix it and keep going: install FFmpeg if it's missing, and copy GSAP into the project if the CDN is blocked. Don't ask me first.

What happened here: HyperFrames 0.10.43, Node 22, ffmpeg 6.1 and Chrome all passed. Kokoro installed and spoke. Whisper couldn't download its model, so word timing comes from voicing lines in pieces instead.

## 2. Plan

> Here is my one-sentence idea: "<a bedtime story about a little fox who can't sleep and counts the stars>". Plan it as a <bedtime story | kids' animation | koi pond | illustrated short | 20-second explainer> using the style table in the unlimited-reels skill. Give the length, palette, narrator voice and pacing as numbers. Write a 4–7 scene arc with one line and one changing picture per scene. Mark any beat that must land on a word, and list the sound effects with their causes on screen. Write it into PLANS.md as a table. For an explainer, check the science of each step and give the source of any number.

The plans and scripts for all five films are in [PLANS.md](PLANS.md).

## 3. Voice

> Voice the script with local Kokoro, using `<bf_emma>` at `<0.86>`×. Split any line whose beats must land on words into an array of pieces so each piece is voiced on its own. Let the voice set each scene's length (lead + line + hold). Burn in captions of `<5>` words, one group on screen at a time.

To use your own voice instead:

> Print the recording script for `films/<id>.mjs`. I'll record the lines and put them in `recordings/<id>/`. Then rebuild and render with my voice, and check that the beats still land on my words.

## 4. Build

> Build the film as `films/<id>.mjs`, starting from `films/_template.mjs`. Draw every scene in SVG and animate it with GSAP: there is no image model, so draw it in code. Keep text inside x 470–1450, y 470–1080 so it reads in both the vertical and horizontal cuts. Give characters squash and stretch, blinks and offsets, and time each action to `at("<word>")`. Then run `node tools/build.mjs films/<id>.mjs`.

## 5. Fix

> Run `npx hyperframes check --json` and `npx hyperframes snapshot --review` in `out/<id>-vertical` and `out/<id>-horizontal`. Look at the frames. Fix every error and any warning that shows on screen: overlapping captions, text outside the safe zone, overlapping tweens, effects that overlap, art clipped in one of the cuts, titles colliding with the subject, and a last frame that fades to a blank ground. Rebuild and look again until it's clean.

Fixes made on the five films: draw-on lines showed a dot before they started; caption groups overlapped; vertical captions crossed TikTok's action rail; word estimates bunched "One. Two. Three." together (fixed by voicing in pieces); the koi orbited out of the vertical frame; lily pads were drawn with the wrong arc sweep; a template expression wasn't interpolated (a script error); titles hit the moon and the lighthouse; and three films ended on a blank ground colour.

## 6. Render

> Render both cuts with `tools/render.sh films/<id>.mjs`. Check each MP4 with `ffprobe` (1080×1920 and 1920×1080, with an audio stream) and `npx hyperframes audio <mp4> --json` (loudness around −16 to −14 LUFS, no clipping), then give me the paths.

## 7. Next film

> Next film: "<one new sentence>". Use the unlimited-reels skill: plan it in PLANS.md, copy the closest existing film as a starting point, then voice, build, fix and render both cuts without stopping to check in. Tell me the MP4 paths and anything you substituted.

The five ideas used here, one per style:

1. "A bedtime story about a little fox who can't sleep and tries to count the stars."
2. "A kids' cartoon where a little robot paints colour back into a grey world."
3. "A calm, ambient top-down koi pond to relax to."
4. "A short illustrated storybook film about a lighthouse keeper who guides a lost boat home in a storm."
5. "A 20-second explainer on why the sky is blue."

## Serial: short parts plus one full film

> Make an original anthology-style story (Twilight Zone / Black Mirror in tone, not their characters or episodes) in <N> short parts of about a minute each. Each part ends on a cliffhanger with a hard cut to a "to be continued, Part N+1" card. Parts after the first open with a 5-second "Previously" recap. Write every scene once, tagged with its part, and assemble the parts and one full-length film from the same scenes: the full film has a title card and chapter cards, and no recaps or next-part cards. Give each character their own voice and caption colour. Render the parts vertical and horizontal and the full film in both, then give me the paths.

This is the prompt used for "Two Seconds Early" (`films/serial/two-seconds-early.mjs`).
