// 高冲击力战术枪战音效引擎（主总线动态压限 + 六种独立声纹 + 强命中清脆 DINK + 击杀连杀音阶 + 材质着弹音 + 拟真换弹机械音）

export function createCfAudio(soundApi, existingCtx, signal) {
  let ctx = existingCtx || null;
  let masterBus = null;
  let masterGain = null;
  let noiseBuf = null;
  let shotBank = null; // [weaponId][variant 0..3]
  let impactBuf = null;
  let stepBank = null; // { normal: [0..3], crouch: [0..3] }
  let shotVariant = 0;
  let stepVariant = 0;
  let distantCount = 0;
  let distantWindowAt = 0;

  function enabled() {
    if (soundApi && typeof soundApi.getEnabled === 'function') return Boolean(soundApi.getEnabled());
    if (typeof window !== 'undefined' && window.PlayloopAudio?.getEnabled) {
      return Boolean(window.PlayloopAudio.getEnabled());
    }
    return true;
  }

  // 每种声音离线合成四个变奏，播放时只读取缓冲区。
  const profiles = [
    { duration: 0.25, pitch: 1.28, crackDecay: 0.0024, crackAmp: 2.15, punchHi: 245, punchLo: 68, punchDecay: 0.024, punchAmp: 1.05, blastDecay: 0.028, blastAmp: 1.6, lpHi: 3100, lpLo: 1150, drive: 1.38 }, // 双持冲锋枪
    { duration: 0.34, pitch: 0.84, crackDecay: 0.0038, crackAmp: 2.55, punchHi: 185, punchLo: 44, punchDecay: 0.044, punchAmp: 1.48, blastDecay: 0.052, blastAmp: 2.05, lpHi: 2150, lpLo: 760, drive: 1.55 }, // AK-47
    { duration: 0.28, pitch: 1.08, crackDecay: 0.0028, crackAmp: 2.35, punchHi: 210, punchLo: 56, punchDecay: 0.032, punchAmp: 1.15, blastDecay: 0.036, blastAmp: 1.75, lpHi: 2700, lpLo: 980, drive: 1.4 }, // M4A1
    { duration: 0.56, pitch: 0.62, crackDecay: 0.0055, crackAmp: 2.8, punchHi: 155, punchLo: 34, punchDecay: 0.068, punchAmp: 1.75, blastDecay: 0.135, blastAmp: 2.3, lpHi: 1850, lpLo: 620, drive: 1.65 }, // AWM
    { duration: 0.21, pitch: 1.16, crackDecay: 0.0021, crackAmp: 2.28, punchHi: 274, punchLo: 82, punchDecay: 0.018, punchAmp: 0.98, blastDecay: 0.023, blastAmp: 1.38, lpHi: 3300, lpLo: 1260, drive: 1.26 }, // M9
    { duration: 0.405, pitch: 0.78, crackDecay: 0.0044, crackAmp: 2.6, punchHi: 174, punchLo: 46, punchDecay: 0.053, punchAmp: 1.6, blastDecay: 0.079, blastAmp: 2.12, lpHi: 1920, lpLo: 750, drive: 1.56 }, // 沙漠之鹰
  ];

  function bakeWeaponShot(c, weaponId, variant) {
    const sr = c.sampleRate;
    const cfg = profiles[weaponId];
    const len = Math.floor(sr * cfg.duration);
    const buf = c.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    const pMult = [1.0, 0.96, 1.04, 0.985][variant & 3];
    const fScale = pMult * cfg.pitch;
    let phase = 0;
    let lp1 = 0;
    let lp2 = 0;
    let prevN = 0;
    const boltAt = Math.floor(sr * (weaponId === 3 ? 0.3 : 0.031 + (variant - 1.5) * 0.0014));
    const bolt2At = Math.floor(sr * (weaponId === 3 ? 0.43 : 0.058 + (variant - 1.5) * 0.0014));
    const c1 = Math.min(1, ((cfg.lpHi * pMult) / sr) * 6.28);
    const c2 = Math.min(1, ((cfg.lpLo * pMult) / sr) * 6.28);

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const white = Math.random() * 2 - 1;
      const hp = white - prevN * 0.88;
      prevN = white;

      // 1. 超音速枪口爆裂瞬态（决定第一声冲击力）
      const crack = hp * Math.exp(-t / cfg.crackDecay) * cfg.crackAmp;

      // 2. 胸腔低中频火药重击（快速指数扫频）
      const sweep = (cfg.punchLo + (cfg.punchHi - cfg.punchLo) * Math.exp(-t / 0.018)) * pMult;
      phase += 2 * Math.PI * sweep / sr;
      const punch = Math.sin(phase) * Math.exp(-t / cfg.punchDecay) * cfg.punchAmp;

      // 3. 硝烟中频咆哮
      lp1 += (white - lp1) * c1;
      lp2 += (lp1 - lp2) * c2;
      const blast = (lp1 - lp2 * 0.42) * Math.exp(-t / cfg.blastDecay) * cfg.blastAmp;

      // 4. 钢铁枪栓复进双响（AWM 在 300ms/430ms 呈现拉栓推弹双响！）
      let bolt = 0;
      if (i >= boltAt && i < boltAt + sr * 0.028) {
        const bt = (i - boltAt) / sr;
        bolt +=
          (Math.sin(2 * Math.PI * 2280 * fScale * bt) + 0.65 * Math.sin(2 * Math.PI * 3560 * fScale * bt) + 0.45 * hp) *
          Math.exp(-bt / 0.0068) *
          (weaponId === 3 ? 0.56 : 0.42);
      }
      if (i >= bolt2At && i < bolt2At + sr * 0.024) {
        const bt = (i - bolt2At) / sr;
        bolt +=
          (Math.sin(2 * Math.PI * 1840 * fScale * bt) + 0.55 * Math.sin(2 * Math.PI * 2980 * fScale * bt) + 0.3 * hp) *
          Math.exp(-bt / 0.0058) *
          (weaponId === 3 ? 0.44 : 0.28);
      }

      const fade = Math.min(1, (len - 1 - i) / (sr * 0.018));
      out[i] = Math.tanh((crack + punch + blast + bolt) * cfg.drive) * 0.94 * fade;
    }
    return buf;
  }

  // 离线烘焙高辨识命中反馈音（护甲脆裂 + 闷响穿透，在激烈枪声中依然清晰入耳）
  function bakeEnemyImpact(c) {
    const sr = c.sampleRate;
    const len = Math.floor(sr * 0.14);
    const buf = c.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const w = Math.random() * 2 - 1;
      const hp = w - prev * 0.84;
      prev = w;
      const crunch = hp * Math.exp(-t / 0.0075) * 1.45;
      const tick =
        (Math.sin(2 * Math.PI * 2950 * t) + 0.72 * Math.sin(2 * Math.PI * 4820 * t)) *
        Math.exp(-t / 0.015) *
        0.65;
      const thud = Math.sin(2 * Math.PI * (310 - 180 * Math.min(1, t * 8)) * t) * Math.exp(-t / 0.024) * 1.1;
      out[i] = Math.tanh((crunch + tick + thud) * 1.45) * 0.92;
    }
    return buf;
  }

  // 离线预烘焙石板战术靴脚步声（鞋跟沉闷触地 + 橡胶石面轻叩 + 脚掌微摩擦，零实时滤波开销）
  function bakeFootstep(c, variant, crouch) {
    const sr = c.sampleRate;
    const dur = crouch ? 0.105 : 0.125;
    const len = Math.floor(sr * dur);
    const buf = c.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    const pMult = [1.0, 0.94, 1.06, 0.97][variant & 3];
    const heelBias = (variant & 1) === 0 ? 1.0 : 0.9;
    let lpTap = 0;
    let lpGrit = 0;
    let hpGritPrev = 0;
    const cTap = Math.min(1, ((crouch ? 310 : 420) * pMult / sr) * 6.28);
    const cGritLp = Math.min(1, ((crouch ? 1150 : 1750) * pMult / sr) * 6.28);

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const white = Math.random() * 2 - 1;

      // 平滑起音与尾端淡出，彻底避免数字 click/pop
      const attack = 1 - Math.exp(-t / (crouch ? 0.0055 : 0.0028));
      const tailFade = Math.min(1, (dur - t) / 0.022);

      // 1. 鞋跟触地沉闷低频（蹲伏时重心轻放，减弱低频撞击）
      const thudFreq = (crouch ? 52 + 52 * Math.exp(-t / 0.012) : 48 + 98 * Math.exp(-t / 0.014)) * pMult;
      const thud =
        Math.sin(2 * Math.PI * thudFreq * t) *
        Math.exp(-t / (crouch ? 0.015 : 0.019)) *
        (crouch ? 0.24 : 0.56) *
        heelBias;

      // 2. 鞋底硬胶与石板微共振（暖中低频，避开 600~900Hz 刺耳嘶声）
      lpTap += (white - lpTap) * cTap;
      const tap = lpTap * Math.exp(-t / (crouch ? 0.012 : 0.015)) * (crouch ? 0.36 : 0.72);

      // 3. 脚掌压实与细砂微摩擦（延迟 14~18ms 淡入，柔和收尾）
      const hp = white - hpGritPrev * 0.78;
      hpGritPrev = white;
      lpGrit += (hp - lpGrit) * cGritLp;
      const dtGrit = Math.max(0, t - (crouch ? 0.012 : 0.016));
      const gritEnv = t < (crouch ? 0.012 : 0.016)
        ? 0
        : (1 - Math.exp(-dtGrit / 0.009)) * Math.exp(-dtGrit / (crouch ? 0.022 : 0.028));
      const grit = lpGrit * gritEnv * (crouch ? 0.14 : 0.24);

      const amp = crouch ? 0.18 : 0.27;
      out[i] = Math.tanh((thud + tap + grit) * 1.15) * attack * tailFade * amp;
    }
    return buf;
  }

  function ensure() {
    if (!enabled()) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!masterBus) {
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 14;
      comp.ratio.value = 5.5;
      comp.attack.value = 0.002;
      comp.release.value = 0.12;
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.95;
      comp.connect(masterGain).connect(ctx.destination);
      masterBus = comp;
    }
    if (!noiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.65);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (!shotBank) {
      shotBank = profiles.map((_, wid) => [0, 1, 2, 3].map(v => bakeWeaponShot(ctx, wid, v)));
      impactBuf = bakeEnemyImpact(ctx);
      stepBank = {
        normal: [0, 1, 2, 3].map(v => bakeFootstep(ctx, v, false)),
        crouch: [0, 1, 2, 3].map(v => bakeFootstep(ctx, v, true)),
      };
    }
    return ctx;
  }

  signal?.addEventListener(
    'abort',
    () => {
      if (ctx && ctx !== existingCtx) ctx.close().catch(() => {});
      ctx = null;
      masterBus = null;
      masterGain = null;
      noiseBuf = null;
      shotBank = null;
      impactBuf = null;
      stepBank = null;
    },
    { once: true },
  );

  function directionalOutput(c, bearingRad) {
    if (!Number.isFinite(bearingRad)) return masterBus;
    const right = Math.sin(bearingRad), forward = Math.cos(bearingRad);
    if (c.createPanner) {
      const panner = c.createPanner();
      panner.panningModel = 'HRTF';
      panner.rolloffFactor = 0; // Distance attenuation is already applied at the source.
      panner.setPosition(right, 0, -forward);
      panner.connect(masterBus);
      return panner;
    }
    if (c.createStereoPanner) {
      const panner = c.createStereoPanner();
      panner.pan.value = right;
      panner.connect(masterBus);
      return panner;
    }
    return masterBus;
  }

  function playShot(weaponId = 0, distance = 0, bearingRad, audibleRange = 68) {
    const c = ensure();
    if (!c || !shotBank || !masterBus) return;
    const isSelf = distance < 0.8 && !Number.isFinite(bearingRad);
    const now = c.currentTime;

    // 手机端远景枪声并发节流（同一 70ms 窗口最多播 4 声远距 AI 枪声，避免破音卡顿）
    if (!isSelf) {
      if (now - distantWindowAt > 0.07) {
        distantWindowAt = now;
        distantCount = 0;
      }
      if (distantCount >= 4 || distance > audibleRange) return;
      distantCount++;
    }

    const output = directionalOutput(c, bearingRad);
    const atten = isSelf ? 1 : Math.max(0.06, Math.pow(1 - distance / (audibleRange + 4), 1.4));
    const bank = shotBank[weaponId] || shotBank[0];
    const src = c.createBufferSource();
    src.buffer = bank[shotVariant++ & 3];
    src.playbackRate.value = 0.985 + Math.random() * 0.03;

    const g = c.createGain();
    g.gain.setValueAtTime(atten * (isSelf ? (weaponId === 3 ? 0.68 : 0.56) : 0.34), now);

    // 远距离枪声经柔和低通滤波，形成真实空间距离层次感
    if (!isSelf && distance > 14) {
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = Math.max(750, 3800 - distance * 42);
      src.connect(lp).connect(g).connect(output);
    } else {
      src.connect(g).connect(output);
    }
    src.start(now);

    // 广场建筑回声尾音（仅自身或 26m 内近距离开火触发，省手机音频 CPU）
    if (isSelf || distance < 26) {
      const tail = c.createBufferSource();
      tail.buffer = noiseBuf;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(weaponId === 3 ? 1200 : 940, now + 0.052);
      lp.frequency.exponentialRampToValueAtTime(220, now + (weaponId === 3 ? 0.52 : 0.32));
      const tg = c.createGain();
      tg.gain.setValueAtTime(atten * (weaponId === 3 ? 0.18 : 0.11), now + 0.052);
      tg.gain.exponentialRampToValueAtTime(0.001, now + (weaponId === 3 ? 0.55 : 0.34));
      tail.connect(lp).connect(tg).connect(output);
      tail.start(now + 0.052);
      tail.stop(now + (weaponId === 3 ? 0.56 : 0.36));
    }

    // 自身开火后 250ms 弹壳落石板清脆弹跳叮当声
    if (isSelf && Math.random() < 0.72) {
      const clinkAt = now + 0.24 + Math.random() * 0.09;
      const osc = c.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(4400 + Math.random() * 1100, clinkAt);
      const cg = c.createGain();
      cg.gain.setValueAtTime(0.036, clinkAt);
      cg.gain.exponentialRampToValueAtTime(0.0008, clinkAt + 0.048);
      osc.connect(cg).connect(masterBus);
      osc.start(clinkAt);
      osc.stop(clinkAt + 0.052);
    }
  }

  // 分层命中反馈：hitCode 1=身体, 2=强命中, 3=击杀, 4=强命中击杀；streak=本回合连杀数
  function playHit(hitCode = 1, streak = 1) {
    const c = ensure();
    if (!c || !impactBuf || !masterBus) return;
    const now = c.currentTime;
    const strongHit = hitCode === 2 || hitCode === 4;
    const isKill = hitCode === 3 || hitCode === 4;

    const src = c.createBufferSource();
    src.buffer = impactBuf;
    src.playbackRate.value = strongHit ? 1.32 : 1.02;
    const g = c.createGain();
    g.gain.setValueAtTime(strongHit ? 0.56 : 0.42, now);
    src.connect(g).connect(masterBus);
    src.start(now);

    // 标志性强命中头盔清脆双谐波 DINK！
    if (strongHit) {
      for (const [freq, endFreq, vol] of [[3580, 2520, 0.28], [5340, 3960, 0.16]]) {
        const dink = c.createOscillator();
        dink.type = 'triangle';
        dink.frequency.setValueAtTime(freq, now);
        dink.frequency.exponentialRampToValueAtTime(endFreq, now + 0.11);
        const dg = c.createGain();
        dg.gain.setValueAtTime(vol, now);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        dink.connect(dg).connect(masterBus);
        dink.start(now);
        dink.stop(now + 0.14);
      }
    }

    // 击杀确认：低频重锤 + CF 连杀递增清脆确认音阶！
    if (isKill) {
      const thump = c.createOscillator();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(175, now + 0.01);
      thump.frequency.exponentialRampToValueAtTime(42, now + 0.21);
      const kg = c.createGain();
      kg.gain.setValueAtTime(0.42, now + 0.01);
      kg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      thump.connect(kg).connect(masterBus);
      thump.start(now + 0.01);
      thump.stop(now + 0.23);

      // 连杀递增音高（1杀 -> 5杀 越来越燃）
      const baseNote = [587, 659, 784, 880, 1046][Math.min(4, Math.max(0, streak - 1))];
      const chime = c.createOscillator();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(baseNote, now + 0.035);
      chime.frequency.setValueAtTime(baseNote * 1.25, now + 0.095);
      const chg = c.createGain();
      chg.gain.setValueAtTime(0.18, now + 0.035);
      chg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      chime.connect(chg).connect(masterBus);
      chime.start(now + 0.035);
      chime.stop(now + 0.27);
    }
  }

  // 材质着弹音（金属集装箱叮当跳弹 / 木箱闷响 / 水泥碎石）
  function playSurfaceImpact(kind = 'concrete', distance = 10) {
    const c = ensure();
    if (!c || !noiseBuf || !masterBus || distance > 34) return;
    const now = c.currentTime + Math.min(0.08, distance / 340);
    const atten = Math.max(0.06, 1 - distance / 36);

    if (kind === 'metal') {
      const osc = c.createOscillator();
      osc.type = 'triangle';
      const f = 2250 + Math.random() * 1150;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.62, now + 0.085);
      const g = c.createGain();
      g.gain.setValueAtTime(0.095 * atten, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(g).connect(masterBus);
      osc.start(now);
      osc.stop(now + 0.1);
    } else {
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = kind === 'wood' ? 380 + Math.random() * 120 : 1450 + Math.random() * 400;
      bp.Q.value = kind === 'wood' ? 2.4 : 1.5;
      const g = c.createGain();
      g.gain.setValueAtTime((kind === 'wood' ? 0.16 : 0.11) * atten, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + (kind === 'wood' ? 0.07 : 0.055));
      src.connect(bp).connect(g).connect(masterBus);
      src.start(now);
      src.stop(now + 0.08);
    }
  }

  // 受击顿挫闷响（中弹瞬间有明显体感）
  function playHurt(bearingRad) {
    const c = ensure();
    if (!c || !masterBus) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.12);
    const g = c.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    const output = directionalOutput(c, bearingRad);
    osc.connect(g).connect(output);
    if (Number.isFinite(bearingRad)) {
      // A brief broadband attack makes the direction easier to hear than the bass pulse alone.
      const impact = c.createBufferSource(), impactGain = c.createGain();
      impact.buffer = impactBuf;
      impact.playbackRate.value = 0.78;
      impactGain.gain.value = 0.24;
      impact.connect(impactGain).connect(output);
      impact.start(now);
    }
    osc.start(now);
    osc.stop(now + 0.14);
  }

  // 石板脚步声（轻柔拟真、多变体防重复、不抢枪声）
  function playStep(crouch = false) {
    const c = ensure();
    if (!c || !stepBank || !masterBus) return;
    const now = c.currentTime;
    stepVariant = (stepVariant + 1 + (Math.random() < 0.35 ? 1 : 0)) & 3;
    const src = c.createBufferSource();
    src.buffer = (crouch ? stepBank.crouch : stepBank.normal)[stepVariant];
    src.playbackRate.value = 0.96 + Math.random() * 0.08;
    const g = c.createGain();
    g.gain.value = 0.88 + Math.random() * 0.22;
    src.connect(g).connect(masterBus);
    src.start(now);
  }

  // 切枪机械拉栓音（滤波噪声 + 金属卡扣，彻底告别 8-bit 蜂鸣）
  function playSwap() {
    const c = ensure();
    if (!c || !noiseBuf || !masterBus) return;
    const now = c.currentTime;
    for (const [off, freq, dur, vol] of [[0.015, 950, 0.045, 0.11], [0.135, 2250, 0.06, 0.14]]) {
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = 4.2;
      const g = c.createGain();
      g.gain.setValueAtTime(vol, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);
      src.connect(bp).connect(g).connect(masterBus);
      src.start(now + off);
      src.stop(now + off + dur + 0.01);
    }
  }

  function playThrow() {
    const c = ensure();
    if (!c || !noiseBuf || !masterBus) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(540, now + 0.13);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.002, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(filter).connect(gain).connect(masterBus);
    src.start(now);
    src.stop(now + 0.15);
  }

  // 拟真三段式换弹机械音（按卡榫卸匣 -> 插匣锁止 -> 拉栓复进）
  function playReload(durationSec = 1.535) {
    const c = ensure();
    if (!c || !noiseBuf || !masterBus) return;
    const now = c.currentTime;
    const foley = [
      [0.06, 1300, 3.5, 0.065, 0.14], // 卸匣卡榫
      [0.2, 620, 2.2, 0.08, 0.1],     // 拔出弹匣
      [0.82, 920, 3.0, 0.06, 0.16],   // 新弹匣拍入
      [1.36, 2450, 4.5, 0.055, 0.15], // 后拉枪栓
      [1.47, 1850, 4.0, 0.055, 0.17], // 枪栓复进锁死
    ];
    const timeScale = durationSec / 1.535;
    for (const [offset, freq, q, duration, vol] of foley) {
      const off = offset * timeScale, dur = duration * timeScale;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;
      const bp = c.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = freq;
      bp.Q.value = q;
      const g = c.createGain();
      g.gain.setValueAtTime(vol, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + dur);
      src.connect(bp).connect(g).connect(masterBus);
      src.start(now + off);
      src.stop(now + off + dur + 0.01);
    }
  }

  function playBeep(freq = 1480, dur = 0.07, vol = 0.14) {
    const c = ensure();
    if (!c || !masterBus) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    const g = c.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(masterBus);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  }

  function playDetonation(distance) {
    const c = ensure();
    if (!c || !noiseBuf || !masterBus) return;
    const now = c.currentTime;
    const source = c.createBufferSource();
    source.buffer = noiseBuf;
    const lowpass = c.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(620, now);
    lowpass.frequency.exponentialRampToValueAtTime(60, now + 0.65);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.8 / (1 + distance / 45), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    source.connect(lowpass).connect(gain).connect(masterBus);
    source.start(now);
    source.stop(now + 0.65);
  }

  function playRoundBanner(win = true) {
    const c = ensure();
    if (!c || !masterBus) return;
    const notes = win ? [523, 659, 784] : [392, 349, 294];
    notes.forEach((f, idx) => {
      const now = c.currentTime + idx * 0.11;
      const osc = c.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      const g = c.createGain();
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.connect(g).connect(masterBus);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  function syncEnabled() {
    if (masterGain) masterGain.gain.value = enabled() ? 0.95 : 0;
  }

  return {
    unlock: ensure,
    syncEnabled,
    playShot,
    playHit,
    playSurfaceImpact,
    playHurt,
    playStep,
    playSwap,
    playThrow,
    playReload,
    playBeep,
    playDetonation,
    playRoundBanner,
  };
}
