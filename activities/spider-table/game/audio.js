const BEAT = 60 / 68;
const CHORDS = [
  { bass: 48, notes: [60, 64, 67, 71] },
  { bass: 45, notes: [60, 64, 67, 69] },
  { bass: 41, notes: [57, 60, 64, 67] },
  { bass: 43, notes: [55, 59, 62, 69] },
  { bass: 50, notes: [57, 60, 64, 65] },
  { bass: 45, notes: [57, 60, 64, 67] },
  { bass: 41, notes: [57, 60, 64, 67] },
  { bass: 43, notes: [55, 59, 62, 67] },
];
const frequency = note => 440 * 2 ** ((note - 69) / 12);
const EFFECT_VOLUME = 3;
const EFFECT_INTERVAL = { tap: .045, move: .055, deal: .25, undo: .1, hint: .2, complete: .25 };

// Audio is synthesized locally: no downloads, autoplay, or decoding delay.
export function createGameAudio({ enabled = true, musicEnabled = true } = {}) {
  let context, master, musicBus, effectsBus, paperBuffer;
  let unlocked = false, paused = false, transition = null;
  let musicTimer = null, nextBeat = 0, beatIndex = 0;
  const musicVoices = new Set();
  const effectVoices = new Set();
  const lastEffectAt = new Map();
  const active = () => enabled && unlocked && !paused;

  function track(sources, nodes, voices) {
    const voice = { sources, nodes };
    voices.add(voice);
    let remaining = sources.length;
    const disconnect = () => {
      sources.forEach(source => source.disconnect());
      nodes.forEach(node => node.disconnect());
      voices.delete(voice);
    };
    sources.forEach(source => { source.onended = () => { if (--remaining === 0) disconnect(); }; });
  }

  function stopVoices(voices) {
    voices.forEach(({ sources, nodes }) => {
      sources.forEach(source => {
        source.onended = null;
        try { source.stop(); } catch { /* Already ended. */ }
        source.disconnect();
      });
      nodes.forEach(node => node.disconnect());
    });
    voices.clear();
  }

  function stopMusic() {
    if (musicTimer !== null) clearInterval(musicTimer);
    musicTimer = null;
    stopVoices(musicVoices);
    nextBeat = 0;
    beatIndex = 0;
  }

  function tone(note, at, duration, volume, { pad = false, music = true } = {}) {
    const envelope = context.createGain();
    const fundamental = context.createOscillator();
    const overtone = context.createOscillator();
    const harmonic = context.createGain();
    fundamental.type = 'sine';
    overtone.type = 'sine';
    fundamental.frequency.value = frequency(note);
    overtone.frequency.value = frequency(note) * 2;
    harmonic.gain.value = pad ? .045 : music ? .12 : .065;
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, at + (pad ? .85 : music ? .018 : .025));
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration - .015);
    envelope.gain.linearRampToValueAtTime(0, at + duration);
    fundamental.connect(envelope);
    overtone.connect(harmonic);
    harmonic.connect(envelope);
    envelope.connect(music ? musicBus : effectsBus);
    track([fundamental, overtone], [envelope, harmonic], music ? musicVoices : effectVoices);
    fundamental.start(at); overtone.start(at);
    fundamental.stop(at + duration + .02); overtone.stop(at + duration + .02);
  }

  function scheduleBeat(at, index) {
    const chord = CHORDS[Math.floor(index / 8) % CHORDS.length];
    const step = index % 8;
    if (step === 0) {
      tone(chord.bass, at, BEAT * 7.9, .025, { pad: true });
      chord.notes.forEach(note => tone(note, at + .04, BEAT * 7.8, .009, { pad: true }));
    }
    // Leave breathing room between phrases, with a soft upper voice answering.
    if (step !== 3 && step !== 7) {
      const pattern = [0, 2, 1, 3, 2, 1, 3, 0];
      tone(chord.notes[pattern[step]], at + .025, 2.5, step === 0 ? .052 : .041);
    }
    if (step === 2 || step === 6) {
      tone(chord.notes[step === 2 ? 3 : 2] + 12, at + BEAT * .5, 2.8, .021);
    }
  }

  function startMusic() {
    if (!active() || !musicEnabled || context?.state !== 'running' || musicTimer !== null) return;
    nextBeat = context.currentTime + .06;
    const tick = () => {
      if (!active() || !musicEnabled || context.state !== 'running') return;
      try {
        // A throttled tab must never play a burst of missed notes.
        if (nextBeat < context.currentTime - .2) nextBeat = context.currentTime + .06;
        while (nextBeat < context.currentTime + .18) {
          scheduleBeat(nextBeat, beatIndex++);
          nextBeat += BEAT;
        }
      } catch { stopMusic(); }
    };
    musicTimer = setInterval(tick, 100);
    musicTimer.unref?.();
    tick();
  }

  function reconcile() {
    if (!context) return;
    const shouldRun = active();
    master.gain.setValueAtTime(shouldRun ? .55 : 0, context.currentTime);
    if (!shouldRun) {
      stopMusic();
      stopVoices(effectVoices);
      lastEffectAt.clear();
    }
    // Serialize suspend/resume so a rapid mute/unmute cannot leave a live
    // scheduler attached to a suspended context (or resume a hidden tab).
    if (transition) return;
    if (shouldRun && context.state === 'running') { startMusic(); return; }
    if (!shouldRun && context.state !== 'running') return;
    let operation;
    try { operation = shouldRun ? context.resume() : context.suspend(); } catch { return; }
    transition = Promise.resolve(operation);
    transition.then(() => {
      transition = null;
      if (active() !== shouldRun) reconcile();
      else if (active() && context.state === 'running') startMusic();
    }, () => {
      transition = null;
      stopMusic();
      stopVoices(effectVoices);
    });
  }

  function startFromGesture() {
    unlocked = true;
    if (!enabled || paused) return null;
    try {
      if (!context) {
        const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Audio) return null;
        const created = new Audio();
        const gain = created.createGain();
        const bus = created.createBiquadFilter();
        const effects = created.createBiquadFilter();
        const effectsGain = created.createGain();
        bus.type = 'lowpass';
        bus.frequency.value = 1800;
        bus.Q.value = .5;
        // All effects share the same warm top end, including celebration notes.
        effects.type = 'lowpass';
        effects.frequency.value = 2400;
        effects.Q.value = .5;
        // Raise action feedback independently; the music path stays unchanged.
        effectsGain.gain.value = EFFECT_VOLUME;
        gain.gain.value = .55;
        bus.connect(gain);
        effects.connect(effectsGain);
        effectsGain.connect(gain);
        gain.connect(created.destination);
        context = created; master = gain; musicBus = bus; effectsBus = effects;
      }
      reconcile();
      return context;
    } catch { return null; }
  }

  function paper(at, { duration = .09, volume = .22, pitch = 900, rate = 1, body = 0 } = {}) {
    if (!paperBuffer) {
      paperBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * .18), context.sampleRate);
      const data = paperBuffer.getChannelData(0);
      // Smoothed noise gives a soft paper texture without a sharp digital click.
      let previous = 0;
      for (let i = 0; i < data.length; i++) {
        previous = previous * .72 + (Math.random() * 2 - 1) * .28;
        data[i] = previous;
      }
    }
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = paperBuffer;
    source.playbackRate.value = rate;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(pitch, at);
    filter.frequency.exponentialRampToValueAtTime(pitch * .65, at + duration);
    filter.Q.value = .55;
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume, at + .009);
    if (body) envelope.gain.linearRampToValueAtTime(volume * .7, at + .009 + body);
    envelope.gain.exponentialRampToValueAtTime(.0001, at + duration - .008);
    envelope.gain.linearRampToValueAtTime(0, at + duration);
    source.connect(filter); filter.connect(envelope); envelope.connect(effectsBus);
    track([source], [filter, envelope], effectVoices);
    source.start(at); source.stop(at + duration + .005);
  }

  function placeCard(at) {
    paper(at, { duration: .12, volume: .24, pitch: 1200, body: .018 });
    // Give the contact a short body and audible mids for small phone speakers.
    paper(at + .027, { duration: .085, volume: .28, pitch: 760, rate: .92, body: .012 });
  }

  function play(kind = 'move') {
    if (!enabled || paused || !startFromGesture()) return;
    try {
      const at = context.currentTime + .008;
      if (!Object.prototype.hasOwnProperty.call(EFFECT_INTERVAL, kind)) kind = 'move';
      if (at - (lastEffectAt.get(kind) ?? -Infinity) < EFFECT_INTERVAL[kind]) return;
      lastEffectAt.set(kind, at);
      if (kind === 'deal') {
        // Ten overlapping swishes follow the deal animation at a lower level.
        for (let i = 0; i < 10; i++) paper(at + i * .022, {
          duration: .075, volume: .13, pitch: 880 + i % 3 * 60, rate: .94 + i % 4 * .035,
        });
        return;
      }
      if (kind === 'move') { placeCard(at); return; }
      if (kind === 'tap') {
        paper(at, { duration: .055, volume: .17, pitch: 760 });
        return;
      }
      if (kind === 'undo') {
        paper(at, { duration: .1, volume: .2, pitch: 1050, rate: .9 });
        paper(at + .065, { duration: .075, volume: .17, pitch: 670 });
        return;
      }
      // Small, rounded chimes are reserved for guidance and a completed run.
      const complete = kind === 'complete';
      if (complete) paper(at, { duration: .12, volume: .2, pitch: 680 });
      (complete ? [72, 76, 79, 84] : [72, 76]).forEach((note, i) => {
        tone(note, at + i * (complete ? .11 : .14), complete ? .72 : .42,
          complete ? .035 - i * .003 : .022, { music: false });
      });
    } catch { /* Audio failure must not interrupt play. */ }
  }

  return {
    play,
    startFromGesture,
    setEnabled(value) { enabled = Boolean(value); reconcile(); },
    setMusicEnabled(value) {
      musicEnabled = Boolean(value);
      if (!musicEnabled) stopMusic();
      else if (context) reconcile();
    },
    pause() { paused = true; reconcile(); },
    resume() { paused = false; reconcile(); },
  };
}
