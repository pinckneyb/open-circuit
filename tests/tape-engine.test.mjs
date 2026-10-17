import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const code = readFileSync(new URL('../public/tape-worklet.js', import.meta.url), 'utf8');
const rate = 8000;
function engine(values = {}) {
  let Processor;
  const messages = [];
  vm.runInNewContext(code, {
    sampleRate: rate,
    Float32Array, Math,
    AudioWorkletProcessor: class {
      port = { postMessage: data => messages.push(data) };
    },
    registerProcessor: (_, ctor) => { Processor = ctor; },
  });
  const p = new Processor();
  const send = data => p.port.onmessage({ data });
  send({ type: 'params', values: { run: true, wear: 0, volume: .5, mix: 1, ...values } });
  send({ type: 'reset' });
  // Set smoothed controls to their targets to isolate DSP behavior.
  p.volume = p.p.volume;
  p.mix = p.p.mix;
  function render(frames, signal = () => 0, channels = 2, disconnected = false) {
    const result = Array.from({ length: channels }, () => new Float32Array(frames));
    for (let start = 0; start < frames; start += 128) {
      const n = Math.min(128, frames - start);
      const input = [Float32Array.from({ length: n }, (_, i) => signal(start + i))];
      const output = result.map(() => new Float32Array(n));
      assert.equal(p.process(disconnected ? [] : [input], [output]), true);
      output.forEach((a, c) => result[c].set(a, start));
    }
    for (const channel of result) assert.ok(channel.every(Number.isFinite), 'all output samples finite');
    return result;
  }
  return { p, send, render, messages };
}
const peak = a => a.reduce((m, x) => Math.max(m, Math.abs(x)), 0);

test('two-deck impulse returns after head distance, with decaying feedback', () => {
  const { render } = engine({ time: .5, feedback: .5 });
  const [a] = render(rate * 2, i => i === 0 ? 1 : 0);
  assert.equal(peak(a.slice(0, rate / 2)), 0);
  const first = peak(a.slice(rate / 2, rate));
  const second = peak(a.slice(rate, rate * 1.5));
  assert.ok(first > .1);
  assert.ok(second > .01 && second < first);
});
test('tape speed changes delay time', () => {
  const { render } = engine({ time: .5, speed: .5 });
  const [a] = render(rate + 128, i => i === 0 ? 1 : 0);
  assert.equal(peak(a.slice(0, rate)), 0);
  assert.ok(peak(a.slice(rate)) > .1);
});
test('discreet circuit produces the main return and short echo', () => {
  const { render } = engine({ machine: 'discreet', time: .5, feedback: 0 });
  const [a] = render(rate * 2, i => i === 0 ? 1 : 0);
  assert.ok(peak(a.slice(4000, 4200)) > .1);
  assert.ok(peak(a.slice(7040, 7240)) > .01);
});
test('half-speed source advances half as far and reverse changes the start', () => {
  const e = engine({ machine: 'half', speed: .5 });
  const seed = Float32Array.from({ length: rate }, (_, i) => i < rate / 2 ? .4 : -.4);
  e.send({ type: 'seed', channels: [seed, seed] });
  const [forward] = e.render(rate / 2);
  assert.equal(e.p.travel, rate / 4);
  assert.ok(forward[1000] > 0);
  e.send({ type: 'seed', channels: [seed, seed] });
  e.send({ type: 'params', values: { reverse: true } });
  const [reverse] = e.render(rate / 2);
  assert.ok(reverse[1000] < 0);
});
test('seven independent loops make sound; muting all lanes removes it', () => {
  const e = engine({ machine: 'airports' });
  const seed = new Float32Array(rate * 7).fill(.3);
  e.send({ type: 'seed', channels: [seed, seed] });
  assert.ok(peak(e.render(rate / 2)[0]) > .05);
  e.send({ type: 'params', values: { muted: Array(7).fill(true) } });
  assert.ok(peak(e.render(1024)[0].slice(512)) < .00001);
});
test('pause outputs silence without advancing stored tape', () => {
  const e = engine();
  e.render(256);
  const age = e.p.age;
  e.send({ type: 'params', values: { run: false } });
  assert.equal(peak(e.render(1024, () => .5)[0]), 0);
  assert.equal(e.p.age, age);
});
test('empty splice rejects silence; live input becomes a six-second maximum splice', () => {
  const e = engine();
  e.render(rate);
  e.send({ type: 'splice' });
  assert.equal(e.messages.at(-1).type, 'empty');
  e.render(rate * 7, i => Math.sin(i / 10) * .2);
  e.send({ type: 'splice' });
  assert.equal(e.messages.at(-1).type, 'spliced');
  assert.equal(e.messages.at(-1).seconds, 6);
  assert.equal(e.p.seed[0].length, rate * 6);
});
test('recording flushes complete stereo samples without losing duplicate-start audio', () => {
  const e = engine({ mix: 0 });
  e.send({ type: 'record', on: true });
  e.render(1000, () => .25);
  e.send({ type: 'record', on: true });
  e.render(1000, () => .25);
  e.send({ type: 'record', on: false });
  const samples = e.messages.filter(m => m.type === 'recordChunk').flatMap(m => [...m.samples]);
  assert.equal(samples.length, 4000);
  assert.ok(samples.every(x => x > .1));
  assert.equal(e.messages.at(-1).type, 'recordDone');
});
test('missing input and mono output do not crash; erase clears source and delay', () => {
  const e = engine();
  e.render(128, () => 0, 1, true);
  e.render(rate, () => .2);
  e.send({ type: 'reset' });
  assert.equal(peak(e.p.tape[0]), 0);
  assert.equal(e.p.hcount, 0);
  assert.equal(e.p.seed[0].length, 1);
});
