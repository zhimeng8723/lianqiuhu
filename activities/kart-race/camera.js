// 跑跑卡丁车镜头控制（纯数学计算，与 DOM / 渲染器解耦）：
// - stepChaseCamera：防眩晕 lookAt 追尾镜头（跟随实际行进方向 + 悬架滤震 + 坡度前瞻）
// - stepVictoryCamera：冲线胜利前侧英雄冲刺镜头 & 多人观战冲刺对手镜头

import { sampleTrackAt } from './tracks.js';

export const CAMERA_PRESETS = {
  standard: { label: '视角 [C]', dist: 6.65, height: 2.85, zoom: 0.92, lookAhead: 6.8 },
  relaxed: { label: '远景 [C]', dist: 10.4, height: 4.35, zoom: 0.78, lookAhead: 10.5 },
};

function wrapAngleDelta(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

// 近距离超车时，后车可能进入镜头到本车之间。仅隐藏挡住本车的模型和名牌。
export function blocksChaseView(cam, player, rival) {
  const dx = cam.eye[0] - player.x, dz = cam.eye[2] - player.z;
  const rx = rival.x - player.x, rz = rival.z - player.z;
  const length = Math.hypot(dx, dz) || 1;
  const behind = (dx * rx + dz * rz) / length;
  const lateral = Math.abs(dx * rz - dz * rx) / length;
  return behind > .25 && behind < length + 2 && lateral < (rival.vehicle === 'scooter' ? .8 : 1.45)
    && Math.abs(player.y - rival.y) < 2.5;
}

export function createCameraState(kart, preset = CAMERA_PRESETS.standard) {
  return {
    followYaw: kart.travelYaw ?? kart.yaw ?? 0,
    baseY: kart.groundY ?? kart.y ?? 0,
    airOffset: 0,
    speedMs: kart.speedMs || 0,
    load: 0,
    side: 0,
    dist: preset.dist,
    height: preset.height,
    slopeBias: 0,
    lookBiasRad: 0,
    zoom: preset.zoom,
    victoryOrbit: Math.PI,
  };
}

export function stepChaseCamera(cameraState, localKart, activeTrack, preset, boosting, dt) {
  const travel = localKart.travelYaw ?? localKart.yaw;
  const speedMs = localKart.speedMs || 0;
  const pace = Math.min(1, Math.max(0, speedMs / 30));
  const strength = preset === CAMERA_PRESETS.relaxed ? 0.3 : 1;
  // 车速变化控制纵向载荷。限制碰撞和复位瞬间的位移，不让镜头突然越过车身。
  const load = Math.max(-1, Math.min(1, (speedMs - cameraState.speedMs) / Math.max(0.001, dt * 24)));
  cameraState.speedMs = speedMs;
  cameraState.load += (load - cameraState.load) * -Math.expm1(-dt * 9);
  const side = (localKart.steer || 0) * pace * strength;
  cameraState.side += (side - cameraState.side) * -Math.expm1(-dt * 7);
  const targetFollowYaw = speedMs < -0.5 ? localKart.yaw : travel
    + wrapAngleDelta(travel, localKart.yaw) * (localKart.driftDir ? 0.18 : 0.38);
  const dFollow = wrapAngleDelta(cameraState.followYaw, targetFollowYaw);
  cameraState.followYaw += dFollow * -Math.expm1(-dt * (localKart.driftDir ? 7 : 9));

  // 关键防“贴地感”设计：镜头基准高度紧贴地面 groundY，腾空时只跟随 28% 高度，
  // 让赛车在视野中真实向上拉起、与地面及车底投影拉开清晰空隙！
  const groundY = Number.isFinite(localKart.groundY) ? localKart.groundY : localKart.y;
  const airHeight = Math.max(0, (localKart.y ?? groundY) - groundY);
  const targetBaseY = groundY + airHeight * 0.28;
  cameraState.baseY += (targetBaseY - cameraState.baseY) * (1 - Math.exp(-dt * 7.0));
  cameraState.airOffset = (cameraState.airOffset ?? 0) + (airHeight - (cameraState.airOffset ?? 0)) * (1 - Math.exp(-dt * 10.5));

  const boostKick = Math.min(1, (localKart.boostKickSec || 0) / 0.45);
  const airPull = Math.min(1.0, cameraState.airOffset * 0.55);
  const astra = localKart.vehicle === 'astra' && preset === CAMERA_PRESETS.standard;
  const targetDist = preset.dist - (astra ? 1.08 : 0) + strength * (pace * 0.45 + cameraState.load * 0.25
    + (boosting ? 0.58 : 0) + boostKick * 0.55) + airPull;
  const targetHeight = preset.height - (astra ? .55 : 0)
    + (localKart.vehicle === 'shuttle' ? 0.48 : 0)
    - strength * (pace * 0.20 + cameraState.load * 0.15)
    - Math.min(0.45, cameraState.airOffset * 0.22);
  cameraState.dist += (targetDist - cameraState.dist) * (1 - Math.exp(-dt * 5.2));
  cameraState.height += (targetHeight - cameraState.height) * (1 - Math.exp(-dt * 5.4));

  let rawSlopeBias = 0;
  let lookBiasRad = 0;
  if (!localKart.wrongWay && (localKart.offTrackMeters || 0) < 4.5 && activeTrack) {
    const aheadSp = sampleTrackAt(activeTrack, localKart.trackS + Math.max(18, localKart.speedMs * 0.95));
    rawSlopeBias = Math.max(-1.6, Math.min(2.2, (aheadSp.y - groundY) * 0.36));
    if (localKart.speedMs > 8) {
      const roadYaw = Math.atan2(aheadSp.x - localKart.x, localKart.z - aheadSp.z);
      lookBiasRad = Math.max(-0.36, Math.min(0.36, wrapAngleDelta(cameraState.followYaw, roadYaw)));
    }
  }
  cameraState.lookBiasRad += (lookBiasRad - cameraState.lookBiasRad) * (1 - Math.exp(-dt * 5));
  cameraState.slopeBias += (rawSlopeBias - cameraState.slopeBias) * (1 - Math.exp(-dt * 3.8));

  const targetZoom = preset.zoom - strength * (pace * 0.066 + (boosting ? 0.068 : 0) + boostKick * 0.055)
    - Math.min(0.035, cameraState.airOffset * 0.02);
  cameraState.zoom += (targetZoom - cameraState.zoom) * -Math.expm1(-dt * (boostKick ? 11 : 5));
  cameraState.victoryOrbit = Math.PI;

  // 落地瞬间柔和底盘缓冲下沉，强化起飞-落地重量感
  const landBounce = (localKart.landingBounceSec || 0) > 0
    ? -Math.sin(Math.min(1, localKart.landingBounceSec / 0.24) * Math.PI) * 0.22
    : 0;

  const camSin = Math.sin(cameraState.followYaw);
  const camCos = Math.cos(cameraState.followYaw);
  const eyeX = localKart.x - camSin * cameraState.dist - camCos * cameraState.side * 0.54;
  const eyeZ = localKart.z + camCos * cameraState.dist - camSin * cameraState.side * 0.54;
  const eyeY = cameraState.baseY + cameraState.height + landBounce;

  const lookYaw = cameraState.followYaw + cameraState.lookBiasRad + cameraState.side * 0.13;
  const lookX = localKart.x + Math.sin(lookYaw) * preset.lookAhead;
  const lookZ = localKart.z - Math.cos(lookYaw) * preset.lookAhead;
  const lookY = cameraState.baseY + (astra ? .68 : .98) + cameraState.airOffset * 0.82 + cameraState.slopeBias;

  const ldx = lookX - eyeX;
  const ldy = lookY - eyeY;
  const ldz = lookZ - eyeZ;
  const camYaw = Math.atan2(ldx, -ldz);
  const camPitch = Math.max(-0.34, Math.min(0.16, Math.atan2(ldy, Math.hypot(ldx, ldz) || 1)));

  return {
    eye: [eyeX, eyeY, eyeZ],
    yaw: camYaw,
    pitch: camPitch,
    zoom: cameraState.zoom,
  };
}

// 冲线胜利英雄镜头：
// - 观看本车/完赛车辆：从车尾无缝绕至车头前侧 3/4 视角，近距离欣赏赛车高速冲刺与庆祝烟火，并柔和左右巡游
// - 观战仍在冲刺的对手：采用电视转播式轻斜后方追随镜头，清晰观看对手冲向终点拱门
export function stepVictoryCamera(
  cameraState,
  focusKart,
  elapsedFinishSec,
  dt,
  { spectatingRacing = false, campus = null } = {},
) {
  const heading = focusKart.travelYaw ?? focusKart.yaw ?? 0;
  const dFollow = wrapAngleDelta(cameraState.followYaw, heading);
  cameraState.followYaw += dFollow * (1 - Math.exp(-dt * 4.6));
  cameraState.baseY += (focusKart.y - cameraState.baseY) * (1 - Math.exp(-dt * 4.8));

  let targetOrbit;
  let targetDist;
  let targetHeight;
  let targetZoom;
  let lookAhead;

  if (spectatingRacing) {
    targetOrbit = Math.PI - 0.24;
    targetDist = 8.4;
    targetHeight = focusKart.vehicle === 'shuttle' ? 3.8 : 3.45;
    targetZoom = 0.84;
    lookAhead = 6.8;
  } else {
    const t = Math.max(0, elapsedFinishSec);
    const sweep = Math.min(1, t / 1.55);
    const ease = sweep * sweep * (3 - 2 * sweep);
    const frontSway = t > 1.55 ? Math.cos((t - 1.55) * 0.46) * 0.56 : 0.56;
    targetOrbit = Math.PI * (1 - ease) + frontSway * ease;
    targetDist = focusKart.vehicle === 'shuttle' ? 7.4 : 6.7;
    targetHeight = focusKart.vehicle === 'shuttle' ? 2.65 : 2.15;
    targetZoom = 0.88;
    lookAhead = 0.6;
  }

  const dOrbit = wrapAngleDelta(cameraState.victoryOrbit ?? Math.PI, targetOrbit);
  cameraState.victoryOrbit = (cameraState.victoryOrbit ?? Math.PI) + dOrbit * (1 - Math.exp(-dt * 4.8));
  cameraState.dist += (targetDist - cameraState.dist) * (1 - Math.exp(-dt * 3.8));
  cameraState.height += (targetHeight - cameraState.height) * (1 - Math.exp(-dt * 3.8));
  cameraState.zoom += (targetZoom - cameraState.zoom) * (1 - Math.exp(-dt * 3.2));

  const worldAngle = cameraState.followYaw + cameraState.victoryOrbit;
  const dirX = Math.sin(worldAngle);
  const dirZ = -Math.cos(worldAngle);

  let effectiveDist = cameraState.dist;
  let eyeX = focusKart.x + dirX * effectiveDist;
  let eyeZ = focusKart.z + dirZ * effectiveDist;
  const eyeY = cameraState.baseY + cameraState.height;

  // 若环绕镜头外侧恰好紧贴园区建筑墙面，自动微收焦距避免穿墙
  if (campus?.buildingAt && campus.buildingAt(eyeX, eyeZ, 0.75, eyeY)) {
    for (const scale of [0.74, 0.55]) {
      const tx = focusKart.x + dirX * (effectiveDist * scale);
      const tz = focusKart.z + dirZ * (effectiveDist * scale);
      if (!campus.buildingAt(tx, tz, 0.75, eyeY)) {
        eyeX = tx;
        eyeZ = tz;
        break;
      }
    }
  }

  const lookX = focusKart.x + Math.sin(cameraState.followYaw) * lookAhead;
  const lookZ = focusKart.z - Math.cos(cameraState.followYaw) * lookAhead;
  const lookY = cameraState.baseY + (spectatingRacing ? 1.15 : 1.0);

  const ldx = lookX - eyeX;
  const ldy = lookY - eyeY;
  const ldz = lookZ - eyeZ;
  const camYaw = Math.atan2(ldx, -ldz);
  const camPitch = Math.max(-0.34, Math.min(0.12, Math.atan2(ldy, Math.hypot(ldx, ldz) || 1)));

  return {
    eye: [eyeX, eyeY, eyeZ],
    yaw: camYaw,
    pitch: camPitch,
    zoom: cameraState.zoom,
  };
}
