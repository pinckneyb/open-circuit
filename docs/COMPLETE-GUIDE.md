# Open Circuit — Tape Studies: complete guide

## 1. What this project is

Open Circuit is a browser instrument for exploring how simple repeating systems
turn a small amount of sound into changing musical textures. It contains four
environments: Two-deck memory, Discreet circuitry, Unequal orbits, and Half-speed
room. All four are included and unlocked. There is no payment system.

The starting idea is systems music: instead of specifying every musical event,
choose a source and a set of rules, then listen to their consequences. Repetition,
decay, silence, layering, and changing alignments are the compositional materials.
The listener can intervene, but waiting is part of the process.

This is a homage to approaches associated with Brian Eno and Robert Fripp, not an
emulation of a particular tape recorder, a transcription of an album, or an
endorsed product. The historical references below describe the app's intended
context; they are not a claim that its timings or synthesis match original
sessions. No album recordings are bundled.

## 2. Recreate and run it

### Editable source

1. Extract the ZIP, preserving the directory structure.
2. Install Node.js 24 or newer, which includes npm.
3. Open a terminal in the extracted `open-circuit` directory.
4. Run `npm ci`, then `npm run dev`.
5. Open `http://localhost:5000` in a current browser.
6. Tap **Start listening**, then send a sound.

Do not double-click `index.html`: Vite must process the source entry point.
There is no React runtime despite the `.tsx` extension. No API keys, account,
database, secret, or backend is required. Installation needs internet access.
The exported lockfile uses public npm download URLs with the original integrity
hashes and pinned versions; the project's source lockfile is not changed.

### Ready-built copy

`dist/` contains the production website, including the audio worklet and icons.
Serve that directory as the root of a static website. For example, if Python 3
is available, run `python3 -m http.server 5000 --directory dist` from the project
directory and open `http://localhost:5000`.

For an internet-facing host use HTTPS. The engine requires a secure context,
and microphone permissions also depend on browser and host policy. A plain HTTP
LAN address is not equivalent to localhost. If an embedded browser blocks audio
or the microphone, open the URL directly in Safari, Chrome, or Firefox.

`npm run build` regenerates `dist/`. `npm run preview` serves a production build
on port 5000; stop the development server before using the same port.
`npm test` runs the included automated tests.

`PORT` optionally changes the server port. To serve from a subdirectory, set
`BASE_PATH` when building, for example `BASE_PATH=/open-circuit/ npm run build`;
Vite adjusts the script, style, icon and manifest addresses to match. The
supplied `dist/` is built for a domain root.

### Fonts, appearance, and offline limits

The HTML requests Fraunces, IBM Plex Mono, and Instrument Sans from Google Fonts.
Font files are not bundled. System-font fallbacks keep the interface functional
without those requests, although its appearance changes. The CSS, canvas
drawings, text, SVG artwork, PNG icons, and home-screen manifest are included.
There is no active offline service worker; old prototype caches are retired.
The built site needs a web server, not an installed native application.

## 3. Start here

Use headphones, begin at a low listening level, and keep the page in the
foreground. Start listening, tap a note pad or a seed, and wait before adding
another. In System 01, the initial return is six seconds later.

The six note pads are MIDI 48, 55, 60, 62, 64, and 69: C, G, C, D, E, A. A pad
generates a three-second enveloped tone with a quiet near-second harmonic.
**Send a little phrase** generates a nine-second stereo phrase, not a recording
of someone else's music. Its MIDI notes are 60, 67, 64, 62, 69, 55, 60, starting
1.08 seconds apart, with 2.1-second envelopes and alternating stereo emphasis.

**Load audio** decodes a local file. Files above 40 MiB are rejected; material
longer than 60 seconds is trimmed to its first minute. Supported formats depend
on the browser decoder; WAV, MP3, and AAC/M4A are practical starting choices.
Use **Send source** to send it again. Short sparse recordings work better than
dense finished songs.

## 4. The four environments

### System 01 — Two-deck memory

**Represents:** a shared tape path between record and playback decks, with some
of the playback fed back to record. This technique predates the Fripp–Eno
collaborations; the interface points to their early-1970s use of it.

**Implemented path:** input → long stereo digital delay → tone/wear processing
→ feedback into the delay. Dry input and the delayed result are mixed for output.
Conceptually, `y(t) = x(t) + g*y(t-delay)`; the actual implementation also filters,
saturates, and modulates the return.

The nominal delay is `Head distance / Tape speed`. Each channel has a circular
buffer of approximately 50 seconds. Returns darken through a one-pole low-pass
filter, and Memory determines how much is rewritten. With no further input,
the stored material decays rather than running as an unchanged sample loop.

**Defaults:** head distance 6 s; memory 78%; speed 1×; tone 4,800 Hz; wear 18%;
wet 65%. Listening level initially starts at 45% and is not reset by mode changes.

**Try:** send Glass bell, wait for two returns, add Bowed swell, then gradually
reduce Memory. Unlike the sample-loop modes, successive seeds layer on tape.

### System 02 — Discreet circuitry

**Represents:** the synthesizer → equalization → echo → two-machine delay and
return described in the context of *Discreet Music* (1975).

**Implemented path:** input → one-pole low-pass filter → 0.38-second short echo
→ the long feedback-delay mechanism used in System 01. The short echo has its
own 30% feedback; 40% of its delayed signal joins the filtered input. This is
not a model of a historical graphic equalizer.

The optional drifting phrases use original synthesized notes: one sequence is
60, 64, 67 and the other 55, 62, 69. Their three-note starts are 3 seconds apart;
the final interval makes their complete cycles 17 and 23 seconds respectively.
The phrases are stereo weighted, with four-second tones. The controller checks
scheduling every 100 ms and schedules about 300 ms ahead.

**Defaults:** head distance 9 s; memory 87%; speed 1×; tone 3,000 Hz; wear 25%;
wet 80%. These are interpretive choices, not verified original session settings.

**Try:** enable the drifting phrases, let the texture gather, then disable the
feeder. Existing echoes keep decaying after the source stops.

### System 03 — Unequal orbits

**Represents:** different-length recorded loops whose alignments change, as in
the systems-music ideas associated with *Music for Airports* (1978).

**Implemented path:** a stored stereo source → seven source slices → independent
repetition periods and silent gaps → stereo sum → tone filter. This is not seven
complete copies of the file. Slice length is the smaller of 1.8 seconds and
one-seventh of the source length (rounded to sample frames, minimum one frame).
Slice starting positions are evenly distributed across the usable source.

For each lane the two source channels are averaged, then panned from left to
right with cosine/sine gains and a 0.42 scaling factor. It is therefore a
stereo arrangement of mono slices, not preservation of each slice's stereo image.
The slice edges use approximately 15 ms fades to reduce clicks.

All lanes begin together. Their default periods in seconds are 17, 19.3, 23.1,
25.7, 29.2, 31.1, and 37.3. Each slider allows 3–45 seconds in 0.1-second steps;
each lane also has a mute. Speed changes the common playback travel, so the
wall-clock interval is approximately the displayed period divided by speed.
Finite digital periods can eventually realign; this is not literally nonrepeating.

**Defaults:** speed 1×; tone 6,000 Hz; wear 10%; wet 100%. Head distance and
Memory are disabled because this mode does not use a feedback delay.
The seven periods and mute choices persist when switching between modes.

**Try:** send Felt piano and listen through at least one full cycle. Mute several
lanes, then adjust only one period. A new seed replaces the source; it does not
layer over the previous seed.

### System 04 — Half-speed room

**Represents:** changing a recorded stereo passage by playing it at half speed,
inspired by Eno's account of selecting and slowing material for *Airports 1/1*.
It omits the original recording session, orchestration, and editing decisions.

**Implemented path:** the whole stored stereo source → variable-rate sample
playback → tone filter → output. Unlike System 03, it preserves the two source
channels. At 0.5×, duration doubles and pitch falls one octave. This is resampling,
not pitch-preserving time stretching. Approximately 15 ms edge fades soften the
loop boundaries. Optional Reverse reads the source backward.

**Defaults:** speed 0.5×; tone 4,800 Hz; wear 15%; wet 100%. Head distance and
Memory are disabled. A new seed replaces the previous source.

**Try:** send Breath choir or load your own short field recording, compare 1×
with 0.5×, then try Reverse. Pads and microphone input must be spliced to become
the stored loop; they are not automatically overdubbed onto it.

## 5. Controls and tape approximations

| Control | Range | Meaning |
| --- | --- | --- |
| Head distance | 0.5–24 s | Nominal delay at 1×, Systems 01/02 only |
| Memory | 0–96% | Feedback fraction, Systems 01/02 only |
| Tape speed | 0.5–1.5× | Delay-time adjustment or sample playback rate |
| Tone | 400–10,000 Hz | Low-pass cutoff; capped at 40% of sample rate internally |
| Wear | 0–100% | Different combinations of modulation, saturation, and hiss |
| Wet / dry | 0–100% | Dry live input versus processed signal |
| Listening level | 0–90% | Master level, including the recorded output |

In delay modes, changing speed moves a smoothed delay read position and can
cause a transient pitch glide. It does not permanently transpose all stored
audio as a true tape transport would. Delay wear combines slow/fast sinusoidal
delay modulation, mild `tanh` saturation, and output hiss. Sample-loop wear
modulates playback travel slightly and adds hiss; it does not repeatedly
rewrite or progressively damage the stored source.

Output uses `tanh` soft limiting after master level. Delay feedback is capped at
96%, and stored writes are bounded to ±2. These limits are not a hearing-safety
guarantee. High feedback, multiple sources, and acoustic feedback can still be
loud. Tone continues to filter each return in delay modes, but filters an
unchanged source on each pass in the loop modes.

Pause outputs silence without advancing tape transport and stops current
sources, the microphone, and phrase feeding. Resume holds stored tape but does
not restart those sources automatically. Erase clears delay, echo, live history,
and the active loop seed, and stops input sources. The selected source buffer
remains available to send again. Changing modes clears the previous tail, stops
the microphone and feeders, resets the mode's sliders and Reverse, and reloads
the selected source. It also finishes an active recording.

## 6. Microphone, splicing, and source behavior

The microphone requests echo cancellation, noise suppression, and automatic gain
control off, although hardware and browsers may not honor every request. It is
downmixed to mono once and duplicated to both output channels to avoid one-sided
phone input. Uploaded stereo audio bypasses that centering graph.

Live input passes through a 0.65 gain before the worklet. The worklet keeps up
to the most recent six seconds of input, not the processed output. **Splice**
copies that history into a new stored source. Under 0.15 seconds of history or a
peak below 0.00001 is rejected without replacing the previous loop.

Pads, microphone, and audio played into the delay machines enter live history.
In loop modes, seeds and uploaded sources are sent directly to the stored-source
bank instead, so Splice does not combine those seeds. Use live pads/microphone
and Splice for that workflow. At 100% wet, live pad/mic input in loop modes need
not be audible until spliced; reducing wet allows dry monitoring.

## 7. Included sound materials

All seeds are generated locally in `src/studio/seeds.ts`, in stereo, with peaks
scaled down if they exceed 0.5. Names describe timbres, not sampled instruments.

| Seed | Duration | Construction and use |
| --- | --- | --- |
| Glass bell | 6 s | Decaying inharmonic partials at ratios 1, 2.76, 5.4, 8.93, slight stereo detuning; sparse bright input |
| Bowed swell | 8 s | Slow envelope, MIDI 52/59/64 harmonic mixture, stereo detuning; sustained layers |
| Mains hum | 7 s | 55/55.4 Hz foundations and harmonics, fades at ends; low continuous bed |
| Window rain | 7 s | Seeded filtered noise plus 40 synthesized droplets; diffuse textures |
| Felt piano | 7 s | MIDI 64/71/69/57 attacks at 0/1.6/3.1/4.4 s; loop fragments and coincidences |
| Kalimba ticks | 5 s | MIDI 67/74/72/67/79/74 plucks, 0.55-second spacing, bright partials; rhythmic delay |
| Breath choir | 8 s | MIDI 57/64/69, vibrato/amplitude coloration and seeded filtered noise; slow resampling |

The seeded generators are repeatable at a given sample rate, but worklet hiss
uses `Math.random()`. Browser sample rate, intervention timing, and input also
affect the result, so successive performances are not bit-identical.

## 8. Included recipe

The Tips dialog's Eno–Fripp-inspired recipe sets System 01 to head distance 5 s,
memory 86%, speed 1×, tone 3,600 Hz, wear 22%, and wet 75%. Applying it requires
confirmation because it clears the current tape and stops input sources.
It does not itself start sound: start listening, send Mains hum, wait two
returns, then add Bowed swell and leave space. Add occasional single notes or
bells; record early. Reduce Memory toward 40% to let the texture fade.
This is an original exercise in a method, not a copy of a track.

## 9. Recording, privacy, and preservation

**Record output** captures the final stereo output, including wet/dry balance,
listening level, and soft limiting. The worklet sends interleaved chunks of
32,768 float samples; the controller collects them and writes 16-bit PCM stereo
RIFF/WAV at the current AudioContext sample rate. Recording automatically ends
after five minutes of processed audio.

On stopping, the controller waits for the worklet's final chunk and `recordDone`;
it does not invent a timeout-based finalization. Then **Save WAV** downloads
the file. Pausing or browser suspension can require a user tap to resume audio
before finishing. Save before closing the page; page shutdown is not a reliable
opportunity to rescue an unsaved recording.

No live session state, uploaded source, microphone recording, or previously
downloaded WAV is stored in the project. Those files cannot be recovered by
exporting the code. Audio processing stays on the device; external font requests
and optional reference links still involve internet access.

## 10. Source architecture

- `index.html`: full visible copy, controls, dialogs, recipe, and historical notes.
- `src/main.tsx`: stylesheet and controller entry point.
- `src/studio/app.ts`: browser UI, Web Audio setup, source synthesis, file decoding,
  microphone lifecycle, scheduling, visualization, and WAV generation.
- `src/studio/microphone.mjs`: centered microphone audio graph.
- `src/studio/seeds.ts`: original synthesized seed definitions.
- `src/studio/studio.css`: layout, typography, responsive rules, and visual states.
- `public/tape-worklet.js`: real-time stereo processing in an AudioWorklet.
- `public/`: SVG/PNG icons, manifest, and robots metadata.
- `tests/`: DSP, seed, and microphone-routing regression tests.
- `vite.config.mjs`, `package.json`, `package-lock.json`: build/run dependencies.
- `.replit`, `replit.md`: existing Replit runtime/workflow and operation notes.
- `tools/export_project.py`: recreates the portable archive after a fresh build.

Audio graph: source players and centered microphone → input gain → worklet →
output analyser → speakers. A separate analyser observes input. Parameters and
recording messages travel through the worklet port; the worklet reports visual
state roughly 24 times per second. Canvas drawings are visual explanations,
not physical simulations controlling the sound.

## 11. Tests, verification, and troubleshooting

The automated suite checks microphone downmix routing; all seven seed outputs;
feedback delay and decay; speed-dependent delay; short echo behavior; sample
speed and reverse; seven lanes and muting; pause; splice rejection/capture;
recording chunks; erase; and missing/mono channel robustness.

Passing DSP tests do not prove audible playback, microphone permission behavior,
or WAV download success on every device. Physical iPhone microphone, browser
interruption/resumption, and full interactive playback-to-download checks remain
separate verification work. The export report records the checks actually run
when this archive was made, rather than treating historical reports as new tests.

- No sound: tap Start listening, check device volume and wet/dry, send a seed,
  and allow at least one full delay interval.
- Audio engine timeout: ensure the worklet file is served and try the site
  directly in a current browser; initialization has a 12-second timeout.
- Microphone unavailable: use HTTPS, grant permission, try a direct browser tab.
- Dense/distorted texture: lower Memory or level, stop input, or erase.
- Empty splice: play live pads or use the mic before splicing.
- Missing recording: finish, wait for Save WAV, download it, and only then leave.
- Installation failure elsewhere: use Node 24+, public npm access, and the
  portable lockfile supplied in the archive; do not copy `node_modules` between
  operating systems.

## 12. Context, sources, and rights

These are the references already cited by the app, provided for further reading,
not newly independently verified historical findings:

- Discreetly Decoding Eno's Music:
  https://www.audiotechnology.com/features/discreetly-decoding-enos-music
- Reprint of the 1979 Studio as Compositional Tool lecture (see host's provenance
  cautions): https://georgesdupuis.substack.com/p/june-15-1979-brian-eno-at-new-music
- JavaScript Systems Music:
  https://teropa.info/blog/2016/07/28/javascript-systems-music.html
- Deconstructing Discreet Music:
  https://reverbmachine.com/blog/deconstructing-brian-enos-discreet-music/

No project LICENSE file was present at export time. This archive preserves the
project; it does not invent an open-source license or grant rights to third-party
names, fonts, music, or uploaded recordings. Confirm ownership and choose an
appropriate license before public redistribution. Dependencies retain their own
licenses; installed production build tooling is not bundled as `node_modules`.
