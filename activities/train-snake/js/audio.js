/* Tiny Web Audio sound effects + a generated background loop, no assets needed. */
(function () {
  'use strict';
  let ctx = null;
  let master = null;
  let muted = new URLSearchParams(location.search).get('playloopSound') === '0';

  function ensure() {
    if (muted) return false;
    try {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.45;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    } catch (e) {
      return false;
    }
  }

  function env(g, start, dur, vol, attack) {
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + (attack || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  }

  function note(freq, start, dur, type, vol, slide, dest) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, start);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, start + dur);
    env(g, start, dur, vol);
    o.connect(g);
    g.connect(dest || master);
    o.start(start);
    o.stop(start + dur + 0.03);
  }

  const sfx = {
    eat: function (t) {
      note(620, t, 0.09, 'triangle', 0.5);
      note(930, t + 0.07, 0.13, 'triangle', 0.45);
    },
    star: function (t) {
      [660, 830, 990, 1320].forEach(function (f, i) { note(f, t + i * 0.07, 0.16, 'square', 0.16); });
    },
    over: function (t) {
      note(420, t, 0.18, 'sawtooth', 0.2, 300);
      note(320, t + 0.16, 0.2, 'sawtooth', 0.18, 230);
      note(230, t + 0.34, 0.45, 'triangle', 0.3, 110);
    },
    start: function (t) {
      [520, 660, 780].forEach(function (f, i) { note(f, t + i * 0.08, 0.16, 'triangle', 0.35); });
    },
    turn: function (t) { note(380, t, 0.035, 'sine', 0.1); },
    pause: function (t) { note(500, t, 0.09, 'sine', 0.2); }
  };

  function play(name) {
    if (!ensure()) return;
    try { sfx[name](ctx.currentTime); } catch (e) { /* ignore */ }
  }

  // ---------- background music ----------
  // A cheerful 8-bar loop in C major, built from oscillators: music-box lead,
  // soft arpeggios, a round bass and a light tick. One step = one eighth note.
  const BPM = 120;
  const STEP = 60 / BPM / 2;
  const STEPS = 64;
  const freq = function (midi) { return 440 * Math.pow(2, (midi - 69) / 12); };
  // 0 = rest
  const LEAD = [
    76, 79, 0, 72, 0, 76, 0, 79,   // C
    81, 0, 79, 76, 0, 72, 0, 69,   // Am
    69, 72, 77, 0, 76, 0, 72, 0,   // F
    74, 0, 71, 0, 67, 0, 0, 0,     // G
    76, 79, 0, 72, 0, 76, 0, 79,   // C
    79, 0, 83, 0, 76, 0, 79, 0,    // Em
    81, 0, 77, 0, 72, 0, 69, 0,    // F
    74, 76, 74, 0, 71, 0, 67, 0    // G
  ];
  // per bar: [bass midi, arpeggio midis]
  const BARS = [
    [48, [60, 64, 67, 64]], [45, [57, 60, 64, 60]], [41, [57, 60, 65, 60]], [43, [55, 59, 62, 59]],
    [48, [60, 64, 67, 64]], [52, [55, 59, 64, 59]], [41, [57, 60, 65, 60]], [43, [55, 59, 62, 59]]
  ];

  let musicGain = null;
  let musicOn = false;
  let musicLevel = 1;      // 1 = normal, lower while paused / on the result card
  let timer = null;
  let nextTime = 0;
  let step = 0;
  let noiseBuf = null;

  function tick(t, vol) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    const f = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.buffer = noiseBuf;
    f.type = 'highpass';
    f.frequency.value = 7000;
    env(g, t, 0.05, vol, 0.002);
    src.connect(f);
    f.connect(g);
    g.connect(musicGain);
    src.start(t);
    src.stop(t + 0.08);
  }

  function scheduleStep(s, t) {
    const bar = (s >> 3) % 8;
    const beat = s & 7;
    const root = BARS[bar][0];
    const arp = BARS[bar][1];
    if (beat === 0 || beat === 4) note(freq(root), t, 0.42, 'sine', 0.34, 0, musicGain);
    if (beat === 0 || beat === 4) note(150, t, 0.11, 'sine', 0.2, 55, musicGain);
    if (beat % 2 === 1) tick(t, 0.035);
    note(freq(arp[beat % 4]), t, 0.2, 'triangle', 0.075, 0, musicGain);
    const m = LEAD[s];
    if (m) {
      note(freq(m), t, 0.34, 'sine', 0.2, 0, musicGain);
      note(freq(m) * 2, t, 0.16, 'sine', 0.05, 0, musicGain);
    }
  }

  function pump() {
    if (!ctx || !musicOn) return;
    // if the tab slept, skip ahead instead of playing a burst of late notes
    if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05;
    while (nextTime < ctx.currentTime + 0.4) {
      try { scheduleStep(step % STEPS, nextTime); } catch (e) { /* ignore */ }
      step++;
      nextTime += STEP;
    }
  }

  function startMusic() {
    if (!ctx || timer) return;
    if (!musicGain) {
      musicGain = ctx.createGain();
      musicGain.gain.value = 0;
      musicGain.connect(master);
    }
    musicGain.gain.setTargetAtTime(musicLevel, ctx.currentTime, 0.4);
    nextTime = ctx.currentTime + 0.08;
    step = 0;
    timer = setInterval(pump, 90);
    pump();
  }

  function stopMusic(fade) {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
    if (musicGain && ctx) musicGain.gain.setTargetAtTime(0, ctx.currentTime, fade || 0.05);
  }

  function music(on) {
    on = !!on;
    if (on === musicOn) return;
    musicOn = on;
    if (!on) { stopMusic(0.15); return; }
    if (ensure()) startMusic();
  }

  function duck(level) {
    musicLevel = level;
    if (musicGain && ctx) musicGain.gain.setTargetAtTime(musicOn ? level : 0, ctx.currentTime, 0.15);
  }

  function setMuted(v) {
    muted = !!v;
    if (master) master.gain.value = muted ? 0 : 0.45;
    if (muted) stopMusic(0.03);
    else if (musicOn && ensure()) startMusic();
  }

  window.GameAudio = {
    unlock: function () { const ok = ensure(); if (ok && musicOn && !timer) startMusic(); return ok; },
    play: play,
    music: music,
    duck: duck,
    get muted() { return muted; },
    setMuted: setMuted,
    close() { music(false); if (ctx) ctx.close().catch(() => {}); },
    debug: function () { return { ctx: ctx ? ctx.state : 'none', on: musicOn, running: !!timer, step: step, level: musicLevel }; }
  };
})();
