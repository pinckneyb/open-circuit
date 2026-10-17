// @ts-nocheck
// Locally synthesized seed sounds. Original tones only; no samples, no network.
function buf(ctx, dur, fn) {
  const sr = ctx.sampleRate, b = ctx.createBuffer(2, Math.ceil(sr * dur), sr);
  for (let c = 0; c < 2; c++) { const a = b.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] = fn(i / sr, c, i); }
  let peak = 0; for (let c = 0; c < 2; c++) for (const s of b.getChannelData(c)) peak = Math.max(peak, Math.abs(s));
  if (peak > 0.5) for (let c = 0; c < 2; c++) { const a = b.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] *= 0.5 / peak; }
  return b;
}
const hz = n => 440 * 2 ** ((n - 69) / 12), TAU = Math.PI * 2;
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1; }

export const SEEDS = [
  { id: 'bell', name: 'Glass bell', tag: 'INHARMONIC', clue: 'One strike, long shimmer. Bright partials beat against their own echoes — lower Tone to frost them over.',
    make: ctx => buf(ctx, 6, (t, c) => { const f = hz(76) * (c ? 1.003 : 1); return [1, 2.76, 5.4, 8.93].reduce((s, r, k) => s + Math.sin(TAU * f * r * t) * Math.exp(-t * (0.7 + k * 1.1)) / (k + 1.4), 0) * Math.min(1, t * 400) * 0.5; }) },
  { id: 'swell', name: 'Bowed swell', tag: 'GUITAR-ISH', clue: 'No attack, just arrival. Overlaps itself into a drone — the classic loop food. Pair with high Memory.',
    make: ctx => buf(ctx, 8, (t, c) => { const env = Math.sin(Math.PI * t / 8) ** 2; let s = 0; for (const [n, g] of [[52, 1], [59, 0.7], [64, 0.35]]) for (let h = 1; h <= 6; h++) s += g * Math.sin(TAU * hz(n) * h * (1 + (c ? 0.0015 : -0.0015)) * t + h) / (h * h * 0.8); return s * env * 0.2; }) },
  { id: 'hum', name: 'Mains hum', tag: 'LOW / STEADY', clue: 'A slow-beating floor. Layer it under bells; too much Memory and it swallows the room.',
    make: ctx => buf(ctx, 7, (t, c) => { const env = Math.min(1, t / 1.5, (7 - t) / 1.5); const f = 55 + (c ? 0.4 : 0); return env * (Math.sin(TAU * f * t) * 0.5 + Math.sin(TAU * f * 2.01 * t) * 0.25 + Math.sin(TAU * f * 3 * t) * 0.12) * 0.6; }) },
  { id: 'rain', name: 'Window rain', tag: 'NOISE / DROPS', clue: 'Hiss plus scattered taps. Every echo smears it softer — Wear up, Tone down, and it turns to weather.',
    make: ctx => { const r = [rng(7), rng(19)], lp = [0, 0], drops = rng(3), list = []; for (let k = 0; k < 40; k++) list.push([(drops() + 1) * 3.4, hz(84 + Math.floor((drops() + 1) * 8)), drops() > 0 ? 0 : 1]);
      return buf(ctx, 7, (t, c) => { lp[c] += 0.08 * (r[c]() - lp[c]); const env = Math.min(1, t / 1.2, (7 - t) / 1.2); let d = 0; for (const [s, f, ch] of list) if (t > s && t < s + 0.15 && ch === c) d += Math.sin(TAU * f * (t - s)) * Math.exp(-(t - s) * 40) * 0.5; return env * lp[c] * 0.9 + d; }); } },
  { id: 'piano', name: 'Felt piano', tag: 'FOUR NOTES', clue: 'A soft falling figure. In Unequal orbits each loop takes a different slice, so fragments collide into accidental chords.',
    make: ctx => buf(ctx, 7, (t, c) => { let s = 0; [[64, 0], [71, 1.6], [69, 3.1], [57, 4.4]].forEach(([n, st], k) => { const u = t - st; if (u > 0) { const f = hz(n), pan = (k % 2 === c) ? 1 : 0.55; s += pan * Math.exp(-u * 1.3) * Math.min(1, u * 120) * (Math.sin(TAU * f * u) + 0.3 * Math.sin(TAU * f * 2 * u) * Math.exp(-u * 3) + 0.1 * Math.sin(TAU * f * 3.01 * u) * Math.exp(-u * 5)); } }); return s * 0.3; }) },
  { id: 'pluck', name: 'Kalimba ticks', tag: 'RHYTHMIC', clue: 'Short plucks on a grid. Set Head distance off the grid (try 3.7 s) and the pattern starts arguing with itself.',
    make: ctx => { const sr = ctx.sampleRate, notes = [67, 74, 72, 67, 79, 74], out = [new Float32Array(sr * 5), new Float32Array(sr * 5)];
      notes.forEach((n, k) => { const st = Math.floor(k * 0.55 * sr), f = hz(n); for (let c = 0; c < 2; c++) { const pan = k % 2 === c ? 1 : 0.4; for (let i = 0; i < sr * 1.4 && st + i < out[c].length; i++) { const u = i / sr; out[c][st + i] += pan * Math.exp(-u * 5) * (Math.sin(TAU * f * u) + 0.4 * Math.sin(TAU * f * 5.1 * u) * Math.exp(-u * 30)) * 0.35; } } });
      return buf(ctx, 5, (t, c, i) => out[c][i] || 0); } },
  { id: 'choir', name: 'Breath choir', tag: 'VOWELS', clue: 'Filtered air that almost sings "ah". Half-speed room turns it into a cathedral one octave down.',
    make: ctx => { const r = [rng(41), rng(43)], st = [[0, 0], [0, 0]]; return buf(ctx, 8, (t, c) => { const env = Math.sin(Math.PI * t / 8) ** 1.5; let s = 0; for (const n of [57, 64, 69]) s += Math.sin(TAU * hz(n) * t + Math.sin(TAU * 5 * t) * 0.3) * (0.6 + 0.4 * Math.sin(TAU * hz(n) * 2 * t)); st[c][0] += 0.02 * (r[c]() - st[c][0]); return env * (s * 0.12 + st[c][0] * 2) * 0.8; }); } },
];
