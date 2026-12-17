import { createCinematicSoundtrack } from './cinematic-soundtrack.js?v=mobile-hd-cors-1';

/** Game effects and licensed cinematic music. Unlock only from a real user gesture. */
export function createGameAudio({ isMusicActive = () => false, onEnabledChange = () => {}, scope = globalThis.window ?? globalThis } = {}) {
  const doc = scope.document;
  const schedule = (callback, delay) => scope.setInterval(callback, delay);
  const cancel = timer => scope.clearInterval(timer);
  let enabled = initialEnabled(scope.location?.search ?? '', doc?.cookie ?? '');
  let unlocked = false;
  let shotBuffer = null;
  let scene = 'hangar';
  let musicRequested = true;
  let soundtrack = null;
  let musicSuspended = false;
  const audio = {
    ctx: null,
    master: null,
    lastHit: 0,
    musicTimer: null,
    get muted() { return !enabled; },
    get unlocked() { return unlocked; },
    get scene() { return scene; },
    getEnabled() { return enabled; },
    setEnabled(value) {
      enabled = Boolean(value);
      if (doc) {
        try { doc.cookie = `playloop_sound=${enabled ? 1 : 0}; Path=/; SameSite=Lax`; } catch { /* Cookie storage can be unavailable in an embedded player. */ }
      }
      applyMasterGain();
      if (!enabled) cancelMusic();
      else if (unlocked) {
        this.ensure();
        if (musicRequested && isMusicActive()) this.startMusic();
      }
      onEnabledChange(enabled);
    },
    ensure() {
      if (!unlocked || !enabled) return null;
      if (!this.ctx) {
        const AudioContext = scope.AudioContext || scope.webkitAudioContext;
        if (!AudioContext) return null;
        try {
          this.ctx = new AudioContext();
          this.master = this.ctx.createGain();
          this.master.connect(this.ctx.destination);
          applyMasterGain();
        } catch {
          this.ctx = null;
          this.master = null;
          return null;
        }
      }
      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        try { this.ctx.resume()?.catch?.(() => {}); } catch { /* The next gesture can retry a browser-denied resume. */ }
      }
      return this.ctx;
    },
    unlock() {
      unlocked = true;
      this.ensure();
      if (enabled && musicRequested && isMusicActive()) this.startMusic();
    },
    tone(type = 'ui', volume = .045) {
      const ctx = this.ensure();
      if (!ctx || !this.master || volume <= 0) return;
      if (type === 'shot') {
        // A complete, cached transient keeps cannon fire distinct on phone speakers.
        // Each volley owns its source; missile playback never starts or stops it.
        shotBuffer ??= createShotBuffer(ctx);
        const source = ctx.createBufferSource(), gain = ctx.createGain();
        source.buffer = shotBuffer;
        gain.gain.setValueAtTime(volume, ctx.currentTime);
        source.connect(gain);gain.connect(this.master);
        source.onended = () => { source.disconnect();gain.disconnect(); };
        source.start(ctx.currentTime + .008);
        return;
      }
      const now = ctx.currentTime;
      const [frequency, duration, shape] = {
        ui: [560, .08, 'sine'], hit: [520, .12, 'triangle'],
        explode: [82, .28, 'sawtooth'], hurt: [95, .13, 'square'], upgrade: [660, .18, 'triangle'],
        boss: [120, .32, 'sawtooth'], laser: [410, .09, 'sine'], boost: [140, .32, 'sawtooth'],
        roll: [360, .25, 'triangle'], missile: [115, .4, 'sawtooth'], missileImpact: [60, .48, 'sawtooth'],
        warning: [440, .23, 'square'], mission: [880, .5, 'triangle'], victory: [1046.5, .8, 'triangle'],
        defeat: [130.81, .9, 'sawtooth'], shield: [740, .2, 'sine'], beat: [68, .12, 'triangle'],
      }[type] ?? [560, .08, 'sine'];
      const { oscillator, gain } = createVoice(shape);
      oscillator.frequency.setValueAtTime(type === 'hit' ? 760 : frequency, now);
      oscillator.frequency.exponentialRampToValueAtTime(type === 'missile' ? 540 : type === 'missileImpact' ? 25 : type === 'hit' ? 250 : Math.max(35, frequency * .38), now + duration);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(.001, now + duration);
      oscillator.start(now);
      oscillator.stop(now + duration + .02);
      if (['hit', 'explode', 'missile', 'missileImpact'].includes(type)) {
        const click = createVoice('square');
        click.oscillator.frequency.setValueAtTime(type === 'missile' ? 65 : 180, now);
        click.gain.gain.setValueAtTime(volume * .22, now);
        click.gain.gain.exponentialRampToValueAtTime(.001, now + .035);
        click.oscillator.start(now);
        click.oscillator.stop(now + .04);
      }
    },
    toneNote(frequency, volume, duration, delay = 0) {
      const ctx = this.ensure();
      if (!ctx || !this.master || frequency <= 0 || volume <= 0 || duration <= 0) return;
      const now = ctx.currentTime + Math.max(0, delay);
      const { oscillator, gain } = createVoice('sine');
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(.001, now);
      gain.gain.linearRampToValueAtTime(volume, now + Math.min(.035, duration / 2));
      gain.gain.exponentialRampToValueAtTime(.001, now + duration);
      oscillator.start(now);
      oscillator.stop(now + duration + .02);
    },
    event(type) {
      if(type==='mission'||type==='victory') {
        const notes=type==='victory'?[261.63,329.63,392,523.25]:[329.63,392,493.88];
        notes.forEach((note,index)=>this.toneNote(note,.055,.72,index*.12));
        return;
      }
      if(type==='defeat'){[196,155.56,130.81].forEach((note,index)=>this.toneNote(note,.055,.7,index*.2));return}
      this.tone(type, type === 'explode' || type === 'missileImpact' ? .13 : type === 'missile' || type === 'shot' ? .085 : .05);
    },
    setScene(value) {
      if(!['hangar','battle','boss','result','silent'].includes(value))return;
      if(scene===value)return;
      scene=value;cancelMusic();musicRequested=value!=='silent'&&value!=='result';
      if(musicRequested)this.startMusic();
    },
    startMusic() {
      musicRequested=true;
      if (scene==='silent'||scene==='result'|| !enabled || !unlocked || !isMusicActive() || !this.ensure()) return;
      if (!soundtrack) {
        try { soundtrack=createCinematicSoundtrack({context:this.ctx,destination:this.master,scope}); }
        catch { return; } // Music support is optional; weapon and UI audio still work.
      }
      // Call play synchronously in the unlocking gesture, before resume() has
      // resolved, so mobile browsers can authorize this persistent media element.
      if (!doc?.visibilityState || doc.visibilityState === 'visible') {
        soundtrack.play(scene);musicSuspended=false;
      }
      if (this.musicTimer !== null) return;
      const currentScene = scene;
      this.musicTimer = schedule(() => {
        if (scene !== currentScene || this.musicTimer !== timer) return;
        updateMusic();
      }, 100);
      const timer = this.musicTimer;
    },
    stopMusic() {
      musicRequested=false;cancelMusic();
    },
  };

  function cancelMusic() {
    if(audio.musicTimer!==null){cancel(audio.musicTimer);audio.musicTimer=null}
    soundtrack?.stop();musicSuspended=false;
  }
  function updateMusic() {
    const visible = !doc?.visibilityState || doc.visibilityState === 'visible';
    if (!enabled || !musicRequested || !isMusicActive() || !visible || audio.ctx.state !== 'running') {
      if (!musicSuspended) soundtrack?.stop();
      musicSuspended=true;
      return;
    }
    if (musicSuspended) {soundtrack?.play(scene);musicSuspended=false;}
    soundtrack?.update();
  }
  function applyMasterGain() {
    if (!audio.master || !audio.ctx) return;
    audio.master.gain.setValueAtTime(enabled ? 1 : 0, audio.ctx.currentTime);
  }
  function createVoice(shape) {
    const oscillator = audio.ctx.createOscillator();
    const gain = audio.ctx.createGain();
    oscillator.type = shape;
    oscillator.connect(gain);
    gain.connect(audio.master);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    return { oscillator, gain };
  }
  scope.PlayloopAudio = { getEnabled: () => audio.getEnabled(), setEnabled: value => audio.setEnabled(value) };
  return audio;
}

function createShotBuffer(ctx) {
  const duration = .14, buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const samples = buffer.getChannelData(0);
  let seed = 173, phase = 0, low = 0, peak = 0;
  for (let index = 0; index < samples.length; index++) {
    const time = index / ctx.sampleRate;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = seed / 2147483648 - 1;
    low += .22 * (noise - low);
    phase += 2 * Math.PI * (190 + 540 * Math.exp(-time * 32)) / ctx.sampleRate;
    const attack = Math.min(1, time / .002), release = Math.min(1, (duration - time) / .016);
    const body = Math.sin(phase) * .6 * Math.exp(-time * 23);
    const crack = (noise - low) * .75 * Math.exp(-time * 48);
    samples[index] = (body + crack) * attack * release;
    peak = Math.max(peak, Math.abs(samples[index]));
  }
  for (let index = 0; index < samples.length; index++) samples[index] *= .95 / peak;
  return buffer;
}

function initialEnabled(search, cookie) {
  const urlValue = new URLSearchParams(search).get('playloopSound');
  if (urlValue === '1' || urlValue === '0') return urlValue === '1';
  const match = cookie.match(/(?:^|;\s*)playloop_sound=([01])(?:;|$)/);
  return match ? match[1] === '1' : true;
}
