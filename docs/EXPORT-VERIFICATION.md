# Export verification

This package contains the current source and a freshly generated production
build, plus a complete guide written from the actual controller, seed generators,
worklet, and interface text.

Checks performed for this export:

- `npm test`: all 17 tests passed under Node.js 24.
- `npm run build`: production build succeeded using pinned Vite 7.3.8.
- `git diff --check`: no whitespace errors in tracked changes.
- ZIP CRC integrity and SHA-256 checksums were checked after packaging.
- Extracted source/assets and built output were compared byte-for-byte with
  their originals. Only the exported dependency lockfile was intentionally
  normalized to public npm registry URLs; versions and integrity hashes stayed
  unchanged.

Not claimed:

- A fresh dependency installation on a different computer or operating system.
- A fully offline installer: npm dependencies and optional web fonts are not
  bundled.
- New physical-phone microphone or interruption tests.
- An interactive audible playback-to-WAV browser test.
- Recovery of unsaved live sessions, microphone audio, or external uploaded files.
- A new license grant or verification of third-party historical references.

The exporter includes an explicit list of project directories rather than the
whole workspace. It excludes secrets, environment files, `.git`, agent context,
installed dependencies, caches, and prior generated exports. `dist/` is included
inside the ZIP deliberately so the already-built website can be served without
installing build tools.

To make another export after changes:

```sh
npm test
npm run build
python3 tools/export_project.py
```

Recheck any claims in this document when exporting a modified project.
