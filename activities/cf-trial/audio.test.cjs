const assert = require('node:assert/strict');
const test = require('node:test');

async function setupAudio() {
  const { createCfAudio } = await import('./audio.js');
  const played = [];
  const makeNode = () => ({
    gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} },
    threshold: { value: 0 },
    knee: { value: 0 },
    ratio: { value: 1 },
    attack: { value: 0 },
    release: { value: 0 },
    connect(target) {
      return target;
    },
  });
  const fakeCtx = {
    sampleRate: 44100,
    currentTime: 0,
    state: 'running',
    destination: {},
    resume: async () => {},
    close: async () => {},
    createDynamicsCompressor: makeNode,
    createGain: makeNode,
    createBiquadFilter: () => ({ ...makeNode(), frequency: { value: 0 } }),
    createBuffer(channels, length) {
      const data = new Float32Array(length);
      return { length, getChannelData: () => data };
    },
    createBufferSource() {
      const src = {
        buffer: null,
        playbackRate: { value: 1 },
        connect(target) {
          return target;
        },
        start() {
          played.push({ buffer: src.buffer, rate: src.playbackRate.value });
        },
        stop() {},
      };
      return src;
    },
  };

  const controller = new AbortController();
  const audio = createCfAudio({ getEnabled: () => true }, fakeCtx, controller.signal);

  return { audio, played, controller, fakeCtx };
}

test('cf-trial footstep audio pre-bakes smooth multi-variant buffers for walk and crouch', async () => {
  const { audio, played, controller } = await setupAudio();
  for (let i = 0; i < 6; i++) audio.playStep(false);
  for (let i = 0; i < 4; i++) audio.playStep(true);

  assert.equal(played.length, 10);
  const walkBuffers = new Set(played.slice(0, 6).map(item => item.buffer));
  const crouchBuffers = new Set(played.slice(6).map(item => item.buffer));
  assert.ok(walkBuffers.size >= 3, 'walk footsteps rotate through multiple baked variants');
  assert.ok(crouchBuffers.size >= 2, 'crouch footsteps rotate through multiple baked variants');

  const peakOf = buf => {
    const samples = buf.getChannelData(0);
    assert.equal(Math.abs(samples[0]), 0, 'footstep starts smoothly at zero without click');
    assert.ok(Math.abs(samples[samples.length - 1]) < 0.005, 'footstep fades cleanly at tail');
    let peak = 0;
    for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
    return peak;
  };

  const walkPeak = peakOf(played[0].buffer);
  const crouchPeak = peakOf(played[6].buffer);
  assert.ok(walkPeak > 0.08 && walkPeak < 0.35, `unexpected walk peak ${walkPeak}`);
  assert.ok(crouchPeak > 0.015 && crouchPeak < walkPeak * 0.65, `crouch peak ${crouchPeak} should be softer than walk ${walkPeak}`);

  controller.abort();
});

test('six distinct shot banks include both sidearms and fade to silence', async () => {
  const { audio, played, controller, fakeCtx } = await setupAudio();
  try {
    for (let id = 0; id < 6; id++) {
      // Far sounds use the same source without extra echo and local clink nodes.
      fakeCtx.currentTime += 1;
      audio.playShot(id, 30);
    }
    assert.equal(played.length, 6);
    const durations = played.map(({ buffer }) => buffer.length / fakeCtx.sampleRate);
    assert.ok(durations[4] < durations[0]);
    assert.ok(durations[5] > durations[1]);
    assert.ok(durations[1] > durations[2]);
    for (const { buffer } of played) {
      const samples = buffer.getChannelData(0);
      assert.ok(samples.every(value => Math.abs(value) < 1));
      assert.ok(samples.some(value => Math.abs(value) > 0.4));
      assert.ok(samples.at(-1) === 0);
    }
  } finally {
    controller.abort();
  }
});
