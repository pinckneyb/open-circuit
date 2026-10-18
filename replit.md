# Open Circuit — Tape Studies

Browser-based audio instrument. Preserve the existing standalone Vite structure;
no backend, database, or secrets are required.

## Run on Replit

- Runtime: Node.js 24.
- Install dependencies with `npm ci`.
- Press Run to start the `Start application` workflow (`npm run dev`).
- Vite serves on `0.0.0.0:5000`, with proxied hosts allowed.
- Open Preview to use the instrument. Tap **Start listening** to enable audio.
- Microphone input requires HTTPS and browser permission. Use headphones and a
  low listening level to avoid feedback.
- Loops and uploaded audio are temporary; save recordings as WAV before leaving.

## Checks

- `npm test`: audio-engine, microphone-routing, and synthesized-seed tests.
- `npm run build`: production static website in `dist/`.
- `npm run preview`: serve the production build on port 5000 (stop the dev
  workflow first).

Automated tests do not replace physical-device microphone, interruption, or
end-to-end audible playback and WAV-download checks.
