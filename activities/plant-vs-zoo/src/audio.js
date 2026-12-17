const MUSIC = {
  defense: {
    stepDuration: .24,
    melody: [392, 0, 493.88, 587.33, 523.25, 493.88, 440, 0, 329.63, 392, 493.88, 0, 440, 392, 329.63, 0, 392, 493.88, 587.33, 659.25, 587.33, 523.25, 493.88, 0, 440, 0, 392, 329.63, 392, 0, 293.66, 0],
    bass: [130.81, 110, 146.83, 98]
  },
  zombie: {
    stepDuration: .27,
    melody: [196, 0, 233.08, 293.66, 261.63, 233.08, 196, 0, 164.81, 196, 233.08, 0, 220, 196, 164.81, 0, 196, 233.08, 293.66, 349.23, 293.66, 261.63, 233.08, 0, 220, 0, 196, 164.81, 196, 0, 146.83, 0],
    bass: [98, 82.41, 87.31, 73.42]
  }
};

export function initialAudioSetting(env) {
  const query = new URLSearchParams(env.location?.search || '').get('playloopSound');
  if (query === '1' || query === '0') return query === '1';
  try {
    const cookie = (env.document?.cookie || '').match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/);
    if (cookie) return cookie[1] === '1';
  } catch {/* Cookie access is optional in embedded contexts. */}
  try {
    const saved = env.localStorage?.getItem('sprout-strike-sound');
    if (saved === '1' || saved === '0') return saved === '1';
  } catch {/* Storage is optional. */}
  return true;
}
export class Audio {
  constructor(env = globalThis) {
    this.env = env;
    this.preview = new URLSearchParams(env.location?.search || '').get('playloopPreview') === '1';
    this.enabled = this.preview ? false : initialAudioSetting(env);
    this.active = false;
    this.context = null;
    this.master = null;
    this.nextNote = null;
    this.noteIndex = 0;
    this.lastShot = -Infinity;
    this.lastHit = -Infinity;
    this.lastBite = -Infinity;
    this.noiseBuffer = null;
    this.mode = 'defense';
    env.PlayloopAudio = {
      getEnabled: () => this.enabled,
      setEnabled: value => this.setEnabled(value)
    };
  }
  setEnabled(value) {
    if (this.preview) return;
    this.enabled = Boolean(value);
    try {
      this.env.document.cookie = `playloop_sound=${this.enabled ? 1 : 0}; Path=/; SameSite=Lax`;
    } catch {/* Embedded storage may be restricted. */}
    try {
      this.env.localStorage?.setItem('sprout-strike-sound', this.enabled ? '1' : '0');
    } catch {}
    this.applyGain();
    this.env.document?.dispatchEvent(new Event('garden-sound'));
  }
  applyGain() {
    if (this.master) this.master.gain.value = this.enabled && this.active ? .3 : 0;
  }
  unlock() {
    if (this.preview) return;
    try {
      if (!this.context) {
        const Context = this.env.AudioContext || this.env.webkitAudioContext;
        if (!Context) return;
        this.context = new Context();
        this.master = this.context.createGain();
        this.master.connect(this.context.destination);
        this.applyGain();
      }
      if (this.context.state === 'suspended' || this.context.state === 'interrupted') {
        Promise.resolve(this.context.resume()).then(() => { this.nextNote = null; }).catch(() => {});
      }
    } catch {/* Silent play is still functional when audio is unavailable. */}
  }
  setActive(value) {
    if (this.active !== value) {
      this.active = value;
      this.nextNote = null;
      this.applyGain();
    }
  }
  tone(frequency, duration = .1, type = 'sine', volume = .4, endFrequency = frequency, delay = 0) {
    if (!this.enabled || !this.active || !this.context || this.context.state !== 'running') return;
    const ctx = this.context,
      osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      t = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), t + duration);
    gain.gain.setValueAtTime(.001, t);
    gain.gain.linearRampToValueAtTime(volume, t + Math.min(.012, duration / 5));
    gain.gain.exponentialRampToValueAtTime(.001, t + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + duration + .01);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }
  noise(duration = .08, volume = .4, frequency = 1200, delay = 0, highpass = false) {
    if (!this.enabled || !this.active || !this.context || this.context.state !== 'running') return;
    const ctx = this.context;
    if (!this.noiseBuffer) {
      this.noiseBuffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .5), ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(), t = ctx.currentTime + delay;
    source.buffer = this.noiseBuffer;
    filter.type = highpass ? 'highpass' : 'bandpass';
    filter.frequency.setValueAtTime(frequency, t);
    filter.Q.value = .8;
    gain.gain.setValueAtTime(.001, t);
    gain.gain.linearRampToValueAtTime(volume, t + .005);
    gain.gain.exponentialRampToValueAtTime(.001, t + duration);
    source.connect(filter); filter.connect(gain); gain.connect(this.master);
    source.start(t); source.stop(t + duration + .01);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
  }
  consume(events, mode = 'defense') {
    if (this.mode !== mode) { this.mode = mode; this.noteIndex = 0; this.nextNote = null; }
    for (const e of events) {
      // Each new level/restart resets simulation time; audio throttles must follow it.
      if (e.type === 'start') {
        this.lastShot = -Infinity;
        this.lastHit = -Infinity;
        this.lastBite = -Infinity;
        this.noteIndex = 0;
        this.nextNote = null;
      }
      if (e.type === 'explosion') {
        if (e.weaponId === 'melon') { this.tone(92, .2, 'triangle', .4, 35); this.noise(.16, .5, 580); }
        else { this.tone(65, .4, 'sawtooth', .4, 25); this.tone(150, .22, 'triangle', .3, 40); }
      }
      if (e.type === 'armed') this.tone(740, .12, 'sine', .25, 980);
      if (e.type === 'shot' && e.source === 'player' && e.time - this.lastShot > .05) {
        if (e.weaponId === 'melon') this.tone(160, .16, 'triangle', .5, 65);
        else if (e.weaponId === 'corn') this.tone(520, .08, 'triangle', .4, 190);
        else this.tone(380, .075, 'triangle', .5, 120);
        this.lastShot = e.time;
      }
      if (e.type === 'butterHit') { this.tone(610, .12, 'sine', .3, 390); this.noise(.06, .2, 1700); }
      if (e.type === 'hit' && e.time - this.lastHit > .07) {
        this.tone(185, .09, 'triangle', .6, 55);
        this.noise(.055, .65, 900);
        this.lastHit = e.time;
      }
      if (e.type === 'bite' && e.time - this.lastBite >= .16) {
        this.noise(.09, .7, 1400);
        this.noise(.055, .5, 850, .09);
        this.tone(145, .12, 'sawtooth', .3, 55);
        this.lastBite = e.time;
      }
      if (e.type === 'heavy') {
        this.tone(85, .3, 'sawtooth', .35, 35);
        this.tone(240, .2, 'triangle', .45, 65);
      }
      if (e.type === 'melee') this.tone(mode === 'zombie' ? 220 : 170, .12, 'triangle', .35, 50);
      if (e.type === 'dash') this.tone(mode === 'zombie' ? 100 : 270, mode === 'zombie' ? .16 : .12, mode === 'zombie' ? 'triangle' : 'sine', .35, mode === 'zombie' ? 50 : 700);
      if (e.type === 'sun' && mode !== 'zombie' && e.source !== 'plant') this.tone(880, .13, 'sine', .3, 1174);
      if (e.type === 'summon') {
        this.tone(196, .25, 'triangle', .32, 294);
        this.tone(98, .2, 'sine', .2, 147);
      }
      if (e.type === 'graveBuilt') { this.tone(196, .25, 'triangle', .3, 392); this.tone(98, .3, 'sine', .2, 196); }
      if (e.type === 'giantSmash') { this.tone(72, .22, 'sawtooth', .36, 28); this.tone(155, .12, 'triangle', .22, 48); }
      if (e.type === 'capture' || e.type === 'territoryCaptured') this.tone(523.25, .4, 'triangle', .35, 1046.5);
      if (e.type === 'coreLayer') {
        this.tone(150, .3, 'sawtooth', .3, 45);
        this.tone(440, .3, 'triangle', .3, 880);
      }
      if (e.type === 'plant') this.tone(400, .16, 'triangle', .4, 750);
      if (e.type === 'plantDeath' && mode === 'zombie') {
        this.tone(300, .15, 'triangle', .2, 110);
        if (e.heal > 0) this.tone(520, .2, 'sine', .2, 700);
      }
      if (e.type === 'plantRemoved') this.tone(240, .12, 'triangle', .3, 120);
      if (e.type === 'hurt') { this.tone(120, .22, 'sawtooth', .5, 45); this.noise(.12, .65, 500); }
      if (e.type === 'shieldHit') { this.tone(760, .12, 'triangle', .3, 280); this.noise(.045, .28, 3200); }
      if (e.type === 'shieldBroken') { this.tone(340, .25, 'sawtooth', .25, 70); this.noise(.18, .4, 2100); }
      if (e.type === 'shieldBought') this.tone(440, .16, 'triangle', .25, 660);
      if (e.type === 'shopPurchased' && e.itemId !== 'shield') {
        if (e.itemId === 'potion') { this.tone(520, .22, 'sine', .25, 900); this.tone(780, .18, 'sine', .18, 1040, .08); }
        else if (e.itemId === 'horn') {
          this.tone(196, .35, 'sawtooth', .2, 294);
          this.tone(294, .35, 'triangle', .22, 392, .12);
        } else if (e.itemId === 'smoke') this.noise(.3, .35, 1100);
        else if (e.itemId === 'fertilizer') { this.tone(220, .2, 'triangle', .22, 440); this.tone(330, .25, 'sine', .18, 660, .08); }
        else this.tone(350, .16, 'triangle', .25, 700);
      }
      if (e.type === 'baseHit' && mode !== 'zombie') { this.tone(90, .2, 'triangle', .5, 35); this.noise(.14, .55, 650); }
      if (e.type === 'wave') this.tone(240, .25, 'triangle', .5, 320);
      if (e.type === 'respawn') this.tone(520, .35, 'sine', .35, 1040);
      if (e.type === 'won' || e.type === 'clear') this.tone(660, .5, 'triangle', .4, 1320);
      if (e.type === 'lost') this.tone(180, .7, 'triangle', .4, 65);
    }
  }
  update() {
    if (!this.context || this.context.state !== 'running' || !this.enabled || !this.active) return;
    const now = this.context.currentTime;
    // Schedule slightly ahead of the render loop so the beat remains steady across uneven frames.
    if (this.nextNote === null || this.nextNote < now - .25) this.nextNote = now;
    const { stepDuration, melody, bass } = MUSIC[this.mode === 'zombie' ? 'zombie' : 'defense'];
    while (this.nextNote <= now + .1) {
      const step = this.noteIndex++ % melody.length, delay = Math.max(0, this.nextNote - now), note = melody[step];
      if (note) this.tone(note, stepDuration * .85, 'triangle', .21, note, delay);
      if (step % 2 === 0) {
        const root = bass[Math.floor(step / 8)];
        this.tone(root, .38, 'sine', .3, root, delay);
        this.tone(root * 2, .24, 'triangle', .1, root * 2, delay);
      }
      if (step % 4 === 0) this.tone(115, .13, 'sine', .45, 35, delay);
      if (step % 4 === 2) this.noise(.08, .25, 1900, delay);
      this.noise(.025, .1, 5500, delay, true);
      this.nextNote += stepDuration;
    }
  }
}
