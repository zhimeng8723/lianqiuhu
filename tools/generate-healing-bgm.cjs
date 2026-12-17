#!/usr/bin/env node
/**
 * Generates relaxed, leisurely, healing background music tracks for Lianqiu Lake Tour.
 * Keeps WAV masters in artifacts/ and encodes the standard MP3 tracks with FFmpeg.
 *
 * Tracks:
 *   1. assets/autumn-lake-calm.mp3  - 《秋湖微光》 (C major, 78 BPM, 4/4, felt piano + nylon guitar + kalimba + warm pad)
 *   3. assets/willow-rest.mp3       - 《柳荫小憩》 (G major, 74 BPM, 4/4, nylon guitar + warm Rhodes + soft pad)
 *
 * Usage: node tools/generate-healing-bgm.cjs
 */

const fs = require("node:fs");
const path = require("node:path");
const { encode, mediaOptions } = require("./static-media.cjs");

const SAMPLE_RATE = 22050;
const ROOT = path.resolve(__dirname, "..");

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Deterministic PRNG (Mulberry32) so generated audio is reproducible
function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class StereoBuffer {
  constructor(durationSec) {
    this.length = Math.ceil(durationSec * SAMPLE_RATE);
    this.left = new Float32Array(this.length);
    this.right = new Float32Array(this.length);
  }

  addSample(index, l, r) {
    if (index >= 0 && index < this.length) {
      this.left[index] += l;
      this.right[index] += r;
    }
  }
}

function panGains(pan) {
  // pan in [-1, 1], equal-power panning
  const angle = (Math.max(-1, Math.min(1, pan)) + 1) * Math.PI * 0.25;
  return [Math.cos(angle), Math.sin(angle)];
}

/**
 * Warm Felt Piano voice: soft hammer attack, warm decaying harmonics, subtle stereo spread.
 */
function renderFeltPiano(buf, startSec, midi, durationSec, velocity, rng) {
  const freq = midiToFreq(midi);
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const tailSec = Math.min(2.6, durationSec + 1.4);
  const totalSamples = Math.floor(tailSec * SAMPLE_RATE);
  const attackSamples = Math.floor(0.014 * SAMPLE_RATE);
  const releaseStart = Math.floor(durationSec * SAMPLE_RATE);
  const pan = Math.max(-0.55, Math.min(0.55, (midi - 64) * 0.022));
  const [gL, gR] = panGains(pan);

  // Harmonic amplitudes and decay rates tuned for mellow felt piano
  const harmonics = [
    { mult: 1.0, amp: 1.0, decay: 1.05 },
    { mult: 2.0, amp: 0.34, decay: 1.85 },
    { mult: 3.0, amp: 0.12, decay: 2.8 },
    { mult: 4.0, amp: 0.045, decay: 4.2 },
    { mult: 5.0, amp: 0.016, decay: 5.8 }
  ];
  const phases = harmonics.map(() => rng() * Math.PI * 2);
  const gain = velocity * 0.22;

  for (let i = 0; i < totalSamples; i++) {
    const idx = startIdx + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / SAMPLE_RATE;

    let env = 1.0;
    if (i < attackSamples) {
      env = Math.sin((i / attackSamples) * Math.PI * 0.5);
    }
    if (i > releaseStart) {
      const rt = (i - releaseStart) / SAMPLE_RATE;
      env *= Math.exp(-rt * 2.4);
    }

    let sample = 0;
    for (let h = 0; h < harmonics.length; h++) {
      const hm = harmonics[h];
      const f = freq * hm.mult;
      if (f > SAMPLE_RATE * 0.44) continue;
      // Subtle detuning warmth on upper partials
      const detune = h === 0 ? 1 : 1 + 0.00022 * h * h;
      const hEnv = Math.exp(-t * hm.decay * (0.85 + freq / 900));
      sample += Math.sin(2 * Math.PI * f * detune * t + phases[h]) * hm.amp * hEnv;
    }

    // Soft felt hammer thump (first 18ms)
    if (t < 0.018) {
      const thump = Math.sin(2 * Math.PI * 160 * t) * Math.exp(-t * 180) * 0.06;
      sample += thump;
    }

    const out = sample * env * gain;
    buf.left[idx] += out * gL;
    buf.right[idx] += out * gR;
  }
}

/**
 * Physical-modeling Karplus-Strong Nylon Guitar / Acoustic Harp pluck.
 */
function renderPluckString(buf, startSec, midi, durationSec, velocity, pan, brightness, rng) {
  const freq = midiToFreq(midi);
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor((durationSec + 0.9) * SAMPLE_RATE);
  const period = SAMPLE_RATE / freq;
  const delayLen = Math.max(2, Math.floor(period));
  const frac = period - delayLen;

  // Initialize delay line with warm low-passed noise burst
  const ring = new Float32Array(delayLen + 2);
  let lp = 0;
  const initCoeff = 0.25 + brightness * 0.35;
  for (let i = 0; i < delayLen; i++) {
    const white = rng() * 2 - 1;
    lp = lp + initCoeff * (white - lp);
    ring[i] = lp;
  }
  // Remove DC offset from initial excitation
  let mean = 0;
  for (let i = 0; i < delayLen; i++) mean += ring[i];
  mean /= delayLen;
  for (let i = 0; i < delayLen; i++) ring[i] -= mean;

  const [gL, gR] = panGains(pan);
  const gain = velocity * 0.26;
  const damp = 0.9945 - (1 - brightness) * 0.0025;
  const smooth = 0.42 + (1 - brightness) * 0.14;
  const attackSamples = Math.floor(0.004 * SAMPLE_RATE);
  const releaseStart = Math.floor(durationSec * SAMPLE_RATE);

  let readPos = 0;
  let prevOut = 0;

  for (let i = 0; i < totalSamples; i++) {
    const nextPos = (readPos + 1) % delayLen;
    // Linear fractional-delay interpolation for accurate pitch
    const raw = ring[readPos] * (1 - frac) + ring[nextPos] * frac;
    const filtered = (raw * (1 - smooth) + prevOut * smooth) * damp;
    prevOut = filtered;
    ring[readPos] = filtered;
    readPos = nextPos;

    let env = 1.0;
    if (i < attackSamples) env = i / attackSamples;
    if (i > releaseStart) {
      env *= Math.exp(-((i - releaseStart) / SAMPLE_RATE) * 3.8);
    }

    const idx = startIdx + i;
    if (idx >= 0 && idx < buf.length) {
      const out = raw * env * gain;
      buf.left[idx] += out * gL;
      buf.right[idx] += out * gR;
    }
  }
}

/**
 * Gentle Kalimba / Celesta sparkle voice (warm bell-like FM with soft attack).
 */
function renderBellVoice(buf, startSec, midi, durationSec, velocity, pan, style) {
  const freq = midiToFreq(midi);
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor((durationSec + 1.1) * SAMPLE_RATE);
  const attackSamples = Math.floor(0.008 * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);
  const gain = velocity * (style === "celesta" ? 0.16 : 0.14);
  const modRatio = style === "celesta" ? 2.0 : 3.0;
  const modDepth = style === "celesta" ? 0.65 : 0.45;
  const decayRate = style === "celesta" ? 2.1 : 3.2;

  for (let i = 0; i < totalSamples; i++) {
    const idx = startIdx + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / SAMPLE_RATE;
    let env = Math.exp(-t * decayRate);
    if (i < attackSamples) env *= i / attackSamples;

    const modEnv = Math.exp(-t * 14.0);
    const mod = Math.sin(2 * Math.PI * freq * modRatio * t) * modDepth * modEnv;
    const body = Math.sin(2 * Math.PI * freq * t + mod);
    const overtone = Math.sin(2 * Math.PI * freq * 2.0 * t) * 0.12 * Math.exp(-t * 6.5);
    const out = (body + overtone) * env * gain;
    buf.left[idx] += out * gL;
    buf.right[idx] += out * gR;
  }
}

/**
 * Warm Rhodes Electric Piano chord voice with gentle stereo tremolo.
 */
function renderRhodesNote(buf, startSec, midi, durationSec, velocity, pan) {
  const freq = midiToFreq(midi);
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor((durationSec + 0.9) * SAMPLE_RATE);
  const attackSamples = Math.floor(0.012 * SAMPLE_RATE);
  const releaseStart = Math.floor(durationSec * SAMPLE_RATE);
  const [gL, gR] = panGains(pan);
  const gain = velocity * 0.15;

  for (let i = 0; i < totalSamples; i++) {
    const idx = startIdx + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / SAMPLE_RATE;

    let env = Math.exp(-t * 0.9);
    if (i < attackSamples) env *= Math.sin((i / attackSamples) * Math.PI * 0.5);
    if (i > releaseStart) {
      env *= Math.exp(-((i - releaseStart) / SAMPLE_RATE) * 3.2);
    }

    const tine = Math.sin(2 * Math.PI * freq * 3.0 * t) * 0.18 * Math.exp(-t * 11.0);
    const body = Math.sin(2 * Math.PI * freq * t + tine)
      + 0.16 * Math.sin(2 * Math.PI * freq * 2.0 * t) * Math.exp(-t * 2.5);
    const trem = 0.92 + 0.08 * Math.sin(2 * Math.PI * 3.2 * t);
    const out = body * env * trem * gain;
    buf.left[idx] += out * gL;
    buf.right[idx] += out * gR;
  }
}

/**
 * Lush Warm Stereo Pad: gently detuned warm harmonics with slow breathing swell.
 */
function renderWarmPad(buf, startSec, midiNotes, durationSec, velocity) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const attackSec = 0.85;
  const releaseSec = 1.35;
  const totalSamples = Math.floor((durationSec + releaseSec) * SAMPLE_RATE);
  const gain = (velocity * 0.072) / Math.sqrt(midiNotes.length);

  for (let n = 0; n < midiNotes.length; n++) {
    const freq = midiToFreq(midiNotes[n]);
    const basePan = midiNotes.length > 1 ? ((n / (midiNotes.length - 1)) * 1.1 - 0.55) : 0;
    const [gL, gR] = panGains(basePan);

    for (let i = 0; i < totalSamples; i++) {
      const idx = startIdx + i;
      if (idx < 0 || idx >= buf.length) continue;
      const t = i / SAMPLE_RATE;

      let env = 1.0;
      if (t < attackSec) {
        env = 0.5 - 0.5 * Math.cos((t / attackSec) * Math.PI);
      } else if (t > durationSec) {
        const rt = (t - durationSec) / releaseSec;
        env = Math.max(0, 0.5 + 0.5 * Math.cos(rt * Math.PI));
      }

      const lfo = 0.9 + 0.1 * Math.sin(2 * Math.PI * 0.22 * t + n * 1.3);
      const s1 = Math.sin(2 * Math.PI * freq * 0.9985 * t);
      const s2 = Math.sin(2 * Math.PI * freq * 1.0015 * t + 0.7);
      const s3 = Math.sin(2 * Math.PI * freq * 2.0 * t) * 0.16;
      const out = (s1 + s2 + s3) * 0.5 * env * lfo * gain;
      buf.left[idx] += out * gL;
      buf.right[idx] += out * gR;
    }
  }
}

/**
 * Soft Warm Bass: centered fundamental + subtle warmth harmonic.
 */
function renderWarmBass(buf, startSec, midi, durationSec, velocity) {
  const freq = midiToFreq(midi);
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const releaseSec = 0.45;
  const totalSamples = Math.floor((durationSec + releaseSec) * SAMPLE_RATE);
  const attackSamples = Math.floor(0.03 * SAMPLE_RATE);
  const releaseStart = Math.floor(durationSec * SAMPLE_RATE);
  const gain = velocity * 0.22;

  for (let i = 0; i < totalSamples; i++) {
    const idx = startIdx + i;
    if (idx < 0 || idx >= buf.length) continue;
    const t = i / SAMPLE_RATE;

    let env = Math.exp(-t * 0.55);
    if (i < attackSamples) env *= i / attackSamples;
    if (i > releaseStart) {
      env *= Math.exp(-((i - releaseStart) / SAMPLE_RATE) * 5.0);
    }

    const out = (Math.sin(2 * Math.PI * freq * t) + 0.22 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t * 1.5)) * env * gain;
    buf.left[idx] += out * 0.707;
    buf.right[idx] += out * 0.707;
  }
}

/**
 * Subtle lakeside breeze ambience (very gentle band-passed pink-ish noise swell).
 */
function renderLakesideBreeze(buf, intensity, rng) {
  let b0 = 0, b1 = 0, b2 = 0, lpL = 0, lpR = 0, hpL = 0, hpR = 0;
  for (let i = 0; i < buf.length; i++) {
    const t = i / SAMPLE_RATE;
    const whiteL = rng() * 2 - 1;
    const whiteR = rng() * 2 - 1;
    b0 = 0.997 * b0 + whiteL * 0.029;
    b1 = 0.985 * b1 + whiteR * 0.032;
    b2 = 0.950 * b2 + (whiteL + whiteR) * 0.02;

    const swellL = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.085 * t + 0.3);
    const swellR = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.072 * t + 2.1);

    // Gentle band-pass around 350-1200 Hz
    const rawL = (b0 + b2 * 0.5) * swellL;
    const rawR = (b1 + b2 * 0.5) * swellR;
    lpL += 0.14 * (rawL - lpL);
    lpR += 0.14 * (rawR - lpR);
    hpL += 0.02 * (lpL - hpL);
    hpR += 0.02 * (lpR - hpR);

    buf.left[i] += (lpL - hpL) * intensity;
    buf.right[i] += (lpR - hpR) * intensity;
  }
}

/**
 * Stereo Schroeder/Freeverb-style algorithmic reverb for warm, lush healing space.
 */
function applyStereoReverb(buf, wetMix, decay) {
  const scale = SAMPLE_RATE / 44100;
  const combDelaysL = [1557, 1617, 1491, 1422].map(d => Math.floor(d * scale));
  const combDelaysR = [1580, 1640, 1514, 1445].map(d => Math.floor(d * scale));
  const allpassDelays = [225, 556].map(d => Math.floor(d * scale));

  function processChannel(input, combDelays) {
    const len = input.length;
    const wet = new Float32Array(len);

    for (const d of combDelays) {
      const line = new Float32Array(d);
      let idx = 0;
      let filterStore = 0;
      const damp1 = 0.34;
      const damp2 = 1 - damp1;
      for (let i = 0; i < len; i++) {
        const out = line[idx];
        filterStore = out * damp2 + filterStore * damp1;
        line[idx] = input[i] + filterStore * decay;
        wet[i] += out * 0.25;
        idx = (idx + 1) % d;
      }
    }

    let current = wet;
    for (const d of allpassDelays) {
      const next = new Float32Array(len);
      const line = new Float32Array(d);
      let idx = 0;
      for (let i = 0; i < len; i++) {
        const bufOut = line[idx];
        const inp = current[i];
        next[i] = -inp * 0.5 + bufOut;
        line[idx] = inp + bufOut * 0.5;
        idx = (idx + 1) % d;
      }
      current = next;
    }
    return current;
  }

  const wetL = processChannel(buf.left, combDelaysL);
  const wetR = processChannel(buf.right, combDelaysR);
  const dry = 1 - wetMix * 0.35;

  for (let i = 0; i < buf.length; i++) {
    // Cross-feed slightly for natural stereo cohesion
    buf.left[i] = buf.left[i] * dry + (wetL[i] * 0.8 + wetR[i] * 0.2) * wetMix;
    buf.right[i] = buf.right[i] * dry + (wetR[i] * 0.8 + wetL[i] * 0.2) * wetMix;
  }
}

/**
 * Warm mastering: gentle high-frequency rolloff, fade in/out, soft saturation, peak normalization.
 */
function masterBuffer(buf, fadeInSec, fadeOutSec, targetPeak = 0.82) {
  // 1-pole gentle warm lowpass (~6.8 kHz at 22050 Hz)
  const alpha = 0.72;
  let prevL = 0, prevR = 0;
  const fadeInSamples = Math.floor(fadeInSec * SAMPLE_RATE);
  const fadeOutSamples = Math.floor(fadeOutSec * SAMPLE_RATE);

  let peak = 0;
  for (let i = 0; i < buf.length; i++) {
    prevL += alpha * (buf.left[i] - prevL);
    prevR += alpha * (buf.right[i] - prevR);
    let l = prevL;
    let r = prevR;

    if (i < fadeInSamples) {
      const f = 0.5 - 0.5 * Math.cos((i / fadeInSamples) * Math.PI);
      l *= f;
      r *= f;
    }
    const rem = buf.length - 1 - i;
    if (rem < fadeOutSamples) {
      const f = 0.5 - 0.5 * Math.cos((rem / fadeOutSamples) * Math.PI);
      l *= f;
      r *= f;
    }

    // Gentle analog warmth soft-clip
    l = Math.tanh(l * 1.05);
    r = Math.tanh(r * 1.05);
    buf.left[i] = l;
    buf.right[i] = r;

    const p = Math.max(Math.abs(l), Math.abs(r));
    if (p > peak) peak = p;
  }

  if (peak > 0.0001) {
    const scale = targetPeak / peak;
    for (let i = 0; i < buf.length; i++) {
      buf.left[i] *= scale;
      buf.right[i] *= scale;
    }
  }
}

function writeStereoWav(filePath, buf) {
  const numChannels = 2;
  const bitsPerSample = 16;
  const byteRate = SAMPLE_RATE * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = buf.length * blockAlign;
  const wav = Buffer.alloc(44 + dataSize);

  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(numChannels, 22);
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(byteRate, 28);
  wav.writeUInt16LE(blockAlign, 32);
  wav.writeUInt16LE(bitsPerSample, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < buf.length; i++) {
    const sL = Math.max(-1, Math.min(1, buf.left[i]));
    const sR = Math.max(-1, Math.min(1, buf.right[i]));
    wav.writeInt16LE(Math.round(sL * 32767), offset);
    wav.writeInt16LE(Math.round(sR * 32767), offset + 2);
    offset += 4;
  }

  fs.writeFileSync(filePath, wav);
  return wav.length;
}

/**
 * Track 1: 《秋湖微光》 (Autumn Lake Calm)
 * Key: C major | Tempo: 78 BPM | 4/4 | 16 bars + gentle ending chord (~52.5s)
 * Mood: Peaceful lakeside morning, warm sunlight on water, Studio Ghibli / Animal Crossing acoustic feel.
 */
function composeAutumnLakeCalm() {
  const rng = createRng(20260401);
  const bpm = 78;
  const beat = 60 / bpm;
  const bar = beat * 4;
  const totalSec = 16 * bar + 3.2;
  const buf = new StereoBuffer(totalSec);

  // 16-bar lyrical healing progression (Section A: bars 0-7, Section B: bars 8-15)
  const chords = [
    // Section A: Gentle awakening
    { bass: 48, pad: [60, 64, 67, 71], guitar: [48, 55, 60, 64, 67, 71] }, // Cmaj7
    { bass: 45, pad: [57, 60, 64, 67], guitar: [45, 52, 57, 60, 64, 67] }, // Am7
    { bass: 41, pad: [53, 57, 60, 64], guitar: [41, 48, 53, 57, 60, 64] }, // Fmaj7
    { bass: 43, pad: [55, 59, 62, 64], guitar: [43, 50, 55, 59, 62, 67] }, // G6
    { bass: 48, pad: [60, 64, 67, 74], guitar: [48, 55, 60, 64, 67, 74] }, // Cadd9
    { bass: 40, pad: [55, 59, 62, 67], guitar: [40, 47, 52, 55, 59, 64] }, // Em7
    { bass: 41, pad: [53, 57, 60, 67], guitar: [41, 48, 53, 57, 60, 67] }, // Fadd9
    { bass: 43, pad: [55, 60, 62, 67], guitar: [43, 50, 55, 60, 62, 67] }, // Gsus4 -> G

    // Section B: Warm lakeside breeze & hopeful lift
    { bass: 41, pad: [53, 57, 60, 64], guitar: [41, 48, 53, 57, 60, 64] }, // Fmaj7
    { bass: 43, pad: [55, 59, 62, 69], guitar: [43, 50, 55, 59, 62, 69] }, // G6/9
    { bass: 40, pad: [52, 55, 59, 62], guitar: [40, 47, 52, 55, 59, 62] }, // Em7
    { bass: 45, pad: [57, 60, 64, 71], guitar: [45, 52, 57, 60, 64, 71] }, // Am9
    { bass: 50, pad: [57, 60, 64, 69], guitar: [50, 57, 60, 64, 69, 72] }, // Dm9
    { bass: 43, pad: [55, 59, 62, 67], guitar: [43, 50, 55, 59, 62, 67] }, // G
    { bass: 48, pad: [60, 64, 67, 71], guitar: [48, 55, 60, 64, 67, 71] }, // Cmaj7
    { bass: 48, pad: [60, 64, 67, 74], guitar: [48, 55, 60, 64, 67, 74] }  // Cadd9
  ];

  // Fingerpicking pattern (indices into guitar chord array, 8th notes)
  const pickPattern = [0, 2, 3, 4, 5, 3, 4, 2];

  for (let b = 0; b < chords.length; b++) {
    const c = chords[b];
    const barStart = b * bar;

    // Warm pad swell
    const padVel = b >= 8 && b < 14 ? 0.72 : 0.56;
    renderWarmPad(buf, barStart, c.pad, bar * 0.96, padVel);

    // Gentle bass on beat 1 (and soft pickup on beat 3.5 in section B)
    renderWarmBass(buf, barStart, c.bass, bar * 0.85, 0.68);
    if (b >= 8 && b < 15) {
      renderWarmBass(buf, barStart + beat * 3.0, c.bass + 7, beat * 0.9, 0.36);
    }

    // Acoustic nylon guitar arpeggio
    for (let step = 0; step < 8; step++) {
      if (b === 15 && step > 4) break; // Gentle ritardando/space on last bar
      const jitter = (rng() - 0.5) * 0.014;
      const t = barStart + step * (beat * 0.5) + jitter;
      const midi = c.guitar[pickPattern[step]];
      const accent = step === 0 ? 0.64 : (step === 4 ? 0.55 : 0.44);
      const vel = accent * (0.9 + rng() * 0.16);
      renderPluckString(buf, t, midi, beat * 1.45, vel, -0.34, 0.42, rng);
    }
  }

  // Lyrical felt piano melody: [bar, beatOffset, midi, durationBeats, velocity]
  const melody = [
    // Bar 0-3 (Theme A1 - calm, singing)
    [0, 0.5, 76, 1.5, 0.68], [0, 2.0, 74, 1.0, 0.60], [0, 3.0, 72, 1.5, 0.64],
    [1, 1.0, 72, 1.0, 0.56], [1, 2.0, 71, 1.0, 0.58], [1, 3.0, 67, 1.5, 0.62],
    [2, 0.5, 69, 1.5, 0.66], [2, 2.0, 72, 1.0, 0.64], [2, 3.0, 76, 1.5, 0.70],
    [3, 1.0, 74, 2.5, 0.62],

    // Bar 4-7 (Theme A2 - gentle answer)
    [4, 0.5, 76, 1.0, 0.70], [4, 1.5, 79, 1.5, 0.74], [4, 3.0, 76, 1.2, 0.64],
    [5, 0.5, 74, 1.5, 0.64], [5, 2.0, 71, 2.0, 0.60],
    [6, 0.5, 72, 1.5, 0.66], [6, 2.0, 69, 1.0, 0.58], [6, 3.0, 72, 1.2, 0.62],
    [7, 0.5, 74, 3.0, 0.64],

    // Bar 8-11 (Theme B - sunlit lift)
    [8, 0.0, 79, 1.5, 0.74], [8, 1.5, 81, 1.0, 0.72], [8, 2.5, 79, 1.5, 0.68],
    [9, 0.5, 76, 1.5, 0.68], [9, 2.0, 74, 1.0, 0.62], [9, 3.0, 79, 1.2, 0.70],
    [10, 0.5, 76, 1.5, 0.68], [10, 2.0, 74, 1.0, 0.62], [10, 3.0, 71, 1.2, 0.60],
    [11, 0.5, 72, 2.5, 0.66], [11, 3.0, 74, 1.0, 0.60],

    // Bar 12-15 (Resolution - peaceful settling)
    [12, 0.0, 76, 1.5, 0.72], [12, 1.5, 72, 1.0, 0.64], [12, 2.5, 69, 1.5, 0.60],
    [13, 0.5, 71, 1.5, 0.64], [13, 2.0, 74, 1.0, 0.62], [13, 3.0, 71, 1.2, 0.58],
    [14, 0.0, 72, 2.5, 0.70], [14, 2.5, 76, 1.5, 0.62],
    [15, 0.0, 72, 3.8, 0.64]
  ];

  for (const [b, beatOff, midi, durBeats, vel] of melody) {
    const jitter = (rng() - 0.5) * 0.018;
    const t = b * bar + beatOff * beat + jitter;
    renderFeltPiano(buf, t, midi, durBeats * beat, vel, rng);
    // Soft harmonic support on selected downbeats
    if (beatOff <= 0.5 && b % 2 === 0) {
      renderFeltPiano(buf, t + 0.012, midi - 12, durBeats * beat * 1.1, vel * 0.36, rng);
    }
  }

  // Delicate kalimba sparkles on quiet spaces
  const sparkles = [
    [1, 3.5, 84], [3, 2.5, 83], [3, 3.25, 79],
    [5, 3.0, 83], [7, 2.5, 79], [7, 3.25, 84],
    [9, 3.5, 86], [11, 2.5, 84], [11, 3.25, 83],
    [13, 3.5, 83], [14, 3.0, 84], [15, 1.5, 88], [15, 2.25, 84]
  ];
  for (const [b, beatOff, midi] of sparkles) {
    const t = b * bar + beatOff * beat + (rng() - 0.5) * 0.01;
    renderBellVoice(buf, t, midi, 1.4, 0.45, 0.42, "kalimba");
  }

  // Final gentle Cmaj9 resting chord
  const endT = 16 * bar;
  for (const [i, note] of [60, 64, 67, 71, 74].entries()) {
    renderFeltPiano(buf, endT + i * 0.075, note, 2.2, 0.44, rng);
  }

  renderLakesideBreeze(buf, 0.012, rng);
  applyStereoReverb(buf, 0.36, 0.78);
  masterBuffer(buf, 0.45, 2.6, 0.80);
  return buf;
}

/**
 * Fingerstyle nylon guitar. Pluck position sets the partials of a triangular
 * string displacement. Higher partials fade first as the string settles.
 */
function renderNylonNote(buf, startSec, midi, durationSec, velocity, pan, rng) {
  const freq = midiToFreq(midi);
  const start = Math.floor(startSec * SAMPLE_RATE);
  const length = Math.floor((durationSec + 0.5) * SAMPLE_RATE);
  const [left, right] = panGains(pan);
  const position = 0.19 + rng() * 0.065;
  const angle = Math.PI * position;
  const partials = [];
  for (let n = 1; n <= 12; n++) {
    partials.push({
      amplitude: Math.sin(n * angle) / (n * n * Math.sin(angle)),
      omega: 2 * Math.PI * freq * n * Math.sqrt(1 + 0.000035 * n * n),
      decay: 0.65 + freq / 900 + 0.17 * n * n
    });
  }

  let finger = 0;
  for (let i = 0; i < length; i++) {
    const t = i / SAMPLE_RATE;
    // Small pitch relaxation after the pluck and a little vibrato on held notes.
    const stringTime = t + 0.00021 * (1 - Math.exp(-14 * t))
      + 0.000065 * Math.sin(2 * Math.PI * 4.6 * t) * Math.min(1, t * t * 2);
    let sample = 0;
    for (const p of partials) {
      sample += p.amplitude * Math.cos(p.omega * stringTime) * Math.exp(-p.decay * t);
    }
    if (t < 0.065) {
      finger += 0.32 * (rng() * 2 - 1 - finger);
      sample += 0.32 * finger * Math.exp(-105 * t);
    }
    const attack = 1 - Math.exp(-280 * t);
    const release = Math.exp(-15 * Math.max(0, t - durationSec));
    const out = sample * velocity * 0.22 * attack * release;
    buf.addSample(start + i, out * left, out * right);
  }
}

/**
 * Track 3: 《柳荫小憩》 (Willow Rest) — G major, 74 BPM, 4/4.
 * Eight-bar theme, a higher answering phrase, then a quieter reprise.
 */
function composeWillowRest() {
  const rng = createRng(20261214);
  const beat = 60 / 74;
  // Each bar has a bass note, a three-note Rhodes voicing and the guitar line.
  // Guitar notes are [beat offset, MIDI pitch, length in beats, velocity].
  const bars = [
    [43, [55, 59, 64], [[0.5, 67, 0.5, .46], [1, 71, 1.4, .66], [2.5, 69, 0.5, .44], [3, 67, 1, .54]]],
    [42, [57, 62, 64], [[0, 66, 1, .56], [1, 64, 0.5, .43], [1.5, 62, 1.8, .52]]],
    [40, [55, 59, 62], [[0.5, 64, 0.5, .48], [1, 67, 1.4, .60], [2.5, 69, 0.5, .45], [3, 71, 1.6, .59]]],
    [47, [54, 57, 62], [[1, 69, 0.5, .48], [1.5, 66, 1.6, .55]]],
    [48, [55, 59, 64], [[0, 67, 1.4, .62], [1.5, 64, 1, .51], [2.5, 67, 0.5, .44], [3, 71, 1, .56]]],
    [47, [55, 59, 62], [[0, 74, 1.9, .60], [2, 71, 0.5, .48], [2.5, 67, 1.2, .52]]],
    [45, [55, 60, 64], [[0.5, 69, 1.4, .60], [2, 67, 1, .50], [3, 64, 0.8, .48]]],
    [38, [54, 57, 60], [[0, 62, 2.3, .54], [3, 64, 0.5, .40], [3.5, 66, 0.5, .44]]],

    [48, [55, 59, 64], [[0, 67, 1, .56], [1, 71, 0.5, .52], [1.5, 74, 1.4, .62], [3, 76, 1, .55]]],
    [50, [57, 59, 66], [[0, 74, 1.5, .63], [1.5, 69, 1.6, .51]]],
    [47, [54, 57, 62], [[0.5, 66, 0.5, .48], [1, 69, 1, .54], [2, 71, 0.5, .48], [2.5, 74, 1.4, .61]]],
    [40, [55, 59, 62], [[0, 71, 2, .61], [2.5, 67, 0.5, .42], [3, 64, 1, .50]]],
    [45, [55, 60, 64], [[0, 69, 1.5, .58], [1.5, 72, 1, .57], [2.5, 71, 0.5, .45], [3, 69, 1, .50]]],
    [38, [54, 60, 64], [[0, 66, 1, .55], [1, 64, 0.5, .44], [1.5, 62, 1, .52], [3, 69, 0.9, .47]]],
    [43, [55, 59, 62], [[0, 71, 1.5, .59], [1.5, 69, 0.5, .47], [2, 67, 2, .55]]],
    [43, [55, 59, 64], [[1, 62, 1, .43], [2, 64, 1.6, .49]]],

    [43, [55, 59, 64], [[0.5, 67, 0.5, .45], [1, 71, 1.4, .61], [2.5, 69, 0.5, .44], [3, 67, 1, .54]]],
    [42, [57, 62, 64], [[0, 66, 1, .55], [1, 64, 0.5, .44], [1.5, 62, 1.8, .50]]],
    [40, [55, 59, 62], [[0.5, 64, 0.5, .48], [1, 67, 1.4, .58], [2.5, 71, 0.5, .46], [3, 74, 1, .55]]],
    [47, [54, 57, 62], [[0, 71, 1.4, .57], [1.5, 69, 1, .49], [2.5, 66, 1, .47]]],
    [48, [55, 59, 64], [[0, 67, 1.4, .56], [1.5, 64, 1.3, .48], [3, 67, 1, .47]]],
    [38, [54, 57, 60], [[0, 69, 1.5, .54], [1.5, 66, 1, .47], [2.5, 62, 1.1, .46]]],
    [43, [55, 59, 64], [[0, 67, 2.1, .57], [2.5, 62, 0.5, .39], [3, 64, 1, .44]]],
    [43, [55, 59, 62], [[0.25, 67, 3.6, .50]]]
  ];

  const buf = new StereoBuffer(bars.length * 4 * beat + 1.2);
  for (const [bar, [bass, chord, melody]] of bars.entries()) {
    const start = 0.12 + bar * 4 * beat;
    const last = bar === bars.length - 1;
    const middle = bar >= 8 && bar < 16;
    const strength = middle ? 1.05 : bar >= 20 ? 0.86 : 1;
    renderWarmBass(buf, start, bass, beat * 3.4, 0.47 * strength);
    renderWarmPad(buf, start, chord, beat * 3.1, 0.36 * strength);

    // Roll the chords gently, leaving space for the lead to breathe.
    for (const [i, pitch] of chord.entries()) {
      const delay = last ? 0.065 : 0.025;
      renderRhodesNote(buf, start + i * delay, pitch, beat * 2.8, 0.34 * strength, -0.4 + i * 0.17);
    }
    if (!last) {
      const answer = bar % 2 ? [0, 1, 2] : [1, 0];
      for (const [i, part] of answer.entries()) {
        const time = start + (2 + i * 0.5 + (i % 2) * 0.055) * beat;
        renderNylonNote(buf, time, chord[part], beat * 0.95, 0.23 * strength, -0.28, rng);
      }
    }

    for (const [offset, pitch, duration, velocity] of melody) {
      const swing = offset % 1 === 0.5 ? 0.055 : 0;
      const time = start + (offset + swing) * beat + 0.012 + rng() * 0.015;
      renderNylonNote(buf, time, pitch, duration * beat, velocity * strength, 0.14, rng);
    }
  }

  applyStereoReverb(buf, 0.29, 0.77);
  masterBuffer(buf, 0.24, 3.4, 0.695);
  return buf;
}

async function main() {
  const masters = path.join("artifacts", "park-music");
  fs.mkdirSync(path.join(ROOT, masters), { recursive: true });
  const tracks = [
    { name: "autumn-lake-calm.wav", title: "秋湖微光", compose: composeAutumnLakeCalm },
    { name: "willow-rest.wav", title: "柳荫小憩", compose: composeWillowRest }
  ];

  for (const item of tracks) {
    const source = path.join(masters, item.name);
    const output = path.join(ROOT, "assets", item.name.replace(/\.wav$/, ".mp3"));
    const startMs = Date.now();
    const buf = item.compose();
    const bytes = writeStereoWav(path.join(ROOT, source), buf);
    const encoded = await encode(source, ".mp3", mediaOptions(source, bytes, null, false));
    fs.copyFileSync(encoded, output);
    const durationSec = (buf.length / SAMPLE_RATE).toFixed(1);
    const sizeMb = (fs.statSync(output).size / (1024 * 1024)).toFixed(2);
    console.log(`Generated ${path.basename(output)} (${item.title}): ${durationSec}s, ${sizeMb} MB in ${Date.now() - startMs}ms`);
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
