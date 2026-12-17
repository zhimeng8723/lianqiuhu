// 跑跑卡丁车 WebAudio 程序化音效（引擎声、漂移胎噪、氮气推进、道具、倒计时与冲线），接入 PlayloopAudio。

// 自由驾驶复用园区音效总线，静音和上下文生命周期由宿主管理。
export function createKartAudio(sound, signal, output) {
  const volume = output ? .48 : .28; // 园区自由驾驶时还会同时播放背景音乐。
  let ctx = null;
  let master = null;
  let engineOsc = null;
  let engineGain = null;
  let engineFilter = null;
  let windGain = null;
  let windFilter = null;
  let driftFilter = null;
  let gear = 0;
  let driftNode = null;
  let driftGain = null;
  let activeVehicle = 'shuttle';

  function enabled() {
    return sound ? Boolean(sound.getEnabled()) : true;
  }

  function ensureContext() {
    if (signal?.aborted) return null;
    if (!ctx) {
      try {
        ctx = output?.context ?? new (window.AudioContext || window.webkitAudioContext)();
        master = ctx.createGain();
        master.gain.value = enabled() ? volume : 0;
        master.connect(output ?? ctx.destination);

        // 持续引擎声轨
        engineOsc = ctx.createOscillator();
        engineFilter = ctx.createBiquadFilter();
        engineFilter.type = 'lowpass';
        engineFilter.frequency.value = 320;
        engineGain = ctx.createGain();
        engineGain.gain.value = 0;
        engineOsc.type = 'sawtooth';
        engineOsc.frequency.value = 72;
        engineOsc.connect(engineFilter);
        engineFilter.connect(engineGain);
        engineGain.connect(master);
        engineOsc.start();

        // 漂移轮胎白噪轨
        const sampleRate = ctx.sampleRate;
        const buf = ctx.createBuffer(1, sampleRate, sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        driftNode = ctx.createBufferSource();
        driftNode.buffer = buf;
        driftNode.loop = true;
        driftFilter = ctx.createBiquadFilter();
        driftFilter.type = 'bandpass';
        driftFilter.frequency.value = 1450;
        driftFilter.Q.value = 3.2;
        driftGain = ctx.createGain();
        driftGain.gain.value = 0;
        driftNode.connect(driftFilter);
        driftFilter.connect(driftGain);
        driftGain.connect(master);
        windFilter = ctx.createBiquadFilter();
        windFilter.type = 'bandpass';
        windFilter.Q.value = .65;
        windGain = ctx.createGain();
        windGain.gain.value = 0;
        driftNode.connect(windFilter).connect(windGain).connect(master);
        driftNode.start();
      } catch {
        dispose();
      }
    }
    if (!output && ctx?.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function syncMute() {
    if (!master || !ctx) return;
    master.gain.setTargetAtTime(enabled() ? volume : 0, ctx.currentTime, 0.04);
  }

  if (!output) window.addEventListener('park-sound-change', syncMute, { signal });

  function tone(freq, endFreq, durationSec, type = 'triangle', volume = 0.22, delaySec = 0) {
    if (!enabled()) return;
    const c = ensureContext();
    if (!c || c.state !== 'running') return;
    const t = c.currentTime + delaySec;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + durationSec);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + durationSec);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + durationSec + 0.02);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  }

  function updateEngine({ speedMs = 0, throttle = 0, currentGear = 1, rev = 0, wet = false, drafting = false, drifting = false, boosting = false, airborne = false, vehicle = 'shuttle', active = false }) {
    if (!ctx || !engineOsc || !engineGain || !driftGain) return;
    const now = ctx.currentTime;
    if (!active || !enabled()) {
      engineGain.gain.setTargetAtTime(0, now, 0.08);
      driftGain.gain.setTargetAtTime(0, now, 0.06);
      windGain.gain.setTargetAtTime(0, now, 0.09);
      gear = 0;
      return;
    }
    if (vehicle !== activeVehicle) {
      activeVehicle = vehicle;
      engineOsc.type = vehicle === 'scooter' ? 'sine' : vehicle === 'maybach' ? 'triangle' : 'sawtooth';
    }
    const baseHz = vehicle === 'scooter' ? 115 : vehicle === 'maybach' ? 58 : 68;
    const spanHz = vehicle === 'scooter' ? 240 : vehicle === 'maybach' ? 110 : 125;
    const ratio = Math.min(1.4, Math.abs(speedMs) / 26);
    if (vehicle === 'astra' && gear && currentGear > gear) tone(126, 57, .085, 'triangle', .14);
    gear = currentGear;
    const revs = vehicle === 'astra' ? rev * 1.38 : rev;
    const load = throttle > 0 || boosting;
    const freq = baseHz + Math.max(0, revs) * spanHz + (boosting ? 26 : 0) + (airborne ? 28 : 0);
    engineOsc.frequency.setTargetAtTime(freq, now, 0.045);
    engineFilter.frequency.setTargetAtTime(load ? 410 + ratio*430 : 240, now, .06);
    engineGain.gain.setTargetAtTime(load ? .15 + ratio*.04 : .068, now, .06);
    windFilter.frequency.setTargetAtTime(230 + ratio*620 + (boosting ? 650 : 0), now, .08);
    windGain.gain.setTargetAtTime(ratio*ratio*(drafting ? .07 : .16) + (boosting ? .21 : 0), now, .11);
    driftFilter.frequency.setTargetAtTime((wet ? 1820 : 820) + ratio*790, now, .055);
    driftGain.gain.setTargetAtTime(!airborne && drifting ? .21 : !airborne && throttle < 0 && speedMs > 12 ? .09 : wet && !airborne ? .063*ratio : 0, now, .04);
  }

  function dispose() {
    const end = output && ctx ? ctx.currentTime + .06 : 0;
    if (end) master?.gain.setTargetAtTime(0, ctx.currentTime, .01);
    try { engineOsc?.stop(end); } catch {}
    try { driftNode?.stop(end); } catch {}
    if (!output) {
      try { ctx?.close().catch(() => {}); } catch {}
    }
    ctx = master = engineOsc = engineGain = driftNode = driftGain = null;
    engineFilter = windFilter = windGain = driftFilter = null;
  }

  signal?.addEventListener('abort', dispose, { once: true });

  return {
    unlock() {
      ensureContext();
      syncMute();
    },
    updateEngine,
    playCountdown(go = false) {
      tone(go ? 880 : 440, go ? 1174 : 440, go ? 0.34 : 0.16, 'triangle', go ? 0.3 : 0.22);
    },
    playBoost(strong = true) {
      tone(strong ? 260 : 320, strong ? 780 : 620, strong ? 0.36 : 0.22, 'sawtooth', strong ? 0.24 : 0.18);
    },
    playHop() {
      tone(190, 380, 0.11, 'triangle', 0.18);
    },
    playCharge(tier) {
      const note = tier === 3 ? 1318 : tier === 2 ? 988 : 659;
      tone(note, note, .12, 'sine', .19);
      tone(note*1.5, note*1.5, .17, 'sine', .11, .042);
    },
    playTakeoff() {
      tone(220, 680, 0.28, 'triangle', 0.24, 0);
      tone(330, 960, 0.32, 'sine', 0.18, 0.05);
    },
    playLand(airTime = 0.4) {
      const vol = Math.min(0.28, 0.14 + airTime * 0.16);
      tone(135, 52, 0.14, 'triangle', vol, 0);
    },
    playImpact(strength) {
      tone(155, 43, .13, 'triangle', .13 + strength*.22);
      tone(720, 165, .065, 'square', .025 + strength*.065);
    },
    playItemPickup() {
      tone(587, 880, 0.11, 'sine', 0.22, 0);
      tone(880, 1175, 0.14, 'sine', 0.22, 0.08);
    },
    playItem(type) {
      if (type === 'nitro') return this.playBoost();
      if (type === 'shield') return this.playShield();
      if (type === 'ice') {
        tone(1046, 1568, .22, 'sine', .18);
        tone(1568, 2093, .26, 'sine', .12, .09);
      } else if (type === 'emp') {
        tone(160, 1120, .27, 'triangle', .24);
        tone(900, 190, .32, 'sawtooth', .11, .08);
      } else if (type === 'thunder') {
        tone(480, 65, .18, 'sawtooth', .17);
        tone(134, 38, .43, 'triangle', .32, .07);
      } else if (type === 'gust') {
        tone(175, 880, .32, 'sine', .25);
        tone(670, 240, .28, 'triangle', .16, .13);
      } else {
        tone(460, 180, .14, 'triangle', .24);
        tone(200, 94, .12, 'triangle', .22, .11);
      }
    },
    playHit(self) {
      if (self) {
        tone(220, 72, .24, 'sawtooth', .24);
        tone(122, 38, .36, 'triangle', .32);
      } else {
        tone(785, 785, .09, 'triangle', .2);
        tone(1175, 1175, .15, 'triangle', .17, .055);
      }
    },
    playShield() {
      tone(440, 880, 0.22, 'sine', 0.2);
      tone(660, 1320, .28, 'sine', .15, .07);
    },
    playLap() {
      tone(659, 659, 0.11, 'triangle', 0.22, 0);
      tone(880, 1046, 0.22, 'triangle', 0.24, 0.1);
    },
    playFinish() {
      tone(523, 523, 0.12, 'triangle', 0.24, 0);
      tone(659, 659, 0.12, 'triangle', 0.24, 0.12);
      tone(784, 784, 0.12, 'triangle', 0.24, 0.24);
      tone(1046, 1046, 0.38, 'triangle', 0.28, 0.36);
    },
    dispose,
  };
}
