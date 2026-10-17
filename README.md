# Open Circuit — Tape Studies

A mobile-friendly browser instrument inspired by Brian Eno's 1970s tape-loop
experiments. Four systems: two-deck memory, discreet circuitry, unequal orbits,
and a half-speed room.

This is a standalone transfer of the current app, including centered microphone
input, seven synthesized sound seeds, popup tips, and the Eno–Fripp-inspired
recipe. The interface, audio engine, and tests are preserved. Unused workspace
scaffolding and Replit-only development plugins are not needed or included.

## Run

Use Node.js 24 or newer:

```sh
npm install
npm run dev
```

Open the served URL, not index.html directly. The default port is 5000; PORT can
override it. BASE_PATH defaults to `/`. Neither variable is a secret.

```sh
npm test          # Audio engine, microphone graph, and sound-seed tests
npm run build     # Production static website in dist/
npm run preview   # Preview the production build locally
```

## Move to another Replit account

1. Sign into the destination Replit account.
2. Open https://replit.com/import and choose GitHub.
3. Connect a GitHub account that can read this repository, select the repository,
   and import it. Private repositories require access from the connected account.
4. If dependencies were not installed automatically, run `npm install` in Shell.
5. Set the Run command to `npm run dev` if the importer has not detected it,
   then run the app.

Import documentation: https://docs.replit.com/build/import-from-providers

No API keys, SESSION_SECRET, database, backend service, or storage migration is
required. Audio processing takes place in the browser. Live loops and loaded
audio are transient; save recordings as WAV files before closing the old page.
This transfer does not move the old deployment URL or Replit conversation history.

## Audio and privacy

- Microphone access requires HTTPS (or localhost) and browser permission.
- Tap Start listening before playing; start at a low listening level.
- Use headphones to prevent acoustic feedback.
- Live microphone input is centered; uploaded stereo audio stays stereo.
- Record output, then stop and wait for the WAV download before closing the page.
- Do not finalize recording from a timeout: wait for the worklet's final chunk.
- Uploaded sounds are processed locally, not sent to a server.
- Google Fonts are loaded externally; system-font fallbacks are available.
- Home-screen metadata is included, but offline support is not promised.
- No copyrighted recordings are included. There is no endorsement by Brian Eno.

## Verification limits

Automated DSP and seed tests pass. Simulated browser microphone tests produced
matching left/right output. Physical iPhone microphone and interruption behavior
still need device verification. The automated browser previously stalled on
AudioWorklet loading, so full playback-to-WAV verification was not completed there.

## Source map

- `index.html`: instrument interface and tips
- `src/main.tsx`: entry point (no React runtime is required)
- `src/studio/`: controller, styles, microphone routing, synthesized seeds
- `public/tape-worklet.js`: stereo audio engine
- `public/`: icons and home-screen manifest
- `tests/`: audio regression tests
