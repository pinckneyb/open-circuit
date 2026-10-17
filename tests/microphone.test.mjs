import test from 'node:test';
import assert from 'node:assert/strict';
import { createCenteredMicrophone } from '../src/studio/microphone.mjs';

test('live microphone downmixes once and routes mono to both stereo channels', () => {
  const nodes = [];
  const node = kind => {
    const n = { kind, connections: [], connect(...args) { this.connections.push(args); }, disconnect() { this.connections = []; } };
    nodes.push(n);
    return n;
  };
  const stream = {};
  const context = {
    createMediaStreamSource(s) { assert.equal(s, stream); return node('source'); },
    createGain() { return node('mono'); },
    createChannelMerger(n) { assert.equal(n, 2); return node('stereo'); },
  };
  const mic = createCenteredMicrophone(context, stream);
  const [source, mono, stereo] = nodes;
  assert.equal(mono.channelCount, 1);
  assert.equal(mono.channelCountMode, 'explicit');
  assert.equal(mono.channelInterpretation, 'speakers');
  assert.deepEqual(source.connections, [[mono]]);
  assert.deepEqual(mono.connections, [[stereo, 0, 0], [stereo, 0, 1]]);
  const destination = {};
  mic.connect(destination);
  assert.deepEqual(stereo.connections, [[destination]]);
  mic.disconnect();
  assert.ok(nodes.every(n => n.connections.length === 0));
});
