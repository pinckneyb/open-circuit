/**
 * Center live input only. Some phone interfaces expose two channels but supply
 * signal on just one; treating that as stereo leaves the other ear silent.
 * Downmix before duplicating, so either hardware channel reaches both ears.
 * Uploaded stereo recordings deliberately bypass this graph.
 */
export function createCenteredMicrophone(context, stream) {
  const source = context.createMediaStreamSource(stream);
  const mono = context.createGain();
  mono.channelCount = 1;
  mono.channelCountMode = 'explicit';
  mono.channelInterpretation = 'speakers';
  const stereo = context.createChannelMerger(2);
  source.connect(mono);
  mono.connect(stereo, 0, 0);
  mono.connect(stereo, 0, 1);
  return {
    connect(destination) { return stereo.connect(destination); },
    disconnect() {
      source.disconnect();
      mono.disconnect();
      stereo.disconnect();
    },
  };
}
