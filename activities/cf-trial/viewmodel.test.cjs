const test = require('node:test');
const assert = require('node:assert/strict');

test('camera and viewmodel impulses agree across frame rates and return to rest', async () => {
  const { createImpulse, MOTION } = await import('./viewmodel-motion.js');
  const { createShotCamera } = await import('./shot-camera.js');
  for (const [id, motion] of MOTION.entries()) {
    const pulse = createImpulse();
    pulse.kick(1, motion.peak);
    assert.ok(Math.abs(pulse.step(motion.peak) - 1) < 1e-9);
    assert.ok(pulse.step(0.9) < 0.00001);
    const sample = (fps, scoped) => {
      const camera = createShotCamera();
      let frame;
      for (let shot = 0; shot < 5; shot++) {
        camera.triggerRecoil(id, scoped);
        for (let n = 0; n < fps / 10; n++) frame = camera.update(0, 1 / fps);
      }
      const rest = camera.update(1000, 1);
      assert.ok(Math.abs(rest.pitch) < 0.00001 && Math.abs(rest.yaw) < 0.00001);
      camera.triggerDamageFlinch();
      camera.triggerHitPunch(4);
      camera.reset();
      assert.deepEqual(camera.update(0, 0.016), { pitch: 0, yaw: 0, fov: 0 });
      return frame;
    };
    const slow = sample(30, false), fast = sample(120, false);
    assert.ok(Math.abs(slow.pitch - fast.pitch) < 1e-9);
    assert.ok(Math.abs(slow.fov - fast.fov) < 1e-9);
    assert.ok(sample(60, true).pitch < slow.pitch);
  }
});

test('reload beats, flash decay and movement are bounded and settle at full zoom', async () => {
  const { MOTION, flashEnvelope, reloadPose } = await import('./viewmodel-motion.js');
  const { stepWeaponWalkBob } = await import('./viewmodel-effects.js');
  assert.deepEqual(reloadPose(1), reloadPose(0));
  assert.equal(reloadPose(0.32).drop, 1);
  assert.equal(reloadPose(0.54).seat, 1);
  assert.equal(reloadPose(0.89).pull, 1);
  for (const { flashMs } of MOTION) {
    assert.equal(flashEnvelope(-1, flashMs), 0);
    assert.equal(flashEnvelope(0, flashMs), 1);
    let previous = 1;
    for (let i = 0; i <= flashMs; i++) {
      const light = flashEnvelope(i, flashMs);
      assert.ok(light <= previous && light >= 0);
      previous = light;
    }
    assert.equal(previous, 0);
  }
  const { bobX, bobY } = stepWeaponWalkBob({ walkPhase: 3, moveFactor: 1 }, { moveSpeed: 6, adsE: 1 });
  assert.ok(bobX === 0 && bobY === 0);
});

test('view rig keeps the optic centered, alternates flashes and discards stale shots on view changes', async () => {
  const T = await import('../monster-rise/assets/three.module.js');
  const { createActors } = await import('./actors.js');
  const { FLAG_VACANT } = await import('./rules.js');
  const tex = new T.Texture(), ret = new T.Texture();
  const textures = {
    gunMetal: { map: tex, roughnessMap: tex }, gunPolymer: { map: tex, bumpMap: tex },
    holoGreen: ret, gunWood: tex, holoRed: tex, muzzleFlash: tex, smoke: tex,
    blobShadow: tex, coating: tex, marking: tex,
  };
  const actors = createActors(new T.Scene(), textures, null, undefined, { teamLayout: [0, 1] });
  try {
    const vp = { flags: 1, weapon: 2, ammo: 10, yaw: 0, pitch: 0, shotTick: -100, x: 0, y: 0, z: 0 };
    const players = [vp, { ...vp, flags: FLAG_VACANT }];
    let now = performance.now(), tick = 100;
    const step = (viewIndex = 0, overrides = {}) => actors.update({
      players, viewIndex, now: now += 16.667, currentTick: tick++,
      viewAim: { yaw: tick * 0.04, pitch: 0.1 }, moveSpeed: 6, aspect: 16 / 9, ...overrides,
    });
    const light = actors.overlay.children.find(child => child.isPointLight);
    const point = new T.Vector3();
    step();
    vp.flags |= 32;
    for (let i = 0; i < 20; i++) step();
    vp.shotTick = tick;
    step();
    assert.ok(light.intensity > 0);
    let reticle;
    actors.overlay.traverseVisible(o => { if (o.material?.map === ret) reticle = o; });
    reticle.getWorldPosition(point).project(actors.lens);
    assert.ok(Math.hypot(point.x, point.y) < 0.001);
    for (let i = 0; i < 4; i++) step();
    assert.equal(light.intensity, 0, 'a repeated snapshot must not restart a flash');
    vp.flags = 1;
    vp.weapon = 0;
    for (let i = 0; i < 15; i++) step();
    for (const side of [-1, 1]) {
      assert.equal(actors.getMuzzleNdc(0, point), true);
      assert.equal(Math.sign(point.x), side);
      vp.shotTick = tick;
      step();
      assert.equal(Math.sign(light.position.x), side);
      for (let i = 0; i < 5; i++) step();
    }
    players[1] = { ...vp, weapon: 5, shotTick: tick - 4 };
    step(1);
    assert.equal(light.intensity, 0);
    step(1, { viewShotSide: 1 });
    assert.ok(light.intensity > 0, 'explicit shot events from the shared view remain supported');
    for (const weapon of [10, 1, 3, 4, 5]) {
      vp.weapon = weapon;
      for (let i = 0; i < 16; i++) step();
      assert.equal(actors.getMuzzleNdc(weapon, point), weapon !== 10);
      assert.ok(Number.isFinite(point.x + point.y));
    }
  } finally {
    actors.dispose();
    tex.dispose();
    ret.dispose();
  }
});
