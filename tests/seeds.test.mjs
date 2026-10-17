import test from 'node:test';
import assert from 'node:assert/strict';
import { SEEDS } from '../src/studio/seeds.ts';

const context = {
  sampleRate: 24000,
  createBuffer(count, length, sampleRate) {
    const channels = Array.from({ length: count }, () => new Float32Array(length));
    return { numberOfChannels: count, length, duration: length / sampleRate, getChannelData: c => channels[c] };
  },
};

for (const seed of SEEDS) {
  test(`${seed.name} creates finite, non-silent stereo audio with bounded peaks`, () => {
    const b = seed.make(context);
    assert.equal(b.numberOfChannels, 2);
    assert.ok(b.duration >= 5 && b.duration <= 8);
    for (let c = 0; c < 2; c++) {
      let peak = 0;
      for (const s of b.getChannelData(c)) {
        assert.ok(Number.isFinite(s));
        peak = Math.max(peak, Math.abs(s));
      }
      assert.ok(peak > .01 && peak <= .501, `channel ${c} peak ${peak}`);
    }
  });
}
