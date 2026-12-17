const assert = require('node:assert/strict');
const test = require('node:test');

function forwardKinematicsLeg(pose, side, M, applyQuatToVec) {
  const shin = applyQuatToVec(side === -1 ? pose.kneeLQ : pose.kneeRQ, [0, -M.SHIN_LEN, 0]);
  const inHip = [shin[0], -M.THIGH_LEN + shin[1], shin[2]];
  const rotHip = applyQuatToVec(side === -1 ? pose.hipLQ : pose.hipRQ, inHip);
  const inPelv = [side * M.HIP_X + rotHip[0], rotHip[1], rotHip[2]];
  const rotPelv = applyQuatToVec(pose.pelvisQ, inPelv);
  return [
    pose.pelvisPos[0] + rotPelv[0],
    pose.pelvisPos[1] + rotPelv[1],
    pose.pelvisPos[2] + rotPelv[2],
  ];
}

function forwardKinematicsArm(pose, side, M, applyQuatToVec) {
  const fore = applyQuatToVec(side === -1 ? pose.elbowLQ : pose.elbowRQ, [0, -M.FOREARM_LEN, 0]);
  const wr = applyQuatToVec(side === -1 ? pose.shoulderLQ : pose.shoulderRQ, [fore[0], -M.UPPER_ARM_LEN + fore[1], fore[2]]);
  return [
    side * M.SHOULDER_X + wr[0],
    M.SHOULDER_Y + wr[1],
    M.SHOULDER_Z + wr[2],
  ];
}

test('skinned soldier rig, third-person weapons, and legacy Lake Royale geometries build cleanly', async () => {
  const {
    SOLDIER_BONES,
    buildSoldierGeometries,
    buildSoldierRigGeometries,
    buildThirdPersonWeaponModels,
    soldierPalettes,
  } = await import('./soldier-model.js');

  const boneCount = Object.keys(SOLDIER_BONES).length;
  assert.equal(boneCount, 16);

  for (const palette of soldierPalettes) {
    const { bodyGeo, visorGeo, badgeGeo } = buildSoldierRigGeometries(palette);
    bodyGeo.computeBoundingBox();
    assert.ok(Math.abs(bodyGeo.boundingBox.min.y) < 1e-4, 'boots rest cleanly at y = 0');
    assert.ok(bodyGeo.boundingBox.max.y > 1.72 && bodyGeo.boundingBox.max.y < 1.86);

    for (const geo of [bodyGeo, badgeGeo]) {
      const idx = geo.attributes.skinIndex.array;
      const w = geo.attributes.skinWeight.array;
      const pos = geo.attributes.position.array;
      const norm = geo.attributes.normal.array;
      for (let i = 0; i < pos.length; i++) {
        assert.ok(Number.isFinite(pos[i]) && Number.isFinite(norm[i]));
      }
      for (let i = 0; i < w.length; i += 4) {
        const sum = w[i] + w[i + 1] + w[i + 2] + w[i + 3];
        assert.ok(Math.abs(sum - 1) < 1e-4, 'skin weights sum to 1');
        assert.ok(idx[i] < boneCount && idx[i + 1] < boneCount);
      }
    }
    assert.ok(visorGeo.attributes.position.count > 0);
    bodyGeo.dispose();
    visorGeo.dispose();
    badgeGeo.dispose();

    // Lake Royale backwards-compatible builder
    const legacy = buildSoldierGeometries(palette, { withProp: false });
    legacy.legGeo.computeBoundingBox();
    legacy.torsoGeo.computeBoundingBox();
    assert.ok(Math.abs(legacy.legGeo.boundingBox.min.y - -0.78) < 0.005);
    assert.ok(legacy.torsoGeo.boundingBox.max.y > 1.70);
    legacy.legGeo.dispose();
    legacy.torsoGeo.dispose();
  }

  const weapons = buildThirdPersonWeaponModels();
  assert.equal(weapons.length, 11);
  for (const w of weapons) {
    assert.ok(w.geometry.attributes.position.count > 0);
    assert.equal(w.muzzle.length, 3);
    w.geometry.dispose();
  }
});

test('crouch bends knees deeply while keeping feet planted on the ground via 2-bone IK', async () => {
  const { SOLDIER_METRICS: M } = await import('./soldier-model.js');
  const { applyQuatToVec, createSoldierAnimState, stepSoldierAnim } = await import('./soldier-anim.js');
  const state = createSoldierAnimState(0);

  stepSoldierAnim(state, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, alive: true, crouch: false, weapon: 2 }, 0.016);
  const standPelvisY = state.pose.pelvisPos[1];

  for (let i = 0; i < 45; i++) {
    stepSoldierAnim(state, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, alive: true, crouch: true, weapon: 2 }, 0.02);
  }
  const pose = state.pose;
  assert.ok(standPelvisY - pose.pelvisPos[1] > 0.30, 'pelvis drops naturally on crouch');
  assert.ok(pose.kneeBendL > 1.4 && pose.kneeBendR > 1.3, 'both knees bend deeply instead of sinking straight legs');

  const ankleL = forwardKinematicsLeg(pose, -1, M, applyQuatToVec);
  const ankleR = forwardKinematicsLeg(pose, 1, M, applyQuatToVec);
  assert.ok(Math.abs(ankleL[1] - M.ANKLE_Y) < 0.005, 'left foot remains planted at ground height');
  assert.ok(ankleR[1] >= M.ANKLE_Y - 0.005, 'right foot never sinks below ground');
});

test('running drives continuous stride lift without snapping and supports upper/lower body yaw lag', async () => {
  const { SOLDIER_METRICS: M } = await import('./soldier-model.js');
  const { angleDiff, createSoldierAnimState, stepSoldierAnim } = await import('./soldier-anim.js');
  const state = createSoldierAnimState(1);

  // Run forward along -Z at 5.8 m/s for 1.2s and verify realistic grounded cadence & lift
  let z = 0;
  let maxFootLift = 0;
  let maxKneeBend = 0;
  let minPelvisY = Infinity;
  let maxPelvisY = -Infinity;
  let phaseAccum = 0;
  let prevPhase = state.stridePhase;
  for (let i = 0; i < 60; i++) {
    z -= 5.8 * 0.02;
    const pose = stepSoldierAnim(state, { x: 0, y: 0, z, yaw: 0, pitch: 0, alive: true, weapon: 1 }, 0.02);
    const dPhase = (state.stridePhase - prevPhase + Math.PI * 2) % (Math.PI * 2);
    prevPhase = state.stridePhase;
    if (i >= 15) {
      phaseAccum += dPhase;
      minPelvisY = Math.min(minPelvisY, pose.pelvisPos[1]);
      maxPelvisY = Math.max(maxPelvisY, pose.pelvisPos[1]);
    }
    maxFootLift = Math.max(maxFootLift, pose.footLWorld[1] - M.ANKLE_Y, pose.footRWorld[1] - M.ANKLE_Y);
    maxKneeBend = Math.max(maxKneeBend, pose.kneeBendL, pose.kneeBendR);
  }
  const cyclesPerSec = (phaseAccum / (Math.PI * 2)) / (45 * 0.02);
  assert.ok(cyclesPerSec > 1.1 && cyclesPerSec < 1.85, `realistic cadence (~1.45 cycles/s), got ${cyclesPerSec.toFixed(2)}`);
  assert.ok(maxFootLift > 0.08 && maxFootLift < 0.15, 'foot lift stays grounded instead of frantic high-bouncing');
  assert.ok(maxPelvisY - minPelvisY < 0.04, 'pelvis vertical bounce stays subtle and smooth');
  assert.ok(maxKneeBend > 0.65, 'knees flex naturally during running stride');

  // Stopping damps smoothly rather than snapping moveWeight to 0 in one frame
  const prevWeight = state.moveWeight;
  stepSoldierAnim(state, { x: 0, y: 0, z, yaw: 0, pitch: 0, alive: true, weapon: 1 }, 0.016);
  assert.ok(state.moveWeight > 0.7, 'does not snap abruptly to 0 on the first stopped frame');
  for (let i = 0; i < 12; i++) {
    stepSoldierAnim(state, { x: 0, y: 0, z, yaw: 0, pitch: 0, alive: true, weapon: 1 }, 0.016);
  }
  assert.ok(state.moveWeight > 0.12 && state.moveWeight < prevWeight - 0.1, 'locomotion blends out smoothly during stop');

  // Settle to idle, then test upper/lower body yaw separation & turn-in-place
  for (let i = 0; i < 60; i++) {
    stepSoldierAnim(state, { x: 0, y: 0, z, yaw: 0, pitch: 0, alive: true, weapon: 1 }, 0.02);
  }
  const baseBodyYaw = state.bodyYaw;
  for (let i = 0; i < 15; i++) {
    stepSoldierAnim(state, { x: 0, y: 0, z, yaw: 0.32, pitch: 0, alive: true, weapon: 1 }, 0.02);
  }
  assert.ok(Math.abs(angleDiff(state.bodyYaw, baseBodyYaw)) < 0.05, 'small aim turns keep feet planted');

  for (let i = 0; i < 35; i++) {
    stepSoldierAnim(state, { x: 0, y: 0, z, yaw: 1.35, pitch: 0, alive: true, weapon: 1 }, 0.02);
  }
  assert.ok(Math.abs(angleDiff(state.bodyYaw, 1.35)) < 0.35, 'large aim turns rotate lower body smoothly to catch up');
});

test('preview stance stays grounded, reload detaches support hand, and death crumples articulated joints', async () => {
  const { SOLDIER_METRICS: M } = await import('./soldier-model.js');
  const { applyQuatToVec, createSoldierAnimState, stepSoldierAnim, triggerAnimHitFlinch } = await import('./soldier-anim.js');
  const state = createSoldierAnimState(2);

  // Lobby preview: boots planted, breathing alive, switching loadout works cleanly
  for (let i = 0; i < 30; i++) {
    const p = stepSoldierAnim(state, { x: 5, y: 3, z: 5, yaw: 1.2, alive: true, weapon: 2, preview: true }, 0.02);
    const ankleL = forwardKinematicsLeg(p, -1, M, applyQuatToVec);
    const ankleR = forwardKinematicsLeg(p, 1, M, applyQuatToVec);
    assert.ok(Math.abs(ankleL[1] - M.ANKLE_Y) < 0.005);
    assert.ok(Math.abs(ankleR[1] - M.ANKLE_Y) < 0.005);
  }

  // Reload moves left hand away from forend toward magwell/pouch
  const readyPose = stepSoldierAnim(state, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, alive: true, weapon: 1 }, 0.02);
  const readyLeftWrist = forwardKinematicsArm(readyPose, -1, M, applyQuatToVec);
  for (let i = 0; i < 20; i++) {
    stepSoldierAnim(state, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, alive: true, weapon: 1, reloading: true, reloadDurationSec: 1.0 }, 0.02);
  }
  const reloadLeftWrist = forwardKinematicsArm(state.pose, -1, M, applyQuatToVec);
  const handShift = Math.hypot(
    reloadLeftWrist[0] - readyLeftWrist[0],
    reloadLeftWrist[1] - readyLeftWrist[1],
    reloadLeftWrist[2] - readyLeftWrist[2],
  );
  assert.ok(handShift > 0.15, 'left hand detaches to swap magazine during reload');

  // Directional hit flinch + articulated death crumple
  triggerAnimHitFlinch(state, 2, 1, 0);
  const flinchPose = stepSoldierAnim(state, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, alive: true, weapon: 1 }, 0.02);
  assert.equal(flinchPose.hitFlash, true);

  for (let i = 0; i < 35; i++) {
    stepSoldierAnim(state, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, alive: false, weapon: 1 }, 0.02);
  }
  assert.ok(state.pose.pelvisPos[1] < 0.25, 'pelvis collapses onto ground on death');
  assert.equal(state.pose.weaponVisible, false, 'weapon drops/hides cleanly on death');
  assert.ok(state.pose.kneeBendL > 0.15 && state.pose.kneeBendR > 0.2, 'legs remain naturally bent after collapse');
});
