// 跑跑卡丁车纯规则、漂移物理、道具效果与圈数/名次计算（与 DOM、渲染与网络解耦）。

import { resetChassis, stepChassis } from './dynamics.js';
import { ASTRA_SPEC, stepSteering, stepDriveSpeed, stepYawRate, applyAstraGrip } from './handling.js';
import { findAttackTarget, hitHazard, isTrap, pickRandomItem, stepIce } from './items.js';
import { rampContact } from './ramps.js';
import { OFF_TRACK_MARGIN_METERS, drivableSurfaceY, drivingHalfWidthMeters, projectToTrack, sampleTrackAt } from './tracks.js';

export { OFF_TRACK_MARGIN_METERS };
// 街机表显比例（1:1 真实园区米制尺度匹配舒适 3D 视流，表显保持经典卡丁车 130~200 km/h 节奏）
export const DISPLAY_KMH_SCALE = 5.6;
export const FINISH_GRACE_MS = 10000;
export const GRAVITY_MS2 = 22.0;
export const DRIFT_GOLD_SEC = 0.95;
export const DRIFT_PURPLE_SEC = 1.6;
export const MIN_BOOST_GAUGE = 0.35;

// 避免累计浮点误差让刚好到达 0.30 / 0.95 秒的漂移少算一档。
export function driftTier(seconds) {
  const elapsed = seconds + 1e-9;
  return elapsed >= DRIFT_PURPLE_SEC ? 3 : elapsed >= DRIFT_GOLD_SEC ? 2 : elapsed >= .30 ? 1 : 0;
}

export const VEHICLE_SPECS = {
  astra: ASTRA_SPEC,
  scooter: {
    id: 'scooter',
    name: '美团电瓶车',
    subtitle: '灵巧敏捷 · 过弯漂移王',
    color: '#ffca18',
    maxSpeedMs: 23.0, // 表显 ~129 km/h
    boostSpeedMs: 31.0, // 表显 ~174 km/h
    accelMs2: 19.5,
    brakeMs2: 26.0,
    reverseMaxMs: 9.0,
    turnRateRad: 1.56,
    driftTurnRateRad: 1.85,
    driftChargePerSec: 0.50,
    boostDurationSec: 1.9,
    stats: { speed: 4, accel: 5, drift: 5 },
  },
  shuttle: {
    id: 'shuttle',
    name: '红色接驳车',
    subtitle: '园区经典 · 稳健强冲刺',
    color: '#d62c28',
    maxSpeedMs: 24.5, // 表显 ~137 km/h
    boostSpeedMs: 32.8, // 表显 ~184 km/h
    accelMs2: 17.5,
    brakeMs2: 24.5,
    reverseMaxMs: 8.5,
    turnRateRad: 1.44,
    driftTurnRateRad: 1.72,
    driftChargePerSec: 0.44,
    boostDurationSec: 2.15,
    stats: { speed: 4, accel: 4, drift: 4 },
  },
  maybach: {
    id: 'maybach',
    name: '迈巴赫',
    subtitle: '黑金双拼 · 极致直线极速',
    color: '#d9c398',
    maxSpeedMs: 26.2, // 表显 ~147 km/h
    boostSpeedMs: 34.8, // 表显 ~195 km/h
    accelMs2: 16.8,
    brakeMs2: 25.0,
    reverseMaxMs: 9.0,
    turnRateRad: 1.38,
    driftTurnRateRad: 1.65,
    driftChargePerSec: 0.41,
    boostDurationSec: 2.0,
    stats: { speed: 5, accel: 4, drift: 4 },
  },
};

export { ITEM_TYPES, applyHitSlow, pickRandomItem } from './items.js';

export function createKartState({ id, name, vehicle = 'shuttle', slotIndex = 0, total = 1, track }) {
  const start = track.startPose(slotIndex, total);
  const kart = {
    id,
    name: String(name || '车手').slice(0, 16),
    vehicle: VEHICLE_SPECS[vehicle] ? vehicle : 'shuttle',
    slotIndex,
    x: start.x,
    y: start.y,
    groundY: start.y,
    prevSurfaceY: start.y,
    z: start.z,
    yaw: start.yaw,
    travelYaw: start.yaw,
    vx: 0,
    vy: 0,
    vz: 0,
    speedMs: 0,
    steer: 0,
    driftDir: 0, // -1 左漂，+1 右漂，0 未漂移
    driftSeconds: 0,
    hopSec: 0,
    airborne: false,
    airTimeSec: 0,
    landingBounceSec: 0,
    boostKickSec: 0,
    visualSlipRad: 0,
    boostGauge: MIN_BOOST_GAUGE, // 0..1，起跑自带一次氮气
    boostRemainingSec: 0,
    miniTurboSec: 0,
    miniTurboPower: 5.4,
    shieldRemainingSec: 0,
    slowRemainingSec: 0,
    ice: null,
    item: null,
    trackIndex: start.index,
    trackS: start.s,
    lateral: start.lateral,
    offTrackMeters: 0,
    touchingWall: false,
    lap: 1,
    checkpointMask: 0, // 三个检查区；内环须依次正向通过实际检查线
    totalProgress: start.s - track.length, // 发车在起点线后方，越线后进入第 1 圈正里程
    passedStart: false,
    finished: false,
    finishRoll: null,
    finishTimeMs: null,
    bestLapMs: null,
    lapStartMs: 0,
    wrongWay: false,
    lastBoostPadId: null,
    boostPadCooldownSec: 0,
  };
  resetChassis(kart);
  return kart;
}

export function resetKartToTrack(kart, track) {
  resetChassis(kart);
  const sp = sampleTrackAt(track, kart.trackS);
  kart.x = sp.x;
  kart.y = sp.y;
  kart.groundY = sp.y;
  kart.prevSurfaceY = sp.y;
  kart.z = sp.z;
  kart.yaw = sp.yaw;
  kart.travelYaw = sp.yaw;
  kart.vx = 0;
  kart.vy = 0;
  kart.vz = 0;
  kart.speedMs = 0;
  kart.steer = 0;
  kart.driftDir = 0;
  kart.driftSeconds = 0;
  kart.hopSec = 0;
  kart.airborne = false;
  kart.airTimeSec = 0;
  kart.landingBounceSec = 0;
  kart.boostKickSec = 0;
  kart.visualSlipRad = 0;
  kart.lateral = 0;
  kart.offTrackMeters = 0;
  kart.touchingWall = false;
  kart.wrongWay = false;
}

export function triggerBoost(kart) {
  if (!(kart.boostGauge >= MIN_BOOST_GAUGE)) return false;
  const spec = VEHICLE_SPECS[kart.vehicle] || VEHICLE_SPECS.shuttle;
  kart.boostGauge = Math.max(0, kart.boostGauge - 0.5);
  kart.boostRemainingSec = Math.max(kart.boostRemainingSec, spec.boostDurationSec);
  kart.boostKickSec = Math.max(kart.boostKickSec || 0, 0.45);
  return true;
}

export function applyItemUse(kart, { isMultiplayer = false, hasOpponents = isMultiplayer, racers = [] } = {}) {
  const item = kart.item;
  if (!item) return null;
  kart.item = null;
  const spec = VEHICLE_SPECS[kart.vehicle] || VEHICLE_SPECS.shuttle;
  if (item === 'nitro') {
    kart.boostRemainingSec = Math.max(kart.boostRemainingSec, spec.boostDurationSec + 0.45);
    kart.boostGauge = Math.min(1, kart.boostGauge + 0.25);
    kart.boostKickSec = Math.max(kart.boostKickSec || 0, 0.50);
    return { type: 'nitro', actorId: kart.id };
  }
  if (item === 'shield') {
    kart.shieldRemainingSec = 5.5;
    kart.slowRemainingSec = 0;
    return { type: 'shield', actorId: kart.id };
  }
  if (isTrap(item)) {
    const backX = kart.x - Math.sin(kart.yaw) * 3.6;
    const backZ = kart.z + Math.cos(kart.yaw) * 3.6;
    return {
      type: item,
      actorId: kart.id,
      x: backX,
      y: kart.groundY,
      z: backZ,
      yaw: kart.yaw,
    };
  }
  const target = hasOpponents && findAttackTarget(item, kart, racers);
  if (!target) {
    kart.boostRemainingSec = Math.max(kart.boostRemainingSec, 1.2);
    return { type: 'nitro', actorId: kart.id, fallback: true };
  }
  return { type: item, actorId: kart.id, targetId: item === 'ice' ? target.id : undefined };
}

export function stopKart(kart) {
  kart.ice = null;
  kart.finishRoll = null;
  resetChassis(kart);
  kart.speedMs = kart.vx = kart.vy = kart.vz = 0;
  kart.steer = kart.driftDir = kart.driftSeconds = kart.visualSlipRad = 0;
  kart.boostRemainingSec = kart.miniTurboSec = kart.boostKickSec = 0;
  kart.airborne = false;
  kart.hopSec = kart.airTimeSec = kart.landingBounceSec = 0;
  kart.y = kart.groundY;
}

export const FINISH_ROLL_MS = 3500;

function beginFinishRoll(kart, track) {
  kart.ice = null;
  const start = sampleTrackAt(track, kart.trackS);
  kart.finishRoll = {
    speedMs: Math.max(0, kart.speedMs), s: kart.trackS, lateral: kart.lateral, ageMs: 0,
    offsetX: kart.x-start.x-start.nx*kart.lateral,
    offsetZ: kart.z-start.z-start.nz*kart.lateral,
  };
  kart.boostRemainingSec = kart.miniTurboSec = kart.boostKickSec = kart.shieldRemainingSec = 0;
  kart.driftDir = kart.driftSeconds = kart.draft = 0;
  kart.airborne = false;
  kart.vy = 0;
}

// 过线后锁定计圈与成绩。对平滑降速曲线积分，沿赛道自动带过弯道，掉帧不改变停车点。
export function advanceFinishRoll(kart, track, raceElapsedMs, campus, dtSec = 0) {
  const roll = kart.finishRoll;
  if (!roll) return;
  const elapsed = raceElapsedMs > 0 ? raceElapsedMs - kart.finishTimeMs : roll.ageMs + dtSec*1000;
  const ageMs = Math.min(FINISH_ROLL_MS, elapsed);
  if (ageMs <= roll.ageMs) return;
  const dt = (ageMs-roll.ageMs)*.001;
  roll.ageMs = ageMs;
  const t = ageMs / FINISH_ROLL_MS;
  const eased = t*t*(3-2*t);
  const distance = roll.speedMs * FINISH_ROLL_MS*.001 * (t - t*t*t + .5*t*t*t*t);
  const sp = sampleTrackAt(track, roll.s + distance);
  const lateralLimit = Math.max(0, sp.halfWidth - 1.2);
  const lane = Math.max(-lateralLimit, Math.min(lateralLimit, roll.lateral));
  const blend = 1-Math.exp(-distance*.19);
  const lateral = roll.lateral + (lane-roll.lateral)*blend;
  const speed = kart.speedMs;
  kart.speedMs = roll.speedMs*(1-eased);
  kart.x = sp.x + sp.nx*lateral + roll.offsetX*(1-blend);
  kart.z = sp.z + sp.nz*lateral + roll.offsetZ*(1-blend);
  const ground = campus?.surface(kart.x,kart.z,sp.y);
  kart.groundY = Number.isFinite(ground) && Math.abs(ground-sp.y)<.85 ? ground : sp.y;
  kart.y += (kart.groundY-kart.y)*-Math.expm1(-dt*18);
  kart.trackS = sp.s;
  kart.trackIndex = sp.index;
  kart.lateral = lateral;
  const turn = Math.atan2(Math.sin(sp.yaw-kart.yaw),Math.cos(sp.yaw-kart.yaw));
  kart.yaw += turn * -Math.expm1(-dt*9);
  kart.travelYaw += Math.atan2(Math.sin(sp.yaw-kart.travelYaw),Math.cos(sp.yaw-kart.travelYaw)) * -Math.expm1(-dt*12);
  kart.visualSlipRad *= Math.exp(-dt*7);
  kart.steer *= Math.exp(-dt*7);
  kart.yawRate = sp.curvature * kart.speedMs;
  kart.vx = sp.tx*kart.speedMs;
  kart.vz = sp.tz*kart.speedMs;
  stepChassis(kart, speed, sp.halfWidth, Math.min(.05,dt));
  if (t === 1) kart.finishRoll = null;
}

// 用实际行驶线段与检查线的交点判定，借道贴弯仍有效，隔街投影或倒车无效。
function crossesGateForward(track, gate, prevX, prevZ, kart) {
  const before = (prevX - gate.x) * gate.tx + (prevZ - gate.z) * gate.tz;
  const after = (kart.x - gate.x) * gate.tx + (kart.z - gate.z) * gate.tz;
  if (before >= 0 || after < 0) return false;
  const t = -before / (after - before);
  const x = prevX + (kart.x - prevX) * t;
  const z = prevZ + (kart.z - prevZ) * t;
  const lateral = (x - gate.x) * gate.nx + (z - gate.z) * gate.nz;
  return Math.abs(lateral) <= drivingHalfWidthMeters(track, gate) + 1e-9;
}

// 沿本帧位移扫过路肩，返回第一次触墙前能走的比例。桥栏和水边也使用同一地形查询。
function clearTravelFraction(x, z, dx, dz, blockedAt) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.4));
  for (let i = 1; i <= steps; i++) {
    let blocked = i / steps;
    if (!blockedAt(x + dx * blocked, z + dz * blocked)) continue;
    let clear = (i - 1) / steps;
    for (let j = 0; j < 7; j++) {
      const mid = (clear + blocked) / 2;
      if (blockedAt(x + dx * mid, z + dz * mid)) blocked = mid;
      else clear = mid;
    }
    return clear;
  }
  return 1;
}

// 从入射方向向两侧探测墙面切线，取能保留最多速度的一侧。正撞和死角的剩余速度为零。
function slideAlongBoundary(kart, remainingSec, blockedAt) {
  const speed = Math.hypot(kart.vx, kart.vz);
  if (speed === 0) return;
  const ux = kart.vx / speed, uz = kart.vz / speed;
  // 低速贴墙时按真实步长探测，避免在墙角越过很短的可行切线。
  const probe = Math.max(0.005, speed * remainingSec);
  let slideVx = 0, slideVz = 0, bestAngle = Math.PI / 2;
  for (const side of [-1, 1]) {
    const tx = -side * uz, tz = side * ux;
    if (blockedAt(kart.x + tx * probe, kart.z + tz * probe)) continue;
    let blocked = 0, clear = Math.PI / 2;
    for (let i = 0; i < 7; i++) {
      const angle = (clear + blocked) / 2;
      const along = probe * Math.cos(angle), across = probe * Math.sin(angle);
      if (blockedAt(kart.x + ux * along + tx * across, kart.z + uz * along + tz * across)) blocked = angle;
      else clear = angle;
    }
    if (clear >= bestAngle) continue;
    bestAngle = clear;
    const cos = Math.cos(clear), sin = Math.sin(clear);
    slideVx = (ux * cos + tx * sin) * speed * cos;
    slideVz = (uz * cos + tz * sin) * speed * cos;
  }
  const dx = slideVx * remainingSec, dz = slideVz * remainingSec;
  const fraction = clearTravelFraction(kart.x, kart.z, dx, dz, blockedAt);
  kart.x += dx * fraction;
  kart.z += dz * fraction;
  kart.vx = fraction === 1 ? slideVx : 0;
  kart.vz = fraction === 1 ? slideVz : 0;
}

export function stepKartPhysics(
  kart,
  input,
  dtSec,
  track,
  { campus = null, raceElapsedMs = 0, itemBoxCooldowns = null, hazards = null, isMultiplayer = false,
    hasOpponents = isMultiplayer, remoteRacers, racers = remoteRacers, chasing = false, boxRespawnMs = 9500, rng = Math.random } = {},
) {
  if (kart.finished) {
    advanceFinishRoll(kart, track, raceElapsedMs, campus, dtSec);
    return [];
  }
  const dt = Math.min(0.05, Math.max(0.001, dtSec));
  const spec = VEHICLE_SPECS[kart.vehicle] || VEHICLE_SPECS.shuttle;
  const events = [];
  const previousSpeed = kart.speedMs;

  if (kart.boostRemainingSec > 0) kart.boostRemainingSec = Math.max(0, kart.boostRemainingSec - dt);
  if (kart.miniTurboSec > 0) kart.miniTurboSec = Math.max(0, kart.miniTurboSec - dt);
  if (kart.hopSec > 0) kart.hopSec = Math.max(0, kart.hopSec - dt);
  if (kart.landingBounceSec > 0) kart.landingBounceSec = Math.max(0, kart.landingBounceSec - dt);
  if (kart.boostKickSec > 0) kart.boostKickSec = Math.max(0, kart.boostKickSec - dt);
  if (kart.shieldRemainingSec > 0) kart.shieldRemainingSec = Math.max(0, kart.shieldRemainingSec - dt);
  if (kart.slowRemainingSec > 0) kart.slowRemainingSec = Math.max(0, kart.slowRemainingSec - dt);
  if (kart.boostPadCooldownSec > 0) kart.boostPadCooldownSec = Math.max(0, kart.boostPadCooldownSec - dt);

  const throttle = Math.max(-1, Math.min(1, Number(input.throttle) || 0));
  const steerInput = Math.max(-1, Math.min(1, Number(input.steer) || 0));
  const driftHeld = Boolean(input.drift);

  if (input.boost && triggerBoost(kart)) {
    events.push({ type: 'boost' });
  }
  if (input.useItem && kart.item) {
    const used = applyItemUse(kart, { hasOpponents, racers });
    if (used) events.push({ type: 'item-used', payload: used });
  }
  if (kart.ice) {
    const hit = stepIce(kart, dt);
    if (hit) events.push(hit);
  }
  if (input.reset) {
    resetKartToTrack(kart, track);
    events.push({ type: 'reset' });
    return events;
  }

  const correcting = stepSteering(kart, steerInput, dt);

  // 跑跑卡丁车漂移状态机（贴地顺滑横移入弯 + 蓝/橙两段可控小喷，起漂不跳离地面）
  const canDrift = driftHeld && kart.speedMs > 9.5 && (!kart.airborne || kart.driftDir !== 0);
  if (canDrift) {
    if (kart.driftDir === 0 && Math.abs(steerInput) > 0.15) {
      kart.driftDir = steerInput > 0 ? 1 : -1;
      kart.driftSeconds = 0;
      kart.hopSec = 0;
      events.push({ type: 'drift-start', dir: kart.driftDir });
    }
    if (kart.driftDir !== 0 && !kart.airborne) {
      kart.driftSeconds += dt;
      kart.boostGauge = Math.min(1, kart.boostGauge + spec.driftChargePerSec * dt);
    }
  } else {
    // 结束漂移：达到阈值立刻触发蓝喷 / 橙色超级小喷（由加减速曲线平滑拉升，避免单帧跳表）
    const tier = driftTier(kart.driftSeconds);
    if (kart.driftDir !== 0 && tier) {
      const superDrift = tier >= 2;
      kart.miniTurboSec = Math.max(kart.miniTurboSec, tier === 3 ? 1.48 : superDrift ? 1.12 : 0.78);
      kart.miniTurboPower = tier === 3 ? 10.4 : superDrift ? 8.0 : 5.8;
      kart.boostGauge = Math.min(1, kart.boostGauge + (superDrift ? 0.22 : 0.10));
      kart.boostKickSec = Math.max(kart.boostKickSec || 0, superDrift ? 0.36 : 0.24);
      events.push({ type: 'mini-turbo', superDrift, tier });
    }
    kart.driftDir = 0;
    kart.driftSeconds = 0;
  }
  // 流畅高速过弯（即使未按漂移）也缓慢积气，新手同样能畅快放氮气
  if (!kart.airborne && kart.driftDir === 0 && kart.speedMs > 15 && Math.abs(kart.steer) > 0.35) {
    kart.boostGauge = Math.min(1, kart.boostGauge + 0.065 * dt);
  }

  // 速度上限计算
  const isBoosting = kart.boostRemainingSec > 0;
  const isMiniTurbo = kart.miniTurboSec > 0;
  const isSlowed = kart.slowRemainingSec > 0;
  let targetMax = spec.maxSpeedMs + 2.4 * kart.draft;
  if (kart.draft > .5) kart.boostGauge = Math.min(1, kart.boostGauge + .085 * dt * kart.draft);
  if (isBoosting) targetMax = spec.boostSpeedMs;
  else if (isMiniTurbo) targetMax = spec.maxSpeedMs + (kart.miniTurboPower || 5.4);
  if (kart.driftDir !== 0 && !isBoosting) targetMax *= 0.94;
  if (!kart.airborne) targetMax *= 1 - 0.45 * Math.min(1, kart.offTrackMeters / OFF_TRACK_MARGIN_METERS);
  if (isSlowed) targetMax *= 0.62;

  stepDriveSpeed(kart, spec, throttle, targetMax, dt, isBoosting, isMiniTurbo);

  stepYawRate(kart, spec, throttle, correcting, dt);
  kart.yaw += (kart.yawRate + kart.impactYawRate) * dt;
  kart.impactYawRate *= Math.exp(-dt * 8);
  kart.impactSec = Math.max(0, kart.impactSec - dt);

  // 视觉侧滑角（镜头跟随行驶速度方向，车尾在画面前帅气摆出，爽感强且不晕镜头）
  const targetSlip = kart.driftDir * (0.21 + Math.min(0.12, kart.driftSeconds * 0.14) + 0.10 * kart.steer * kart.driftDir);
  kart.visualSlipRad += (targetSlip - kart.visualSlipRad) * -Math.expm1(-dt * (kart.driftDir ? 10 : 14));

  // 速度矢量（漂移时保留顺滑横向滑移，非漂移时迅速抓地贴地）
  const fx = Math.sin(kart.yaw);
  const fz = -Math.cos(kart.yaw);
  const traction = 1 - .8 * kart.impactSec/.26;
  if (kart.vehicle === 'astra') {
    const damping = track.id === 'inner' ? .91 : 1;
    applyAstraGrip(kart, fx, fz, throttle, dt, damping * traction, isMiniTurbo);
  } else {
    const desiredVx = fx * kart.speedMs;
    const desiredVz = fz * kart.speedMs;
    const grip = kart.driftDir ? 4.1 + 2 * Math.max(0, -kart.steer * kart.driftDir)
      : isMiniTurbo ? 15 : 13;
    const response = -Math.expm1(-dt * (kart.airborne ? 2.2 : grip * traction));
    kart.vx += (desiredVx - kart.vx) * response;
    kart.vz += (desiredVz - kart.vz) * response;
  }

  const prevX = kart.x, prevZ = kart.z, prevS = kart.trackS;
  let dx = kart.vx * dt, dz = kart.vz * dt;
  kart.x += dx;
  kart.z += dz;
  let proj = projectToTrack(track, kart.x, kart.z, kart.trackIndex);
  const refGroundY = Number.isFinite(kart.groundY) ? kart.groundY : kart.y;
  kart.touchingWall = false;

  const excess = Math.abs(proj.lateral) - drivingHalfWidthMeters(track, proj.sample);
  if (excess > 1e-9) {
    const edge = track.samples[proj.index], side = Math.sign(proj.lateral);
    const nx = edge.nx * side, nz = edge.nz * side;
    const distance = Math.hypot(dx, dz);
    const normalStep = dx * nx + dz * nz;
    const tangentStep = dx * edge.tx + dz * edge.tz;
    // 路宽在弯道会变化。修正只能消耗本帧的行程，不能把车吸回另一段路。
    const allowedNormal = Math.min(normalStep, Math.max(-Math.min(distance, 10 * dt), normalStep - excess));
    const tangentBudget = Math.sqrt(Math.max(0, distance * distance - allowedNormal * allowedNormal));
    const allowedTangent = Math.sign(tangentStep) * Math.min(Math.abs(tangentStep), tangentBudget);
    dx = allowedNormal * nx + allowedTangent * edge.tx;
    dz = allowedNormal * nz + allowedTangent * edge.tz;
    kart.x = prevX + dx;
    kart.z = prevZ + dz;
    const outwardSpeed = Math.max(0, kart.vx * nx + kart.vz * nz);
    kart.vx -= outwardSpeed * nx;
    kart.vz -= outwardSpeed * nz;
    kart.touchingWall = outwardSpeed > 1e-6;
    proj = projectToTrack(track, kart.x, kart.z, proj.index);
  }

  // 只在可能碰到路肩时扫过这一帧的行驶线段。遇阻先开到接触点，剩余时间沿边滑动。
  if (campus && Math.abs(proj.lateral) + Math.hypot(dx, dz) >= proj.sample.halfWidth - 0.35) {
    const blockedAt = (x, z, checkTrackEdge = false) => {
      const p = projectToTrack(track, x, z, proj.index);
      const offset = Math.abs(p.lateral);
      if (checkTrackEdge && offset > drivingHalfWidthMeters(track, p.sample) + 1e-9) return true;
      return offset >= p.sample.halfWidth - 0.35 && drivableSurfaceY(campus, x, z, refGroundY) === null;
    };
    const fraction = clearTravelFraction(prevX, prevZ, dx, dz, blockedAt);
    if (fraction < 1) {
      kart.touchingWall = true;
      kart.x = prevX + dx * fraction;
      kart.z = prevZ + dz * fraction;
      const remainingSec = dt * (1 - fraction);
      if (fraction === 0 && blockedAt(prevX, prevZ)) {
        // 初始点本已在障碍内时，只接受玩家实际驶出的路径。
        kart.vx = kart.vz = 0;
      } else {
        slideAlongBoundary(kart, remainingSec, (x, z) => blockedAt(x, z, true));
      }
      proj = projectToTrack(track, kart.x, kart.z, kart.trackIndex);
    }
  }
  if (kart.touchingWall) {
    const friction = Math.exp(-1.2 * dt);
    kart.vx *= friction;
    kart.vz *= friction;
    kart.speedMs = Math.sign(kart.speedMs) * Math.hypot(kart.vx, kart.vz);
    events.push({ type: 'wall-scrape' });
  }

  kart.trackIndex = proj.index;
  kart.trackS = proj.s;
  kart.lateral = proj.lateral;
  const roadHalf = Math.max(1.8, proj.sample.halfWidth);
  kart.offTrackMeters = Math.max(0, Math.abs(kart.lateral) - roadHalf);
  let surfaceY = proj.sample.y;
  if (campus) {
    if (Math.abs(kart.lateral) >= roadHalf - 0.35) {
      surfaceY = drivableSurfaceY(campus, kart.x, kart.z, refGroundY) ?? refGroundY;
    } else {
      const y = campus.surface(kart.x, kart.z, surfaceY);
      if (y !== null && Math.abs(y - surfaceY) < 1.0) surfaceY = y;
    }
  }
  const ramp = rampContact(track.ramps, kart, prevX, prevZ);
  const roadY = surfaceY;
  surfaceY += ramp?.height ?? 0;
  kart.groundY = surfaceY;

  // 平滑记录实际行进航向供追尾镜头使用（漂移甩尾不晃地平线）
  const horizSpeed = Math.hypot(kart.vx, kart.vz);
  const desiredTravelYaw = horizSpeed > 3.0 && kart.speedMs > 0.5 ? Math.atan2(kart.vx, -kart.vz) : kart.yaw;
  const dTravel = Math.atan2(Math.sin(desiredTravelYaw - kart.travelYaw), Math.cos(desiredTravelYaw - kart.travelYaw));
  kart.travelYaw += dTravel * -Math.expm1(-dt * 12);

  // 真实垂直起飞 / 重力抛物线 / 桥顶飞跃 / 落地缓冲与落地小喷
  const prevSurf = Number.isFinite(kart.prevSurfaceY) ? kart.prevSurfaceY : surfaceY;
  const slopeVy = Math.max(-10, Math.min(10, (surfaceY - prevSurf) / dt));
  if (kart.airborne) {
    kart.y += kart.vy * dt - .5 * GRAVITY_MS2 * dt * dt;
    kart.vy -= GRAVITY_MS2 * dt;
    kart.airTimeSec = (kart.airTimeSec || 0) + dt;
    if (kart.y <= surfaceY) {
      const landedAirTime = kart.airTimeSec;
      kart.y = surfaceY;
      kart.vy = 0;
      kart.airborne = false;
      kart.airTimeSec = 0;
      kart.landingBounceSec = Math.min(0.28, 0.12 + landedAirTime * 0.18);
      events.push({ type: 'land', airTime: landedAirTime });
      if (landedAirTime >= 0.52) {
        kart.miniTurboSec = Math.max(kart.miniTurboSec, 0.85);
        kart.miniTurboPower = Math.max(kart.miniTurboPower || 5.4, 6.4);
        kart.boostGauge = Math.min(1, kart.boostGauge + 0.15);
        kart.boostKickSec = Math.max(kart.boostKickSec || 0, 0.28);
        events.push({ type: 'landing-boost', airTime: landedAirTime });
      }
    }
  } else if (ramp) {
    kart.y = surfaceY;
    if (ramp.power) {
      kart.y = roadY + ramp.rise;
      kart.vy = ramp.power;
      kart.airborne = true;
      kart.airTimeSec = 0;
      events.push({ type: 'takeoff', power: kart.vy, ramp: true });
    }
  } else {
    // 高速冲过桥顶/坡顶自然腾空起飞
    if (kart.speedMs > 17 && (kart.y - surfaceY) > .16 && slopeVy < -2.2 &&
        kart.boostPadCooldownSec <= 0 && !track.boostPads.some(p => Math.hypot(kart.x-p.x,kart.z-p.z) <= p.radius)) {
      kart.airborne = true;
      kart.vy = Math.max(2.2, Math.min(5.6, -slopeVy * 0.65));
      kart.airTimeSec = 0;
      events.push({ type: 'takeoff', power: kart.vy, crest: true });
    } else {
      kart.y += (surfaceY - kart.y) * (kart.boostPadCooldownSec > 0 ? 1 : Math.min(1, dt * 14));
      kart.vy = 0;
    }
  }
  kart.prevSurfaceY = surfaceY;

  // 直道轻柔姿态稳态（未打方向、未漂移且在赛道内且偏差 <16° 时轻微回正，开直道稳如铁轨）
  if (Math.abs(steerInput) < 0.05 && kart.driftDir === 0 && kart.speedMs > 9 && kart.offTrackMeters < 0.6) {
    const alignDelta = Math.atan2(Math.sin(proj.sample.yaw - kart.yaw), Math.cos(proj.sample.yaw - kart.yaw));
    if (Math.abs(alignDelta) < 0.28) {
      kart.yaw += alignDelta * Math.min(0.12, dt * 0.65);
    }
  }

  // 逆行检测
  const headingDot = fx * proj.sample.tx + fz * proj.sample.tz;
  kart.wrongWay = kart.speedMs > 4 && headingDot < -0.35;

  // 检查点与圈数判定（防倒车刷圈）
  const normS = kart.trackS / track.length;
  const prevNormS = prevS / track.length;
  if (track.checkpoints) {
    for (const [i, gate] of track.checkpoints.entries()) {
      const bit = 1 << i;
      if (kart.passedStart && kart.checkpointMask === bit - 1 && crossesGateForward(track, gate, prevX, prevZ, kart)) {
        kart.checkpointMask |= bit;
      }
    }
  } else {
    if (normS >= 0.22 && normS <= 0.40) kart.checkpointMask |= 1;
    if (normS >= 0.46 && normS <= 0.66) kart.checkpointMask |= 2;
    if (normS >= 0.72 && normS <= 0.92) kart.checkpointMask |= 4;
  }

  // 首次冲过起跑线进入正里程
  const crossedStart = (track.checkpoints
    ? crossesGateForward(track, track.samples[0], prevX, prevZ, kart)
    : (kart.passedStart ? prevNormS > 0.82 && normS < 0.18 : prevNormS > 0.85 && normS < 0.25));
  if (!kart.passedStart && crossedStart) {
    kart.passedStart = true;
    kart.lapStartMs = raceElapsedMs;
    kart.checkpointMask = 0;
  } else if (crossedStart && track.checkpoints && kart.checkpointMask !== 7) {
    kart.checkpointMask = 0;
    events.push({ type: 'missed-checkpoint' });
  } else if (crossedStart && kart.checkpointMask === 7) {
    const lapTime = raceElapsedMs - kart.lapStartMs;
    if (lapTime > 8000) {
      if (kart.bestLapMs === null || lapTime < kart.bestLapMs) kart.bestLapMs = lapTime;
      kart.lapStartMs = raceElapsedMs;
      kart.checkpointMask = 0;
      if (kart.lap >= track.laps) {
        kart.finished = true;
        kart.finishTimeMs = Math.round(raceElapsedMs);
        kart.totalProgress = track.laps * track.length + kart.trackS;
        beginFinishRoll(kart, track);
        events.push({ type: 'finish', finishTimeMs: kart.finishTimeMs });
      } else {
        kart.lap += 1;
        events.push({ type: 'lap', lap: kart.lap });
      }
    }
  }

  if (!kart.finished) {
    kart.totalProgress = kart.passedStart
      ? (kart.lap - 1) * track.length + kart.trackS
      : kart.trackS - track.length;
  }

  // 加速带只提供水平推进和集气。
  if (!kart.finished && !kart.airborne && kart.boostPadCooldownSec <= 0) {
    for (const pad of track.boostPads) {
      if (Math.hypot(kart.x - pad.x, kart.z - pad.z) <= pad.radius) {
        kart.boostRemainingSec = Math.max(kart.boostRemainingSec, 1.45);
        kart.boostGauge = Math.min(1, kart.boostGauge + 0.24);
        kart.boostKickSec = Math.max(kart.boostKickSec || 0, 0.48);
        kart.y = kart.groundY;
        kart.boostPadCooldownSec = 0.85;
        kart.lastBoostPadId = pad.id;
        events.push({ type: 'boost-pad', padId: pad.id });
        break;
      }
    }
  }

  // 奖励道具拾取（优先命中距离最近的道具，确保所见即所得：氮气瓶 -> 超级氮气，护盾徽章 -> 能量护盾，金色问号星 -> 随机战术道具）
  if (!kart.finished && itemBoxCooldowns && kart.y - kart.groundY < 1.6) {
    let bestBox = null;
    let bestDist = Infinity;
    for (const box of track.itemBoxes) {
      const readyAt = itemBoxCooldowns.get(box.id) || 0;
      if (raceElapsedMs < readyAt) continue;
      const d = Math.hypot(kart.x - box.x, kart.z - box.z);
      if (d <= box.radius + 0.45 && d < bestDist) {
        bestDist = d;
        bestBox = box;
      }
    }
    if (bestBox) {
      itemBoxCooldowns.set(bestBox.id, raceElapsedMs + boxRespawnMs);
      const grantedItem = bestBox.kind === 'nitro'
        ? 'nitro'
        : bestBox.kind === 'shield'
          ? 'shield'
          : pickRandomItem(hasOpponents, rng, chasing);
      if (!kart.item) {
        kart.item = grantedItem;
        events.push({ type: 'item-pickup', item: kart.item, boxId: bestBox.id, x: bestBox.x, y: bestBox.y, z: bestBox.z });
      } else {
        kart.boostGauge = Math.min(1, kart.boostGauge + (bestBox.kind === 'nitro' ? 0.28 : 0.18));
        events.push({ type: 'item-charge', boxId: bestBox.id, x: bestBox.x, y: bestBox.y, z: bestBox.z });
      }
    }
  }

  // 路障碰撞检测
  if (!kart.finished && hazards && hazards.length && kart.y - kart.groundY < .7) {
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (h.ownerId === kart.id || raceElapsedMs >= h.expireAtMs || Math.abs(kart.y-h.y) > 1.5) continue;
      if (Math.hypot(kart.x - h.x, kart.z - h.z) <= 1.65) {
        hazards.splice(i, 1);
        const hit = hitHazard(kart, h);
        events.push({ type: hit ? 'hazard-hit' : 'shield-block', item: h.type || 'cone',
          actorId: h.ownerId, target: kart, hazardId: h.id });
        break;
      }
    }
  }

  stepChassis(kart, previousSpeed, roadHalf, dt, ramp?.pitchRad);
  return events;
}

export function computeRankings(racers) {
  return [...racers].sort((a, b) => {
    if (a.finished && b.finished) return (a.finishTimeMs ?? Infinity) - (b.finishTimeMs ?? Infinity);
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    if (b.totalProgress !== a.totalProgress) return b.totalProgress - a.totalProgress;
    return String(a.id).localeCompare(String(b.id));
  });
}

export function formatRaceTime(ms) {
  const clamped = Math.max(0, Math.round(ms));
  const minutes = Math.floor(clamped / 60000);
  const seconds = Math.floor((clamped % 60000) / 1000);
  const tenths = Math.floor((clamped % 1000) / 100);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
}
