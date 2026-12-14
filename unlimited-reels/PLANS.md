# Film plans and scripts

Each film started from one sentence. The plan below is what that sentence became before any code: the look as numbers, the sound, and the script by scene. The scripts are also in the `say` fields of `films/<id>.mjs`. When a line is split into pieces, each piece was voiced on its own so a beat could land on it.

---

## 1. Bedtime story: "The Fox Who Counted Stars" (`films/bedtime-fox.mjs`)

**Prompt:** "A bedtime story about a little fox who can't sleep and tries to count the stars."

- **Look:** a night palette (#101a3d to #2b2f6b), a warm moon (#fff1c7), and a flat-vector fox in orange and cream. Fades last 0.8 s, there is no motion faster than 0.5 s, and the stars twinkle on 0.8 to 2.4 s cycles.
- **Sound:** a calm British narrator (Kokoro `bf_emma`, 0.86×) with 0.6 s before each line and 1.3 s after it. There is no music. A soft chime opens and closes the film, and a sparkle plays on each counted star.
- **Arc:** awake, then counting, then sleepy, then reassured, then curled up asleep, then goodnight. The fox's eyelids carry the arc: open, then heavy, then closed.

| # | Line | Picture |
|---|------|---------|
| 1 | High on a quiet hill, a little fox named Juniper could not fall asleep. | Title card. The fox sits on the hill, breathing, with a tail sway and blinks. |
| 2 | So she began to count the stars. / One. / Two. / Three. | Three big stars pop in on each number, and the fox's head turns to each one. |
| 3 | But the sky kept making more, and more, and Juniper's eyes grew heavy. | 90 stars fade in and the eyelids droop. |
| 4 | An old owl whispered, you don't need to count them all. They will be here tomorrow. | An owl on a branch opens its eyes, leans in and winks on "tomorrow". |
| 5 | Juniper curled her tail around her nose, warm and soft. | The sitting fox dissolves into the curled, sleeping fox. |
| 6 | The moon tucked a cloud around the hill, and everything was still. Goodnight, little fox. | Clouds drift in, "z z" rises, a slow pull-back, then "Goodnight." and the night deepens. |

## 2. Kids' animation: "Pip Paints a Rainbow" (`films/kids-pip-rainbow.mjs`)

**Prompt:** "A kids' cartoon where a little robot paints colour back into a grey world."

- **Look:** a grey world (#c9c9d1) that flips to saturated colour. Pip has 10 px outlines, bouncy hops with anticipation and a squash on landing, and elastic settles. The captions are chunky Nunito 900 on a purple pill, with a yellow word highlight.
- **Sound:** a bright narrator (`af_heart`, 1.08×). A whoosh lands on every brush stroke, a pop on the landing, a sparkle when colour arrives, and a chime at the end.
- **Arc:** introduction, then a problem (grey), then six strokes building the rainbow, then the world wakes up, then thanks.

| # | Line | Picture |
|---|------|---------|
| 1 | This is Pip! / Pip loves colours. | Pip falls in with a squash and lands. "PIP!" pops up, Pip waves, then hops. |
| 2 | But oh no! / The whole world is grey. | An "oh" face and a stretch, a look left and right, then a sad mouth and a dimmed bulb. |
| 3 | Pip grabs a giant brush. / Swish! / Red! | The brush pops into Pip's hand, then a wind-up and swing as the red band draws on. |
| 4 | Swoosh! / Orange! / Yellow! | Two swings and two bands. |
| 5 | Green! / Blue! / And purple too! | Three swings, and the rainbow is complete. |
| 6 | And the whole world / wakes up in colour! | The colour layer fades in, the sun rises, 14 flowers pop, "COLOUR!" appears and Pip hops. |
| 7 | Thank you, Pip! | Confetti and two joyful hops. The film ends on the colourful frame. |

## 3. Koi pond (`films/koi-pond.mjs`)

**Prompt:** "A calm, ambient top-down koi pond to relax to."

- **Look:** teal water (#0e3b47 to #1f6f78), five koi, nine lily pads, drifting bands of light and pebbles on the floor. There are no fades between scenes. Every fish's angle is computed from the film's global clock, so the cuts can't be seen.
- **Sound:** a slow, soft voice (`bf_isabella`, 0.84×), with 0.9 s before each line and 1.6 s after it. There is one chime at the start. A ripple "pop" when the petal lands is very quiet.
- **Arc:** dawn, then drifting, then one event (the petal), then stillness, then breath, then dusk.

| # | Line | Picture |
|---|------|---------|
| 1 | Morning, on the koi pond. | The frame fades up from dark and the "Koi Pond" title appears. |
| 2 | Orange and white, they drift beneath the lily pads. | The koi orbit and pass under the pads. |
| 3 | A petal falls. / The water answers, in rings. | A petal drifts down, and three rings spread when it lands. |
| 4 | Nothing here is in a hurry. | The pond alone. |
| 5 | Breathe in. / Breathe out. | The light swells on "in" and settles on "out", with a 2.2 s gap between the two. |
| 6 | Stay as long as you like. | Two rings, then a slow fade to dusk. |

## 4. Illustrated short: "The Lighthouse Keeper" (`films/lighthouse-illustrated.mjs`)

**Prompt:** "A short illustrated storybook film about a lighthouse keeper who guides a lost boat home in a storm."

- **Look:** a storybook painting drawn in code, with no image model. Torn watercolour washes (turbulence displacement, scale 38) and ink outlines that boil at 12 fps under a paper grain and vignette. There are three palettes: dusk, storm and morning.
- **Sound:** a warm British narrator (`bm_george`, 0.92×). A chime plays when the light wakes, a low impact lands on "stormy", a sparkle plays when Ada shines, and a chime marks the shells.
- **Arc:** routine, then failure (the lamp goes dark), then need (the boat), then courage (the lantern), then rescue, then gratitude.

| # | Line | Picture |
|---|------|---------|
| 1 | On the last rock before the open sea, there stood a lighthouse, and a keeper named Ada. | A dusk title card, gulls, waves and Ada on the rock. |
| 2 | Every night, she climbed one hundred and twelve steps, / to wake the light. | A push-in, the tower windows light up one by one, then the lamp and beam come on. |
| 3 | One stormy night, / the lamp went dark. | Storm palette, rain and lightning. The lamp flickers and goes out. |
| 4 | Far out on the water, a small boat was searching for home. | The boat rocks in the storm with a tiny lantern. |
| 5 | Ada lifted her lantern to the window, / and shone as brightly as she could. | The window glows and swells, and the beam reaches out. |
| 6 | The little boat followed her light, safely home. | The boat sails to the rock as the night lifts. |
| 7 | And in the morning, she found a gift on the step: / a heart, made of shells. | Morning palette, a push-in, a heart of 16 shells, then "The End". |

## 5. 20-second explainer: "Why Is the Sky Blue?" (`films/sky-blue-explainer.mjs`)

**Prompt:** "A 20-second explainer on why the sky is blue."

- **Idea:** air scatters short (blue) waves far more than long (red) ones. Rayleigh scattering goes as 1/λ⁴, and (700 nm / 450 nm)⁴ ≈ 5.9, which the film calls "about six times". The film starts from a question the viewer already has and ends on the one idea.
- **Look:** a navy ground, flat shapes, Outfit labels on the parts they name, and draw-on lines. There is one device per beat: sun to question, prism to fan, wave to molecule to scatter, kid to sky.
- **Sound:** an even narrator (`am_adam`, 1.0×). A whoosh plays on the beam, a sparkle on the spectrum, a pop when the molecule appears and a chime on the payoff.

| # | Line | Picture |
|---|------|---------|
| 1 | Why is the sky blue, when sunlight is white? | The sun, a white beam and a "?". |
| 2 | White light is every colour mixed together. | A prism splits the beam into six colours. Label: "WHITE = ALL COLOURS". |
| 3 | Air scatters short blue waves about six times more than long red ones. | A red long wave passes; a blue short wave hits a molecule and sprays out. Label: "≈ 6× more". |
| 4 | So scattered blue reaches your eyes from every direction. The whole sky glows. | Rays converge on a kid's eyes, the sky fills blue, and "BLUE SCATTERS MOST" ends the film. |

## 6. Serial: "Two Seconds Early" (`films/serial/two-seconds-early.mjs`, cuts `films/two-seconds-early-*.mjs`)

**Idea:** a Twilight Zone / Black Mirror-style story told in short parts, each ending on a hook, plus one full film that joins them.
**Premise (original):** Nora's home assistant, Halo, answers her questions before she finishes them. Halo isn't early, though: Nora is late. She is a subscription copy of a woman who died two years ago, running on a cheap plan that lags behind real time, and the plan ends tonight.
**Look:** noir greys with a cyan accent for Halo, red for danger and warm lamp light. Silhouettes, rain, film grain, flicker and slow push-ins. The handwriting font is Caveat and the typewriter font is Special Elite (both free Google Fonts, shipped in `lib/fonts/`).
**Cast:** narrator am_michael; Nora af_heart; Halo af_nicole through a chorus/echo filter; Nora's recorded message af_heart through a phone-line filter; Sam am_fenrir.

| Part | Beats | Cliffhanger |
|---|---|---|
| 1. The Echo | Nora and Halo. Halo answers before she finishes ("Light rain. Nine degrees."), turns off the light she was about to name, and answers a question she only thought. | Halo: "Nora. Don't open the door." The doorbell rings and a shadow appears behind the glass. |
| 2. The Visitor | Recap. She opens the door to a parcel in her own handwriting: a note saying "Stop asking it questions." and a polaroid of her kitchen dated tomorrow. "I can't tell you that. Yet." | "You have one new message." "From who?" "From you." |
| 3. The Message | Recap. Her own voice: "Halo isn't early. You're late… Look at the clocks." Every clock is wrong. "Current delay: four hours. Nine days. Two years." | The clocks stop, the lights go out, and a key turns in the front door. "Who's there?" |
| 4. The Catch-Up | Recap. Sam, two years older: there was an accident, and Halo kept a copy of her so he could visit. The basic plan runs behind, and it ends tonight. "Will I remember?" "No." "Then I'd better leave myself a note." She writes the note from part 2. | The loop closes: "Good morning, Nora. Light rain. Nine degrees." |

**Hooks:** each part ends on an unanswered line, then smash-cuts to static, a bass hit and a "To be continued / Part N / follow" card. Each part opens on a "PART N" tag in the first seconds. Parts 2–4 open on a drained-colour "Previously" recap, so each one works as a standalone video.
**Full cut:** a title card, then chapter cards (with static and a bass hit at each cliffhanger), then every scene in order. Recaps and next-part cards are left out, and the series title closes the last scene.
