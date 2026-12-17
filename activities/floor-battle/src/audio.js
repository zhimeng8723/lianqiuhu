const cookie = document.cookie.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/)?.[1];
const requested = new URLSearchParams(location.search).get('playloopSound');
let enabled = (requested === '0' || requested === '1' ? requested : cookie) !== '0';
let context;
let volume;

export function armAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!enabled || !Audio) return;
  if (!context) {
    context = new Audio();
    volume = context.createGain();
    volume.gain.value = 0.34;
    volume.connect(context.destination);
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
}

export function closeAudio() {
  return context?.close();
}

const sounds = {
  tap: [360, 510, 0.075, 'sine', 0.19],
  step: [480, 278, 0.065, 'triangle', 0.13],
  alert: [380, 710, 0.14, 'triangle', 0.24],
  land: [240, 107, 0.095, 'triangle', 0.20],
  jump: [245, 620, 0.14, 'triangle', 0.21],
  spring: [220, 1120, 0.23, 'sine', 0.24],
  blast: [155, 42, 0.22, 'sawtooth', 0.13],
  break: [176, 68, 0.12, 'triangle', 0.17],
  drop: [660, 440, 0.22, 'sine', 0.14],
  ready: [480, 480, 0.11, 'sine', 0.17],
  go: [450, 930, 0.24, 'triangle', 0.16],
  win: [410, 820, 0.36, 'triangle', 0.18],
  lose: [460, 186, 0.30, 'sine', 0.15],
};

export function play(name) {
  if (!enabled || context?.state !== 'running') return;
  const [start, end, length, type, strength] = sounds[name];
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const now = context.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(start, now);
  oscillator.frequency.exponentialRampToValueAtTime(end, now + length);
  envelope.gain.setValueAtTime(0.001, now);
  envelope.gain.linearRampToValueAtTime(strength, now + 0.013);
  envelope.gain.exponentialRampToValueAtTime(0.001, now + length);
  oscillator.connect(envelope);
  envelope.connect(volume);
  oscillator.start(now);
  oscillator.stop(now + length + 0.015);
}

export const audio = {
  getEnabled: () => enabled,
  setEnabled(value) {
    enabled = Boolean(value);
    if (volume) volume.gain.value = enabled ? 0.34 : 0;
    document.cookie = 'playloop_sound=' + Number(enabled) + '; Path=/; SameSite=Lax';
    window.dispatchEvent(new Event('floor-battle-audio'));
  },
};

window.PlayloopAudio = audio;
