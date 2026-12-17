import { mediaBase } from './park-media.js';
const MUSIC_URL = new URL('audio/sakura-lanterns.mp3', mediaBase).href;
const VOLUME = .85;

// A decoded, looping recording keeps the score independent of frame rate. Only
// one current voice is kept; pausing remembers its position in the recording.
export function createBackgroundMusic(context, output) {
  let active = false, buffer, loading, failed = false, voice, offset = 0;

  function start() {
    if (!active || context.state !== 'running' || !buffer || voice) return;
    const source = context.createBufferSource(), gain = context.createGain();
    const now = context.currentTime;
    source.buffer = buffer; source.loop = true;
    gain.gain.setValueAtTime(0, now);
    gain.gain.setTargetAtTime(VOLUME, now, .35);
    source.connect(gain); gain.connect(output);
    const current = { source, gain, started: now };
    voice = current;
    source.onended = () => {
      source.disconnect(); gain.disconnect();
      if (voice === current) voice = null;
    };
    source.start(now, offset);
  }

  function load() {
    if (loading || failed || !active || context.state !== 'running') return;
    if (buffer) { start(); return; }
    loading = fetch(MUSIC_URL)
      .then(response => {
        if (!response.ok) throw new Error(`Music request failed: ${response.status}`);
        return response.arrayBuffer();
      })
      .then(data => context.decodeAudioData(data))
      .then(decoded => { buffer = decoded; start(); })
      .catch(error => { failed = true; console.warn('背景音乐暂时无法载入，下次互动时重试。', error); })
      .finally(() => { loading = null; });
  }

  function pause() {
    if (!voice) return;
    const current = voice, now = context.currentTime;
    offset = (offset + Math.max(0, now - current.started)) % buffer.duration;
    voice = null;
    current.gain.gain.cancelScheduledValues(now);
    current.gain.gain.setTargetAtTime(0, now, .025);
    current.source.stop(now + .15);
  }

  return {
    setActive(value) {
      active = Boolean(value);
      if (!active || context.state !== 'running') pause();
      else load();
    },
    retry() { failed = false; load(); },
    duck(duration = 1.2) {
      if (!voice) return;
      const now = context.currentTime, param = voice.gain.gain;
      param.cancelScheduledValues(now);
      param.setTargetAtTime(VOLUME * .32, now, .045);
      param.setTargetAtTime(VOLUME, now + duration, .45);
    },
  };
}
