// Pure procedural character animation, upper/lower body separation, and analytic 2-bone IK solver.
// Units: positions in meters, angles in radians, time in seconds. Soldiers face -Z (+X right, +Y up).

import { SOLDIER_METRICS } from './soldier-model.js';

const M = SOLDIER_METRICS;

const TAU = Math.PI * 2;

export function angleDiff(targetRad, currentRad) {
  return Math.atan2(Math.sin(targetRad - currentRad), Math.cos(targetRad - currentRad));
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function damp(current, target, lambda, dtSec) {
  return lerp(current, target, 1 - Math.exp(-lambda * dtSec));
}

function dampAngle(currentRad, targetRad, lambda, dtSec) {
  return currentRad + angleDiff(targetRad, currentRad) * (1 - Math.exp(-lambda * dtSec));
}

// Quaternion helpers [x, y, z, w]
function quatIdentity(out) {
  out[0] = 0; out[1] = 0; out[2] = 0; out[3] = 1;
  return out;
}

export function quatFromEulerYXZ(rx, ry, rz, out = [0, 0, 0, 1]) {
  const c1 = Math.cos(rx * 0.5), s1 = Math.sin(rx * 0.5);
  const c2 = Math.cos(ry * 0.5), s2 = Math.sin(ry * 0.5);
  const c3 = Math.cos(rz * 0.5), s3 = Math.sin(rz * 0.5);
  out[0] = s1 * c2 * c3 + c1 * s2 * s3;
  out[1] = c1 * s2 * c3 - s1 * c2 * s3;
  out[2] = c1 * c2 * s3 - s1 * s2 * c3;
  out[3] = c1 * c2 * c3 + s1 * s2 * s3;
  return out;
}

function quatFromAxisX(angleRad, out) {
  out[0] = Math.sin(angleRad * 0.5);
  out[1] = 0;
  out[2] = 0;
  out[3] = Math.cos(angleRad * 0.5);
  return out;
}

export function quatMultiply(a, b, out = [0, 0, 0, 1]) {
  const ax = a[0], ay = a[1], az = a[2], aw = a[3];
  const bx = b[0], by = b[1], bz = b[2], bw = b[3];
  out[0] = ax * bw + aw * bx + ay * bz - az * by;
  out[1] = ay * bw + aw * by + az * bx - ax * bz;
  out[2] = az * bw + aw * bz + ax * by - ay * bx;
  out[3] = aw * bw - ax * bx - ay * by - az * bz;
  return out;
}

function quatConjugate(q, out) {
  out[0] = -q[0]; out[1] = -q[1]; out[2] = -q[2]; out[3] = q[3];
  return out;
}

export function applyQuatToVec(q, v, out = [0, 0, 0]) {
  const x = v[0], y = v[1], z = v[2];
  const qx = q[0], qy = q[1], qz = q[2], qw = q[3];
  const ix = qw * x + qy * z - qz * y;
  const iy = qw * y + qz * x - qx * z;
  const iz = qw * z + qx * y - qy * x;
  const iw = -qx * x - qy * y - qz * z;
  out[0] = ix * qw + iw * -qx + iy * -qz - iz * -qy;
  out[1] = iy * qw + iw * -qy + iz * -qx - ix * -qz;
  out[2] = iz * qw + iw * -qz + ix * -qy - iy * -qx;
  return out;
}

// Convert right-handed orthonormal columns (X, Y, Z) to quaternion [x, y, z, w].
function basisToQuat(xx, xy, xz, yx, yy, yz, zx, zy, zz, out) {
  const trace = xx + yy + zz;
  let s;
  if (trace > 0) {
    s = 0.5 / Math.sqrt(trace + 1);
    out[3] = 0.25 / s;
    out[0] = (yz - zy) * s;
    out[1] = (zx - xz) * s;
    out[2] = (xy - yx) * s;
  } else if (xx > yy && xx > zz) {
    s = 2 * Math.sqrt(Math.max(1e-8, 1 + xx - yy - zz));
    out[3] = (yz - zy) / s;
    out[0] = 0.25 * s;
    out[1] = (yx + xy) / s;
    out[2] = (zx + xz) / s;
  } else if (yy > zz) {
    s = 2 * Math.sqrt(Math.max(1e-8, 1 + yy - xx - zz));
    out[3] = (zx - xz) / s;
    out[0] = (yx + xy) / s;
    out[1] = 0.25 * s;
    out[2] = (zy + yz) / s;
  } else {
    s = 2 * Math.sqrt(Math.max(1e-8, 1 + zz - xx - yy));
    out[3] = (xy - yx) / s;
    out[0] = (zx + xz) / s;
    out[1] = (zy + yz) / s;
    out[2] = 0.25 * s;
  }
  const len = Math.hypot(out[0], out[1], out[2], out[3]) || 1;
  out[0] /= len; out[1] /= len; out[2] /= len; out[3] /= len;
  return out;
}

// Analytic 2-bone IK for limbs whose bind-pose axis is (0, -1, 0).
// hingeSign: +1 for legs (bendDir ~ -Z, knee bends backward -> negative X),
//            -1 for arms (bendDir ~ +Z, elbow bends forward -> positive X).
export function solveTwoBoneIK(rootPos, targetPos, poleDir, len1, len2, hingeSign, outUpperQ, outLowerQ) {
  const dx = targetPos[0] - rootPos[0];
  const dy = targetPos[1] - rootPos[1];
  const dz = targetPos[2] - rootPos[2];
  const rawDist = Math.hypot(dx, dy, dz);
  const minDist = Math.abs(len1 - len2) + 0.015;
  const maxDist = (len1 + len2) * 0.996;
  const dist = clamp(rawDist, minDist, maxDist);

  let dirX = 0, dirY = -1, dirZ = 0;
  if (rawDist > 1e-5) {
    dirX = dx / rawDist;
    dirY = dy / rawDist;
    dirZ = dz / rawDist;
  }

  // Project poleDir perpendicular to dir
  const dotP = poleDir[0] * dirX + poleDir[1] * dirY + poleDir[2] * dirZ;
  let bx = poleDir[0] - dirX * dotP;
  let by = poleDir[1] - dirY * dotP;
  let bz = poleDir[2] - dirZ * dotP;
  let bLen = Math.hypot(bx, by, bz);
  if (bLen < 1e-4) {
    // Fallback perpendicular
    const fx = Math.abs(dirY) < 0.9 ? 0 : 1;
    const fy = Math.abs(dirY) < 0.9 ? 1 : 0;
    bx = dirY * 0 - dirZ * fy;
    by = dirZ * fx - dirX * 0;
    bz = dirX * fy - dirY * fx;
    bLen = Math.hypot(bx, by, bz) || 1;
  }
  bx /= bLen; by /= bLen; bz /= bLen;

  const cosA = clamp((len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const cosB = clamp((len1 * len1 + len2 * len2 - dist * dist) / (2 * len1 * len2), -1, 1);
  const bendAngle = Math.PI - Math.acos(cosB); // 0 = straight, >0 = bent

  // Upper bone unit direction uDir
  const ux = dirX * cosA + bx * sinA;
  const uy = dirY * cosA + by * sinA;
  const uz = dirZ * cosA + bz * sinA;
  const uLen = Math.hypot(ux, uy, uz) || 1;
  const udx = ux / uLen, udy = uy / uLen, udz = uz / uLen;

  // Orthonormal basis for upper bone (local -Y aligns with uDir):
  // yAxis = -uDir
  const yx = -udx, yy = -udy, yz = -udz;
  // xAxis = hingeSign * normalize(cross(uDir, bendDir))
  let xx = (udy * bz - udz * by) * hingeSign;
  let xy = (udz * bx - udx * bz) * hingeSign;
  let xz = (udx * by - udy * bx) * hingeSign;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  xx /= xLen; xy /= xLen; xz /= xLen;
  // zAxis = cross(xAxis, yAxis)
  const zx = xy * yz - xz * yy;
  const zy = xz * yx - xx * yz;
  const zz = xx * yy - xy * yx;

  basisToQuat(xx, xy, xz, yx, yy, yz, zx, zy, zz, outUpperQ);
  quatFromAxisX(-hingeSign * bendAngle, outLowerQ);
  return bendAngle;
}

export function createSoldierAnimState(slotIndex = 0) {
  const seed = slotIndex * 1.73 + 0.41;
  return {
    slotIndex,
    seed,
    initialized: false,
    prevX: 0,
    prevY: 0,
    prevZ: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    speed: 0,
    moveWeight: 0,
    stridePhase: seed * 2.1,
    aimYaw: 0,
    bodyYaw: 0,
    aimPitch: 0,
    turnStep: 0,
    turnDir: 1,
    crouch: 0,
    ads: 0,
    airborne: 0,
    wasAirborne: false,
    landSquash: 0,
    recoil: 0,
    recoilVel: 0,
    recoilSide: 1,
    lastShotTick: -100,
    reloadPhase: 0,
    wasReloading: false,
    lastUtilityTick: -100,
    utilityPhase: 1,
    actionBlend: 0,
    flinchTimer: 0,
    flinchDuration: 0.18,
    flinchDirX: 0,
    flinchDirZ: 1,
    flinchStrength: 0,
    wasAlive: true,
    deathT: 1,
    deathDirX: 0,
    deathDirZ: 1,
    deathVariant: slotIndex % 3,
    idleTime: seed * 3.0,
    previewWeapon: -1,
    previewSwitchT: 1,
    pose: createEmptyPose(),
  };
}

export function createEmptyPose() {
  return {
    rootYaw: 0,
    pelvisPos: [0, M.PELVIS_Y, 0],
    pelvisQ: [0, 0, 0, 1],
    spineQ: [0, 0, 0, 1],
    chestQ: [0, 0, 0, 1],
    headQ: [0, 0, 0, 1],
    hipLQ: [0, 0, 0, 1],
    kneeLQ: [0, 0, 0, 1],
    ankleLQ: [0, 0, 0, 1],
    hipRQ: [0, 0, 0, 1],
    kneeRQ: [0, 0, 0, 1],
    ankleRQ: [0, 0, 0, 1],
    shoulderLQ: [0, 0, 0, 1],
    elbowLQ: [0, 0, 0, 1],
    wristLQ: [0, 0, 0, 1],
    shoulderRQ: [0, 0, 0, 1],
    elbowRQ: [0, 0, 0, 1],
    wristRQ: [0, 0, 0, 1],
    weaponPos: [0.11, 0.09, -0.26],
    weaponQ: [0, 0, 0, 1],
    leftWeaponPos: [-0.18, 0.08, -0.36],
    leftWeaponQ: [0, 0, 0, 1],
    footLWorld: [-M.HIP_X, M.ANKLE_Y, 0],
    footRWorld: [M.HIP_X, M.ANKLE_Y, 0],
    kneeBendL: 0,
    kneeBendR: 0,
    weaponVisible: true,
    hitFlash: false,
    firingSide: 1,
  };
}

export function triggerAnimHitFlinch(state, hitCode = 1, shotDirX = 0, shotDirZ = 0) {
  const strong = hitCode === 2 || hitCode === 4;
  state.flinchDuration = strong ? 0.24 : 0.17;
  state.flinchTimer = state.flinchDuration;
  state.flinchStrength = strong ? 1.0 : 0.65;
  const len = Math.hypot(shotDirX, shotDirZ);
  if (len > 0.01) {
    state.flinchDirX = shotDirX / len;
    state.flinchDirZ = shotDirZ / len;
    state.deathDirX = state.flinchDirX;
    state.deathDirZ = state.flinchDirZ;
  } else {
    state.flinchDirX = Math.sin(state.bodyYaw);
    state.flinchDirZ = -Math.cos(state.bodyYaw);
  }
}

// Reusable scratch buffers to keep per-frame allocations at zero.
const _qTmp1 = [0, 0, 0, 1];
const _qTmp2 = [0, 0, 0, 1];
const _qPelvisInv = [0, 0, 0, 1];
const _qFootTarget = [0, 0, 0, 1];
const _vTmp1 = [0, 0, 0];
const _vTmp2 = [0, 0, 0];
const _hipLocal = [0, 0, 0];
const _ankleLocal = [0, 0, 0];
const _poleLocal = [0, 0, 0];
const _shLocal = [0, 0, 0];
const _handTarget = [0, 0, 0];
const _armPole = [0, 0, 0];

function solveLegInRoot(pelvisPos, pelvisQ, hipSide, footRootPos, footPitch, footYaw, outHipQ, outKneeQ, outAnkleQ) {
  quatConjugate(pelvisQ, _qPelvisInv);

  // Convert footRootPos from root space to pelvis-local space
  _vTmp1[0] = footRootPos[0] - pelvisPos[0];
  _vTmp1[1] = footRootPos[1] - pelvisPos[1];
  _vTmp1[2] = footRootPos[2] - pelvisPos[2];
  applyQuatToVec(_qPelvisInv, _vTmp1, _ankleLocal);

  // Hip origin in pelvis space
  _hipLocal[0] = hipSide * M.HIP_X;
  _hipLocal[1] = 0;
  _hipLocal[2] = 0;

  // Knee pole points forward (-Z) and very slightly outward (natural athletic knee tracking)
  _vTmp2[0] = hipSide * 0.16;
  _vTmp2[1] = 0.06;
  _vTmp2[2] = -1.0;
  applyQuatToVec(_qPelvisInv, _vTmp2, _poleLocal);

  const bend = solveTwoBoneIK(_hipLocal, _ankleLocal, _poleLocal, M.THIGH_LEN, M.SHIN_LEN, 1, outHipQ, outKneeQ);

  // Keep boot aligned cleanly with ground/stride pitch in root space:
  // ankleLocalQ = conj(pelvisQ * hipQ * kneeQ) * footTargetRootQ
  quatMultiply(pelvisQ, outHipQ, _qTmp1);
  quatMultiply(_qTmp1, outKneeQ, _qTmp2);
  quatConjugate(_qTmp2, _qTmp1);
  quatFromEulerYXZ(footPitch, footYaw, 0, _qFootTarget);
  quatMultiply(_qTmp1, _qFootTarget, outAnkleQ);

  return bend;
}

function solveArmInChest(side, targetChestPos, poleChestDir, outShoulderQ, outElbowQ, outWristQ) {
  _shLocal[0] = side * M.SHOULDER_X;
  _shLocal[1] = M.SHOULDER_Y;
  _shLocal[2] = M.SHOULDER_Z;
  solveTwoBoneIK(_shLocal, targetChestPos, poleChestDir, M.UPPER_ARM_LEN, M.FOREARM_LEN, -1, outShoulderQ, outElbowQ);
  // Slight organic inward wrist alignment so palms wrap grips cleanly
  quatFromEulerYXZ(0.18, side * -0.22, side * 0.14, outWristQ);
}

// Weapon pose library in CHEST-local space (CHEST origin = world y 1.175m).
function computeWeaponAndArms(pose, {
  weaponId,
  ads,
  moveWeight,
  speedNorm,
  stridePhase,
  breath,
  recoil,
  recoilSide,
  reloading,
  reloadPhase,
  utilityPhase,
  actionBlend,
  preview,
  previewSwitchT,
  aimPitch,
}) {
  const isDual = weaponId === 0;
  const isSniper = weaponId === 3;
  const isPistol = weaponId === 4 || weaponId === 5;
  const isKnife = weaponId === 6;
  const isThrowable = weaponId >= 7;

  const runSwing = Math.sin(stridePhase) * moveWeight * speedNorm;
  const runBob = 0.5 * (1 + Math.cos(stridePhase * 2)) * moveWeight * speedNorm;
  const adsStabilize = 1 - ads * 0.65;
  const switchDip = previewSwitchT < 1 ? Math.sin(previewSwitchT * Math.PI) : 0;

  // Bomb planting / defusing overrides arm posture cleanly
  if (actionBlend > 0.02) {
    const workWave = Math.sin(stridePhase * 1.4 + breath * 4.5);
    const workWave2 = Math.cos(stridePhase * 1.8 + breath * 5.2);
    pose.weaponVisible = actionBlend < 0.45;
    _handTarget[0] = -0.075 + workWave * 0.032;
    _handTarget[1] = -0.145 + workWave2 * 0.022;
    _handTarget[2] = -0.345 + workWave * 0.018;
    _armPole[0] = -0.68; _armPole[1] = -0.22; _armPole[2] = 0.62;
    solveArmInChest(-1, _handTarget, _armPole, pose.shoulderLQ, pose.elbowLQ, pose.wristLQ);

    _handTarget[0] = 0.085 - workWave2 * 0.032;
    _handTarget[1] = -0.150 - workWave * 0.022;
    _handTarget[2] = -0.335 - workWave2 * 0.018;
    _armPole[0] = 0.68; _armPole[1] = -0.22; _armPole[2] = 0.62;
    solveArmInChest(1, _handTarget, _armPole, pose.shoulderRQ, pose.elbowRQ, pose.wristRQ);
    return;
  }

  pose.weaponVisible = true;

  if (isDual) {
    // Akimbo Dual SMGs: slightly asymmetric combat ready stance, alternating recoil kick
    const kickR = recoilSide > 0 ? recoil : 0;
    const kickL = recoilSide < 0 ? recoil : 0;
    const readyX = lerp(0.175, 0.135, ads);
    const readyY = lerp(0.062, 0.115, ads) + breath * 0.012 - runBob * 0.018 - switchDip * 0.08;
    const readyZ = lerp(-0.345, -0.385, ads);

    pose.weaponPos[0] = readyX + runSwing * 0.014;
    pose.weaponPos[1] = readyY + kickR * 0.022;
    pose.weaponPos[2] = readyZ + kickR * 0.065;
    quatFromEulerYXZ(kickR * 0.24 - switchDip * 0.35 + (reloading ? 0.35 : 0), 0.05 * (1 - ads), -0.06 - (reloading ? 0.3 : 0), pose.weaponQ);

    pose.leftWeaponPos[0] = -readyX + runSwing * 0.014;
    pose.leftWeaponPos[1] = readyY + 0.012 + kickL * 0.022;
    pose.leftWeaponPos[2] = readyZ - 0.025 + kickL * 0.065;
    quatFromEulerYXZ(kickL * 0.24 - switchDip * 0.35 + (reloading ? 0.35 : 0), -0.07 * (1 - ads), 0.06 + (reloading ? 0.3 : 0), pose.leftWeaponQ);

    // Reload dip for dual SMGs
    if (reloading) {
      const dip = Math.sin(reloadPhase * Math.PI);
      pose.weaponPos[1] -= dip * 0.14;
      pose.leftWeaponPos[1] -= dip * 0.14;
      pose.weaponPos[2] += dip * 0.08;
      pose.leftWeaponPos[2] += dip * 0.08;
    }

    _armPole[0] = 0.72; _armPole[1] = -0.35; _armPole[2] = 0.60;
    solveArmInChest(1, pose.weaponPos, _armPole, pose.shoulderRQ, pose.elbowRQ, pose.wristRQ);
    _armPole[0] = -0.72; _armPole[1] = -0.35; _armPole[2] = 0.60;
    solveArmInChest(-1, pose.leftWeaponPos, _armPole, pose.shoulderLQ, pose.elbowLQ, pose.wristLQ);
    return;
  }

  if (isKnife) {
    const slash = utilityPhase < 1 ? Math.sin(utilityPhase * Math.PI) : 0;
    const sweep = utilityPhase < 1 ? Math.cos(utilityPhase * Math.PI) : 1;
    pose.weaponPos[0] = 0.215 - slash * 0.28 + runSwing * 0.03;
    pose.weaponPos[1] = 0.035 + slash * 0.08 + breath * 0.012 - runBob * 0.02;
    pose.weaponPos[2] = -0.29 - slash * 0.16 + sweep * 0.04;
    quatFromEulerYXZ(-0.22 - slash * 0.75, 0.25 + slash * 0.85, -0.35 + slash * 0.9, pose.weaponQ);

    _armPole[0] = 0.74; _armPole[1] = -0.35; _armPole[2] = 0.56;
    solveArmInChest(1, pose.weaponPos, _armPole, pose.shoulderRQ, pose.elbowRQ, pose.wristRQ);

    // Free off-hand swings naturally in counter-phase during sprinting / knife guard
    _handTarget[0] = -0.21 - runSwing * 0.02;
    _handTarget[1] = 0.035 + breath * 0.012 + Math.abs(runSwing) * 0.03;
    _handTarget[2] = -0.22 - runSwing * 0.14 + slash * 0.09;
    _armPole[0] = -0.74; _armPole[1] = -0.32; _armPole[2] = 0.58;
    solveArmInChest(-1, _handTarget, _armPole, pose.shoulderLQ, pose.elbowLQ, pose.wristLQ);
    return;
  }

  if (isThrowable) {
    let tx = 0.195, ty = 0.095 + breath * 0.012, tz = -0.265;
    let lx = -0.185, ly = 0.075 + breath * 0.01, lz = -0.26;
    if (utilityPhase < 1) {
      if (utilityPhase < 0.35) {
        // Windup overhead behind shoulder
        const k = utilityPhase / 0.35;
        const e = k * k * (3 - 2 * k);
        tx = lerp(0.195, 0.235, e);
        ty = lerp(0.095, 0.345, e);
        tz = lerp(-0.265, 0.06, e);
        lx = lerp(-0.185, -0.12, e);
        ly = lerp(0.075, 0.16, e);
        lz = lerp(-0.26, -0.38, e);
      } else {
        // Whip forward follow-through
        const k = (utilityPhase - 0.35) / 0.65;
        const whip = Math.sin(Math.min(1, k * 1.45) * Math.PI * 0.5);
        const relax = Math.max(0, (k - 0.55) / 0.45);
        tx = lerp(0.235, 0.08, whip) + relax * 0.11;
        ty = lerp(0.345, 0.15, whip) - relax * 0.06;
        tz = lerp(0.06, -0.44, whip) + relax * 0.17;
        lx = lerp(-0.12, -0.22, whip);
        ly = lerp(0.16, 0.02, whip);
        lz = lerp(-0.38, -0.16, whip);
      }
    } else {
      tx += runSwing * 0.025;
      ty -= runBob * 0.022;
      lz -= runSwing * 0.10;
    }
    pose.weaponPos[0] = tx;
    pose.weaponPos[1] = ty;
    pose.weaponPos[2] = tz;
    quatFromEulerYXZ(0.15, 0.2, -0.1, pose.weaponQ);

    _armPole[0] = 0.72; _armPole[1] = -0.25; _armPole[2] = 0.62;
    solveArmInChest(1, pose.weaponPos, _armPole, pose.shoulderRQ, pose.elbowRQ, pose.wristRQ);
    _handTarget[0] = lx; _handTarget[1] = ly; _handTarget[2] = lz;
    _armPole[0] = -0.70; _armPole[1] = -0.35; _armPole[2] = 0.62;
    solveArmInChest(-1, _handTarget, _armPole, pose.shoulderLQ, pose.elbowLQ, pose.wristLQ);
    return;
  }

  if (isPistol) {
    // Two-handed tactical Weaver / isosceles grip
    const px = lerp(0.075, 0.035, ads) + runSwing * 0.018 * adsStabilize;
    const py = lerp(0.105, 0.165, ads) + breath * 0.011 * adsStabilize - runBob * 0.016 * adsStabilize + recoil * 0.025;
    const pz = lerp(-0.395, -0.415, ads) + recoil * 0.055;
    let pitch = recoil * 0.28 + (reloading ? 0.32 * Math.sin(reloadPhase * Math.PI) : 0);
    let yaw = 0.08 * (1 - ads);
    let roll = reloading ? 0.35 * Math.sin(reloadPhase * Math.PI) : -0.06;

    pose.weaponPos[0] = px;
    pose.weaponPos[1] = py;
    pose.weaponPos[2] = pz;
    quatFromEulerYXZ(pitch, yaw, roll, pose.weaponQ);

    _armPole[0] = 0.68; _armPole[1] = -0.42; _armPole[2] = 0.60;
    solveArmInChest(1, pose.weaponPos, _armPole, pose.shoulderRQ, pose.elbowRQ, pose.wristRQ);

    // Support hand cups right grip, or drops to vest pouch during reload
    if (reloading) {
      const magArc = Math.sin(reloadPhase * Math.PI);
      _handTarget[0] = lerp(px - 0.025, -0.05, magArc);
      _handTarget[1] = lerp(py - 0.01, -0.06, magArc);
      _handTarget[2] = lerp(pz + 0.01, -0.22, magArc);
    } else {
      _handTarget[0] = px - 0.026;
      _handTarget[1] = py - 0.012;
      _handTarget[2] = pz + 0.012;
    }
    _armPole[0] = -0.68; _armPole[1] = -0.42; _armPole[2] = 0.60;
    solveArmInChest(-1, _handTarget, _armPole, pose.shoulderLQ, pose.elbowLQ, pose.wristLQ);
    return;
  }

  // Rifles (AK-47 / M4A1) & Sniper (AWM)
  const previewRelax = preview ? 1 : 0;
  const runTuck = moveWeight * speedNorm * (1 - ads) * (1 - Math.min(1, recoil * 3));

  const wx = lerp(isSniper ? 0.095 : 0.102, 0.072, ads) + runSwing * 0.016 * adsStabilize - previewRelax * 0.012;
  const wy = lerp(isSniper ? 0.105 : 0.090, 0.142, ads) + breath * 0.011 * adsStabilize
    - runBob * 0.018 * adsStabilize - runTuck * 0.028 - previewRelax * 0.025 - switchDip * 0.055 + recoil * 0.016;
  const wz = lerp(isSniper ? -0.178 : -0.188, -0.168, ads) + recoil * 0.050 - runTuck * 0.012;

  const reloadSin = reloading ? Math.sin(reloadPhase * Math.PI) : 0;
  const wPitch = recoil * (isSniper ? 0.24 : 0.14)
    - previewRelax * 0.10
    - runTuck * 0.10
    - switchDip * 0.26
    + reloadSin * 0.24
    + aimPitch * 0.14;
  // Slightly angled across chest when low-ready/preview/running; crisp straight downrange when firing/ADS
  const wYaw = lerp(previewRelax ? 0.45 : 0.25 + runTuck * 0.22, 0.09, Math.max(ads, Math.min(1, recoil * 2.5)))
    + reloadSin * 0.26;
  const wRoll = lerp(-0.08 - runTuck * 0.12 - previewRelax * 0.12, -0.02, ads) + reloadSin * 0.42;

  pose.weaponPos[0] = wx;
  pose.weaponPos[1] = wy;
  pose.weaponPos[2] = wz;
  quatFromEulerYXZ(wPitch, wYaw, wRoll, pose.weaponQ);

  // Right hand grips pistol grip cleanly
  _armPole[0] = 0.78; _armPole[1] = -0.42; _armPole[2] = 0.46;
  solveArmInChest(1, pose.weaponPos, _armPole, pose.shoulderRQ, pose.elbowRQ, pose.wristRQ);

  // Left hand target: normally locked onto rifle forend/handguard; detaches for authentic mag-swap reload!
  const forendLocal = isSniper ? [-0.014, 0.026, -0.265] : weaponId === 2 ? [-0.012, 0.010, -0.255] : [-0.014, 0.036, -0.245];
  applyQuatToVec(pose.weaponQ, forendLocal, _vTmp1);
  let lx = wx + _vTmp1[0];
  let ly = wy + _vTmp1[1];
  let lz = wz + _vTmp1[2];

  if (reloading) {
    // 4-phase realistic tactical reload: magwell -> vest pouch -> magwell insert -> bolt rack -> handguard
    const magLocal = [0, -0.06, -0.17];
    applyQuatToVec(pose.weaponQ, magLocal, _vTmp2);
    const magX = wx + _vTmp2[0], magY = wy + _vTmp2[1], magZ = wz + _vTmp2[2];
    const pouchX = -0.06, pouchY = -0.08, pouchZ = -0.22;
    const boltLocal = [0.02, 0.07, -0.11];
    applyQuatToVec(pose.weaponQ, boltLocal, _vTmp2);
    const boltX = wx + _vTmp2[0], boltY = wy + _vTmp2[1], boltZ = wz + _vTmp2[2];

    if (reloadPhase < 0.22) {
      const k = reloadPhase / 0.22;
      lx = lerp(lx, magX, k); ly = lerp(ly, magY, k); lz = lerp(lz, magZ, k);
    } else if (reloadPhase < 0.48) {
      const k = (reloadPhase - 0.22) / 0.26;
      lx = lerp(magX, pouchX, k); ly = lerp(magY, pouchY, k); lz = lerp(magZ, pouchZ, k);
    } else if (reloadPhase < 0.72) {
      const k = (reloadPhase - 0.48) / 0.24;
      lx = lerp(pouchX, magX, k); ly = lerp(pouchY, magY, k); lz = lerp(pouchZ, magZ, k);
    } else if (reloadPhase < 0.88) {
      const k = (reloadPhase - 0.72) / 0.16;
      lx = lerp(magX, boltX, k); ly = lerp(magY, boltY, k); lz = lerp(magZ, boltZ, k);
    } else {
      const k = (reloadPhase - 0.88) / 0.12;
      lx = lerp(boltX, lx, k); ly = lerp(boltY, ly, k); lz = lerp(boltZ, lz, k);
    }
  }

  _handTarget[0] = lx; _handTarget[1] = ly; _handTarget[2] = lz;
  _armPole[0] = -0.82; _armPole[1] = -0.58; _armPole[2] = 0.18;
  solveArmInChest(-1, _handTarget, _armPole, pose.shoulderLQ, pose.elbowLQ, pose.wristLQ);
}

// Multi-joint articulated death crumple: knees buckle -> pelvis drops -> torso collapses -> arms splay -> head settles.
function solveDeathPose(state, dtSec) {
  const pose = state.pose;
  state.deathT = Math.min(1, state.deathT + dtSec / 0.56);
  const t = state.deathT;

  // Transform fatal shot direction into body-local space
  const cosB = Math.cos(state.bodyYaw);
  const sinB = Math.sin(state.bodyYaw);
  const impactRight = state.deathDirX * cosB + state.deathDirZ * sinB;
  const impactFwd = state.deathDirX * sinB - state.deathDirZ * cosB;
  const fallBack = impactFwd >= -0.25 ? 1 : -1;
  const sideBias = clamp(impactRight * 0.9 + (state.deathVariant === 1 ? 0.55 : state.deathVariant === 2 ? -0.55 : 0.18), -1, 1);

  // Stage 1: knees buckle (0..0.42), Stage 2: collapse onto ground (0.18..0.84), Stage 3: damped bounce settle (0.74..1)
  const buckle = Math.min(1, t / 0.38);
  const buckleE = buckle * buckle * (3 - 2 * buckle);
  const fall = clamp((t - 0.12) / 0.74, 0, 1);
  const fallE = 1 - Math.pow(1 - fall, 3);
  const settle = t > 0.72 ? Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.065 : 0;

  pose.rootYaw = -state.bodyYaw;
  pose.pelvisPos[0] = sideBias * 0.14 * fallE;
  pose.pelvisPos[1] = lerp(M.PELVIS_Y, 0.145, fallE) + settle * 0.45;
  pose.pelvisPos[2] = fallBack * 0.42 * fallE;

  // Pelvis pitches back (+X leans back/upward-bone toward +Z) or forward (-X) and rolls naturally
  const targetPitch = fallBack > 0 ? 1.44 : -1.46;
  quatFromEulerYXZ(targetPitch * fallE - settle * fallBack, sideBias * 0.34 * fallE, sideBias * 0.48 * fallE, pose.pelvisQ);

  // Spine & chest lag slightly behind pelvis for authentic ragdoll follow-through
  const spineLag = clamp((t - 0.18) / 0.78, 0, 1);
  const spineE = 1 - Math.pow(1 - spineLag, 2.5);
  quatFromEulerYXZ(fallBack * 0.14 * spineE - settle * 0.8, -sideBias * 0.18 * spineE, sideBias * 0.24 * spineE, pose.spineQ);
  quatFromEulerYXZ(fallBack * 0.12 * spineE, -sideBias * 0.14 * spineE, sideBias * 0.16 * spineE, pose.chestQ);

  // Head drops & turns sideways with delayed settle
  const headLag = clamp((t - 0.26) / 0.74, 0, 1);
  const headE = headLag * headLag * (3 - 2 * headLag);
  quatFromEulerYXZ(fallBack * 0.28 * headE - settle * 1.4, sideBias * 0.58 * headE, sideBias * 0.32 * headE, pose.headQ);

  // Legs: buckle first, then splay asymmetrically on pavement
  const kneeL = buckleE * 1.05 - fallE * 0.48;
  const kneeR = buckleE * 0.92 - fallE * 0.22;
  quatFromEulerYXZ(0.28 * buckleE - 0.12 * fallE, 0.12 * fallE, -0.24 * fallE, pose.hipLQ);
  quatFromAxisX(-Math.max(0.18, kneeL), pose.kneeLQ);
  quatFromEulerYXZ(-0.28 * fallE, 0.15 * fallE, 0, pose.ankleLQ);

  quatFromEulerYXZ(0.16 * buckleE + 0.10 * fallE, -0.18 * fallE, 0.30 * fallE, pose.hipRQ);
  quatFromAxisX(-Math.max(0.25, kneeR), pose.kneeRQ);
  quatFromEulerYXZ(-0.35 * fallE, -0.20 * fallE, 0, pose.ankleRQ);
  pose.kneeBendL = Math.max(0.18, kneeL);
  pose.kneeBendR = Math.max(0.25, kneeR);

  // Arms release weapon and splay out organically
  quatFromEulerYXZ(0.32 * (1 - fallE) - 0.18 * fallE, 0.25 * fallE, -0.85 * fallE, pose.shoulderLQ);
  quatFromAxisX(0.42 + 0.38 * fallE, pose.elbowLQ);
  quatIdentity(pose.wristLQ);

  quatFromEulerYXZ(0.40 * (1 - fallE) + 0.12 * fallE, -0.22 * fallE, 0.92 * fallE, pose.shoulderRQ);
  quatFromAxisX(0.55 + 0.25 * fallE, pose.elbowRQ);
  quatIdentity(pose.wristRQ);

  pose.weaponVisible = false;
  pose.hitFlash = false;
  return pose;
}

export function stepSoldierAnim(state, input, dtSec) {
  const dt = clamp(dtSec, 0.001, 0.05);
  const pose = state.pose;
  const {
    x = 0,
    y = 0,
    z = 0,
    yaw = 0,
    pitch = 0,
    alive = true,
    crouch = false,
    reloading = false,
    scoped = false,
    action = false,
    weapon = 2,
    shotTick = -100,
    utilityTick = -100,
    currentTick = 0,
    reloadDurationSec = 2.0,
    preview = false,
  } = input;

  state.idleTime += dt;

  // Handle death animation cleanly
  if (!alive) {
    if (state.wasAlive) {
      state.wasAlive = false;
      state.deathT = 0;
    }
    return solveDeathPose(state, dt);
  }

  // Reset cleanly on respawn or large teleport (round restart / first frame)
  const jumpDist = Math.hypot(x - state.prevX, y - state.prevY, z - state.prevZ);
  if (!state.initialized || !state.wasAlive || jumpDist > 3.5) {
    state.initialized = true;
    state.wasAlive = true;
    state.deathT = 1;
    state.prevX = x;
    state.prevY = y;
    state.prevZ = z;
    state.vx = 0;
    state.vy = 0;
    state.vz = 0;
    state.speed = 0;
    state.moveWeight = 0;
    state.aimYaw = yaw;
    state.bodyYaw = yaw;
    state.aimPitch = pitch;
    state.crouch = crouch ? 1 : 0;
    state.ads = scoped ? 1 : 0;
    state.airborne = 0;
    state.wasAirborne = false;
    state.landSquash = 0;
    state.recoil = 0;
    state.recoilVel = 0;
    state.lastShotTick = shotTick;
    state.lastUtilityTick = utilityTick;
    state.utilityPhase = 1;
    state.flinchTimer = 0;
    state.turnStep = 0;
  }

  // Preview weapon swap settle pulse
  if (preview) {
    if (state.previewWeapon !== weapon) {
      if (state.previewWeapon !== -1) state.previewSwitchT = 0;
      state.previewWeapon = weapon;
    }
    if (state.previewSwitchT < 1) {
      state.previewSwitchT = Math.min(1, state.previewSwitchT + dt / 0.42);
    }
  } else {
    state.previewSwitchT = 1;
  }

  // 1. Smoothed velocity & vertical motion
  const rawVx = (x - state.prevX) / dt;
  const rawVy = (y - state.prevY) / dt;
  const rawVz = (z - state.prevZ) / dt;
  state.prevX = x;
  state.prevY = y;
  state.prevZ = z;

  const clampedVx = clamp(rawVx, -10, 10);
  const clampedVz = clamp(rawVz, -10, 10);
  const rawHorizSpeed = Math.hypot(clampedVx, clampedVz);
  const vRate = rawHorizSpeed < state.speed ? 12 : 10;
  state.vx = damp(state.vx, clampedVx, vRate, dt);
  state.vz = damp(state.vz, clampedVz, vRate, dt);
  state.vy = damp(state.vy, clamp(rawVy, -14, 14), 16, dt);
  state.speed = Math.hypot(state.vx, state.vz);
  const speedNorm = clamp(state.speed / 6.0, 0, 1.15);
  state.moveWeight = damp(state.moveWeight, clamp((state.speed - 0.18) / 1.4, 0, 1), 9, dt);

  // Airborne & landing squash detection (threshold > 2.2 m/s avoids false hops on stairs/slopes)
  const isAirNow = !preview && Math.abs(state.vy) > 2.2;
  const prevAir = state.airborne;
  state.airborne = damp(state.airborne, isAirNow ? 1 : 0, 10, dt);
  if (state.wasAirborne && !isAirNow && prevAir > 0.35 && state.vy <= 0.25) {
    state.landSquash = Math.min(1.0, prevAir);
  }
  state.wasAirborne = isAirNow;
  state.landSquash = Math.max(0, state.landSquash - dt * 4.5);

  // 2. Smooth posture blends
  const targetCrouch = action ? 1 : crouch ? 1 : 0;
  state.crouch = damp(state.crouch, targetCrouch, 11.5, dt);
  state.ads = damp(state.ads, scoped && !reloading && !action ? 1 : 0, 12, dt);
  state.actionBlend = damp(state.actionBlend, action ? 1 : 0, 10, dt);

  // 3. Firing recoil spring, reload progression, utility slash/throw, hit flinch
  if (!preview && shotTick > state.lastShotTick && currentTick - shotTick <= 3) {
    state.lastShotTick = shotTick;
    const kickPower = weapon === 3 ? 1.0 : weapon === 1 ? 0.72 : weapon === 0 ? 0.52 : 0.6;
    state.recoil = Math.min(1.0, state.recoil + kickPower);
    if (weapon === 0) state.recoilSide *= -1;
    else state.recoilSide = 1;
  }
  state.recoil = damp(state.recoil, 0, weapon === 3 ? 7.5 : 16, dt);
  pose.firingSide = state.recoilSide;

  if (reloading) {
    if (!state.wasReloading) state.reloadPhase = 0;
    state.reloadPhase = Math.min(1, state.reloadPhase + dt / Math.max(0.5, reloadDurationSec));
  } else {
    state.reloadPhase = 0;
  }
  state.wasReloading = reloading;

  if (!preview && utilityTick > state.lastUtilityTick && currentTick - utilityTick <= 4) {
    state.lastUtilityTick = utilityTick;
    state.utilityPhase = 0;
  }
  if (state.utilityPhase < 1) {
    state.utilityPhase = Math.min(1, state.utilityPhase + dt / (weapon === 6 ? 0.34 : 0.48));
  }

  if (state.flinchTimer > 0) {
    state.flinchTimer = Math.max(0, state.flinchTimer - dt);
  }
  const flinchNorm = state.flinchTimer > 0 ? Math.sin((state.flinchTimer / state.flinchDuration) * Math.PI * 0.5) * state.flinchStrength : 0;
  pose.hitFlash = state.flinchTimer > state.flinchDuration * 0.45;

  // 4. Upper / Lower body yaw separation + Turn-in-place shuffle
  state.aimYaw = dampAngle(state.aimYaw, yaw, preview ? 10 : 20, dt);
  state.aimPitch = damp(state.aimPitch, clamp(pitch, -1.15, 1.15), 16, dt);

  if (preview) {
    // Heroic angled stance: lower body angled ~20° away from viewer while torso/head face viewer
    state.bodyYaw = dampAngle(state.bodyYaw, state.aimYaw + 0.34, 8, dt);
    state.turnStep = 0;
  } else if (state.speed > 0.45) {
    const moveYaw = Math.atan2(state.vx, -state.vz);
    const relMove = angleDiff(moveYaw, state.aimYaw);
    let desiredBodyYaw;
    if (Math.abs(relMove) <= 1.92) {
      // Forward, diagonal, or strafing: align hips partially with travel vector
      desiredBodyYaw = state.aimYaw + clamp(relMove * 0.65, -0.82, 0.82);
    } else {
      // Backpedaling: mirror travel vector so hips remain forward-facing
      const backRel = angleDiff(moveYaw + Math.PI, state.aimYaw);
      desiredBodyYaw = state.aimYaw + clamp(backRel * 0.55, -0.68, 0.68);
    }
    state.bodyYaw = dampAngle(state.bodyYaw, desiredBodyYaw, 10, dt);
    state.turnStep = damp(state.turnStep, 0, 12, dt);
  } else {
    const yawGap = angleDiff(state.aimYaw, state.bodyYaw);
    if (Math.abs(yawGap) > 0.54 || state.turnStep > 0.05) {
      state.turnDir = yawGap >= 0 ? 1 : -1;
      state.bodyYaw = dampAngle(state.bodyYaw, state.aimYaw, 7.5, dt);
      state.turnStep = Math.abs(angleDiff(state.aimYaw, state.bodyYaw)) > 0.08
        ? Math.min(1, state.turnStep + dt * 5.2)
        : damp(state.turnStep, 0, 12, dt);
    }
  }

  // Local yaw twist from legs (bodyYaw) to upper body (aimYaw); positive aimYaw-bodyYaw turns right (-ry)
  const upperTwist = clamp(-angleDiff(state.aimYaw, state.bodyYaw), -1.15, 1.15);

  // 5. Distance-driven gait phase (1 full TAU cycle = 2 steps: left + right, matching ~2.0m/step audio cadence)
  const strideCycleLen = lerp(3.95, 2.85, state.crouch);
  if (state.moveWeight > 0.01 && state.airborne < 0.5) {
    state.stridePhase = (state.stridePhase + (state.speed * dt / strideCycleLen) * TAU) % TAU;
  }

  // Transform horizontal velocity into bodyYaw local space (root local: +X right, -Z forward)
  const cosB = Math.cos(state.bodyYaw);
  const sinB = Math.sin(state.bodyYaw);
  const vRight = state.vx * cosB + state.vz * sinB;
  const vFwd = state.vx * sinB - state.vz * cosB;
  const vHoriz = Math.hypot(vRight, vFwd);
  const travelX = vHoriz > 0.15 ? vRight / vHoriz : 0;
  const travelZ = vHoriz > 0.15 ? -vFwd / vHoriz : -1;
  const strafeNorm = clamp(vRight / 5.5, -1, 1);

  // 6. Organic breathing, idle weight shift, and micro head scan
  const breath = Math.sin(state.idleTime * 2.15 + state.seed);
  const weightShift = Math.sin(state.idleTime * 0.92 + state.seed * 1.4) * (1 - state.moveWeight) * (1 - state.ads * 0.7);
  const idleScanYaw = (1 - state.moveWeight) * (1 - state.ads) * (1 - state.actionBlend)
    * (Math.sin(state.idleTime * 0.62 + state.seed) * (preview ? 0.16 : 0.11)
      + Math.sin(state.idleTime * 1.41 + state.seed * 2.3) * 0.035);
  const idleScanPitch = preview ? Math.sin(state.idleTime * 0.48 + state.seed) * 0.045 : 0;

  // 7. Pelvis position & orientation (smooth harmonic bounce, grounded crouch, weight shift & landing squash)
  const crouchDrop = state.crouch * 0.345;
  const landDrop = Math.sin(state.landSquash * Math.PI) * 0.085;
  const walkBounce = -0.5 * (1 + Math.cos(state.stridePhase * 2)) * (0.014 + 0.014 * speedNorm) * state.moveWeight * (1 - 0.4 * state.crouch);
  const softKneeDrop = 0.022 + 0.012 * state.ads; // Soft relaxed knees — never locked mannequin-straight!
  const airLift = state.airborne * 0.045;
  const breathHip = breath * 0.004 * (1 - state.moveWeight);

  pose.rootYaw = -state.bodyYaw;
  pose.pelvisPos[0] = Math.cos(state.stridePhase) * 0.020 * state.moveWeight + weightShift * 0.022;
  pose.pelvisPos[1] = M.PELVIS_Y - softKneeDrop - crouchDrop - landDrop + walkBounce + airLift + breathHip;
  pose.pelvisPos[2] = state.crouch * 0.055; // Hips shift slightly back during tactical squat for true center of gravity

  const pelvisTwist = Math.cos(state.stridePhase) * 0.11 * state.moveWeight * (1 - 0.3 * state.crouch);
  const pelvisRoll = -Math.cos(state.stridePhase) * 0.035 * state.moveWeight - weightShift * 0.035;
  const pelvisPitch = -0.04 - state.crouch * 0.14 - speedNorm * 0.06 * state.moveWeight;
  quatFromEulerYXZ(pelvisPitch, pelvisTwist, pelvisRoll, pose.pelvisQ);

  // 8. Grounded Foot Placement & 2-Bone Leg IK
  const strideReach = (0.17 + 0.22 * speedNorm) * (1 - 0.30 * state.crouch) * state.moveWeight;
  const strideLift = (0.052 + 0.066 * speedNorm) * (1 - 0.35 * state.crouch) * state.moveWeight;

  for (let legIdx = 0; legIdx < 2; legIdx++) {
    const side = legIdx === 0 ? -1 : 1;
    const ph = state.stridePhase + (side === 1 ? Math.PI : 0);
    const swing = Math.sin(ph); // >0 = swing in air, <=0 = planted stance
    const sweep = Math.cos(ph);

    // Relaxed athletic combat stance base coordinates (left slightly forward, right braced slightly back)
    const stanceX = side * (M.HIP_X + 0.026 + state.crouch * 0.028);
    const stanceZ = side === -1
      ? -0.065 - state.crouch * 0.055 - (preview ? 0.025 : 0)
      : 0.085 + state.crouch * 0.075 + (preview ? 0.035 : 0);

    // Subtle turn-in-place shuffle lift
    const turnLift = state.turnStep > 0.02 && ((side === 1) === (state.turnDir > 0))
      ? Math.sin(state.turnStep * Math.PI) * 0.045 * (1 - state.moveWeight)
      : 0;

    // Ground-locked foot trajectory when moving
    const strideX = travelX * sweep * strideReach;
    const strideZ = travelZ * sweep * strideReach;
    // Prevent legs crossing during lateral strafing
    const lateralClearance = Math.abs(travelX) * side * 0.032 * state.moveWeight;

    let footX = lerp(stanceX, side * (M.HIP_X + 0.014) + strideX + lateralClearance, state.moveWeight);
    let footZ = lerp(stanceZ, strideZ, state.moveWeight);
    let footY = M.ANKLE_Y + turnLift;
    let footPitch = 0;
    let footYaw = lerp(side === -1 ? 0.14 : -0.22, side === -1 ? 0.05 : -0.05, state.moveWeight);

    // Trailing crouched heel raises slightly like a real tactical kneeling crouch
    if (side === 1 && state.crouch > 0.2 && state.moveWeight < 0.35) {
      const kneelHeel = state.crouch * (1 - state.moveWeight / 0.35);
      footY += kneelHeel * 0.025;
      footPitch -= kneelHeel * 0.32;
    }

    if (swing > 0 && state.moveWeight > 0.02) {
      const liftCurve = Math.pow(swing, 1.55);
      footY += liftCurve * strideLift;
      // Toe pushes off early in swing, lifts slightly before heel strike
      footPitch = lerp(-0.24, 0.14, clamp((1 - sweep) * 0.5, 0, 1)) * state.moveWeight * (1 - 0.3 * state.crouch);
    }

    // Mid-air tuck
    if (state.airborne > 0.01) {
      const airOffsetY = (side === -1 ? 0.16 : 0.08) * state.airborne;
      const airOffsetZ = (side === -1 ? -0.10 : 0.12) * state.airborne;
      footY = lerp(footY, M.ANKLE_Y + airOffsetY, state.airborne);
      footZ = lerp(footZ, airOffsetZ, state.airborne);
      footPitch = lerp(footPitch, -0.25 * state.airborne, state.airborne);
    }

    const outFoot = legIdx === 0 ? pose.footLWorld : pose.footRWorld;
    outFoot[0] = footX;
    outFoot[1] = Math.max(M.ANKLE_Y, footY);
    outFoot[2] = footZ;

    const bend = solveLegInRoot(
      pose.pelvisPos,
      pose.pelvisQ,
      side,
      outFoot,
      footPitch,
      footYaw,
      legIdx === 0 ? pose.hipLQ : pose.hipRQ,
      legIdx === 0 ? pose.kneeLQ : pose.kneeRQ,
      legIdx === 0 ? pose.ankleLQ : pose.ankleRQ,
    );
    if (legIdx === 0) pose.kneeBendL = bend;
    else pose.kneeBendR = bend;
  }

  // 9. Upper Body: Spine + Chest + Head (directional aim pitch, twist compensation, lean, hit flinch, breathing)
  const hitRight = state.flinchDirX * cosB + state.flinchDirZ * sinB;
  const hitFwd = state.flinchDirX * sinB - state.flinchDirZ * cosB;
  const flinchPitch = flinchNorm * (0.20 * clamp(hitFwd + 0.4, -0.6, 1.2));
  const flinchRoll = flinchNorm * (-hitRight * 0.18);
  const flinchYaw = flinchNorm * (-hitRight * 0.24);

  const crouchLean = -state.crouch * 0.18 - state.actionBlend * 0.32;
  const runLean = -speedNorm * 0.13 * state.moveWeight;
  const strafeRoll = -strafeNorm * 0.075 * state.moveWeight;
  const recoilBodyPitch = state.recoil * 0.065;
  const slashTwist = weapon === 6 && state.utilityPhase < 1 ? Math.sin(state.utilityPhase * Math.PI) * 0.38 : 0;
  const throwTwist = weapon >= 7 && state.utilityPhase < 1
    ? (state.utilityPhase < 0.35 ? -0.35 * (state.utilityPhase / 0.35) : 0.32 * Math.sin(((state.utilityPhase - 0.35) / 0.65) * Math.PI))
    : 0;

  // Spine absorbs 40% of aim pitch, 38% of yaw twist, counter-cancels part of pelvis twist
  const spinePitch = state.aimPitch * 0.36 + crouchLean * 0.55 + runLean * 0.55 + flinchPitch * 0.45 + breath * 0.012;
  const spineYaw = upperTwist * 0.38 - pelvisTwist * 0.55 + flinchYaw * 0.4 + (slashTwist + throwTwist) * 0.45;
  const spineRoll = strafeRoll * 0.55 - pelvisRoll * 0.5 + flinchRoll * 0.5;
  quatFromEulerYXZ(spinePitch, spineYaw, spineRoll, pose.spineQ);

  // Chest absorbs 30% of aim pitch, 44% of yaw twist, recoil & breathing expansion
  const chestPitch = state.aimPitch * 0.30 + crouchLean * 0.45 + runLean * 0.45 + recoilBodyPitch + flinchPitch * 0.55 + breath * 0.02;
  const chestYaw = upperTwist * 0.44 - pelvisTwist * 0.35 + flinchYaw * 0.6 + (slashTwist + throwTwist) * 0.55;
  const chestRoll = strafeRoll * 0.45 - pelvisRoll * 0.35 + flinchRoll * 0.5 + state.ads * 0.04;
  quatFromEulerYXZ(chestPitch, chestYaw, chestRoll, pose.chestQ);

  // Head tracks remaining aim pitch & yaw + counter-stabilizes lean + organic idle glance + cheek-weld tilt on ADS
  const headPitch = state.aimPitch * 0.34 - (crouchLean + runLean) * 0.58 - state.actionBlend * 0.32 + flinchPitch * 0.75 + idleScanPitch - breath * 0.014;
  const headYaw = upperTwist * 0.18 + idleScanYaw - (slashTwist + throwTwist) * 0.4;
  const headRoll = -strafeRoll * 0.55 - state.ads * 0.12 - (preview ? 0.04 : 0) + flinchRoll * 0.6;
  quatFromEulerYXZ(headPitch, headYaw, headRoll, pose.headQ);

  // 10. Weapon positioning & 2-Bone Arm IK
  computeWeaponAndArms(pose, {
    weaponId: weapon,
    ads: state.ads,
    moveWeight: state.moveWeight,
    speedNorm,
    stridePhase: state.stridePhase,
    breath,
    recoil: state.recoil,
    recoilSide: state.recoilSide,
    reloading,
    reloadPhase: state.reloadPhase,
    utilityPhase: state.utilityPhase,
    actionBlend: state.actionBlend,
    preview,
    previewSwitchT: state.previewSwitchT,
    aimPitch: state.aimPitch,
  });

  return pose;
}
