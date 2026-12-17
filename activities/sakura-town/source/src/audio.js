import { createBackgroundMusic } from './background-music.js';

// Original music, ambience and effects share one real master output.
export function initialEnabled(search = location.search, cookie = document.cookie) {
  const url = new URLSearchParams(search).get('playloopSound');
  if (url === '1' || url === '0') return url === '1';
  const match = cookie.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/);
  return match ? match[1] === '1' : true;
}

export function createAudio() {
  let enabled = initialEnabled(), context, master, ambient, music, musicActive = false, nextBird = 0;
  const voices = new Set();
  function syncMusic() { music?.setActive(musicActive && enabled && !document.hidden); }
  function apply() {
    if (master) master.gain.setTargetAtTime(enabled ? 0.24 : 0, context.currentTime, 0.04);
    syncMusic();
  }
  function note(frequency, duration = 0.15, type = 'sine', volume = 0.22, delay = 0) {
    if (!context || context.state !== 'running' || !enabled) return;
    const t = context.currentTime + delay, oscillator = context.createOscillator(), gain = context.createGain();
    oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, t);
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    oscillator.connect(gain); gain.connect(master); oscillator.start(t); oscillator.stop(t + duration + 0.02);
    voices.add(oscillator); oscillator.onended = () => { voices.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
  }
  async function unlock() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      context = new Audio(); master = context.createGain(); master.connect(context.destination); apply();
      music = createBackgroundMusic(context, master);
      const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
      const data = buffer.getChannelData(0);
      let low = 0;
      for (let i = 0; i < data.length; i++) { low = 0.985 * low + (Math.random() * 2 - 1) * 0.015; data[i] = low; }
      ambient = context.createBufferSource(); ambient.buffer = buffer; ambient.loop = true;
      const filter = context.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 550;
      const wind = context.createGain(); wind.gain.value = 0.24;
      ambient.connect(filter); filter.connect(wind); wind.connect(master); ambient.start();
    }
    if (context.state === 'suspended') await context.resume().catch(() => {});
    syncMusic(); music?.retry();
  }
  const api = {
    getEnabled: () => enabled,
    setEnabled(value) {
      enabled = Boolean(value); document.cookie = `playloop_sound=${enabled ? 1 : 0}; Path=/; SameSite=Lax`; apply();
      window.dispatchEvent(new CustomEvent('sakura-sound', { detail: enabled }));
    },
  };
  window.PlayloopAudio = api;
  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) { syncMusic(); context.suspend().catch(() => {}); }
    // Resume is gesture driven; the next pointer/key interaction unlocks it.
  });
  return {
    ...api, unlock,
    setMusicActive(value) { musicActive = Boolean(value); syncMusic(); },
    tick(time, night = false) {
      if (time > nextBird) { nextBird = time + 7 + Math.random() * 10; if (!night) { note(1650, 0.15, 'sine', 0.04); note(2200, 0.13, 'sine', 0.03, 0.17); } }
    },
    play(kind) {
      // Give the puzzle bells and lantern rewards room above the score.
      music?.duck(kind.startsWith('solve-') || kind === 'finale' ? 2.6 : 1.2);
      if (kind.startsWith('chime-')) {
        const frequency = { 'chime-leaf': 659.25, 'chime-moon': 523.25, 'chime-flower': 783.99 }[kind] || 659.25;
        note(frequency, .85, 'sine', .18); note(frequency * 2, .35, 'sine', .045, .015);
      }
      else if (kind === 'solve-chimes') {
        // The third strike is still the flower bell. Leave a pause before the
        // victory flourish so it cannot sound like a fourth required note.
        note(783.99, .85, 'sine', .18); note(1567.98, .35, 'sine', .045, .015);
        [1046.5, 1318.5, 1567.98].forEach((frequency, index) => note(frequency, .9, 'sine', .13, .65 + index * .14));
      }
      else if (kind === 'solve-fox') {
        // Let the statue settle before the foxfire answers with a soft bell.
        [1046.5, 1318.5, 1567.98].forEach((frequency, index) => {
          const delay = .48 + index * .16;
          note(frequency, .95, 'sine', .12, delay);
          note(frequency * 2, .32, 'sine', .025, delay + .012);
        });
      }
      else if (kind.startsWith('solve-')) {
        [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => note(frequency, .7, 'sine', .14, index * .12));
      }
      else if (kind.startsWith('turn-')) { note(170, .12, 'triangle', .18); note(340, .14, 'sine', .08, .06); }
      else if (kind === 'light' || kind === 'finale') {
        const tones = kind === 'finale' ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [659.25, 783.99, 1046.5];
        tones.forEach((frequency, index) => note(frequency, kind === 'finale' ? .8 : .5, 'sine', .16, index * .13));
      }
      else if (kind === 'chop' || kind === 'till') { note(kind === 'chop' ? 170 : 100, 0.14, 'triangle', 0.45); note(85, 0.09, 'sine', 0.2, 0.035); }
      else if (kind === 'water') { for (let i = 0; i < 6; i++) note(600 + i * 100, 0.08, 'sine', 0.055, i * 0.055); }
      else if (kind === 'buildHome' || kind === 'upgradeHome') { note(220, 0.16, 'triangle', 0.4); note(440, 0.2, 'sine', 0.22, 0.08); }
      else { note(523.25, 0.18); note(659.25, 0.2, 'sine', 0.14, 0.09); if (kind === 'harvest' || kind === 'sleep') note(783.99, 0.27, 'sine', 0.13, 0.18); }
    },
  };
}
