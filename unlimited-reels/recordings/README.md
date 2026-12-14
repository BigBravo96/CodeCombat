# Your own voice

Record each scene's line and the films use your voice instead of the generated one.

1. Print the lines for a film: `node tools/build.mjs films/<film>.mjs --script`
2. Record each line (a phone voice memo is fine) and name the file after its scene:
   `recordings/<film id>/s1.m4a`, `s2.m4a`, ... Any of wav, mp3, m4a, aac, ogg, opus, webm, flac, mp4, mov.
3. A line printed as pieces (s2-1, s2-2, ...) can be one file (`s2.m4a`), or one file per piece
   (`s2-1.m4a`, `s2-2.m4a`, ...). Per-piece files keep the beats landing exactly on the words.
4. Render: `tools/render.sh films/<film>.mjs`

Each recording is cleaned on the way in: mono, silence trimmed at both ends, a 70 Hz high-pass,
loudness levelled to about -16 LUFS. Scenes stretch or shrink to your timing, and the captions follow.
A scene with no recording keeps the generated voice, so you can do one scene at a time.
