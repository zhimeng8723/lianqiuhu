// 试炼与自由驾驶共用的动力和轮胎响应，不依赖赛道、道具或渲染。
export const ASTRA_SPEC = {
  id: 'astra', name: 'ASTRA 63', subtitle: '开放座舱 · 轻量化竞速', color: '#ff5525',
  maxSpeedMs: 25.8, boostSpeedMs: 35.6, accelMs2: 19.4, brakeMs2: 29,
  reverseMaxMs: 8, turnRateRad: 1.65, driftTurnRateRad: 1.91,
  driftChargePerSec: .46, boostDurationSec: 1.92,
  stats: { speed: 5, accel: 5, drift: 5 },
};

export function stepSteering(kart, steerInput, dt) {
  // 渐进平滑转向（入弯干脆跟手、松键快速回正稳直道）
  const correcting = steerInput * kart.steer < 0;
  const steerRate = correcting ? 22 : Math.abs(steerInput) < 0.05 ? 20 : 14;
  kart.steer += (steerInput - kart.steer) * -Math.expm1(-dt * steerRate);
  return correcting;
}

export function stepDriveSpeed(kart, spec, throttle, targetMax, dt, isBoosting = false, isMiniTurbo = false) {
  // 加减速与阻力（平滑推背加速 + 加速结束后惯性回落，避免单帧跳表或硬截断）
  if (throttle < -0.05) {
    if (kart.speedMs > 1.0) {
      kart.speedMs = Math.max(0, kart.speedMs + spec.brakeMs2 * throttle * dt);
    } else {
      kart.speedMs = Math.max(-spec.reverseMaxMs, kart.speedMs + spec.accelMs2 * 0.65 * throttle * dt);
    }
  } else if (kart.speedMs > targetMax) {
    // 加速结束或进入低上限路段时，保留余速惯性并随风阻平稳回落
    const decayRate = throttle > 0.05 ? 4.5 + (kart.speedMs - targetMax) * 1.1 : 7.5;
    kart.speedMs = Math.max(targetMax, kart.speedMs - decayRate * dt);
  } else if (isBoosting) {
    const boostAccel = Math.min(spec.accelMs2 * 1.85, spec.accelMs2 * 1.15 + Math.max(0, targetMax - kart.speedMs) * 2.4);
    kart.speedMs = Math.min(targetMax, kart.speedMs + boostAccel * dt);
  } else if (isMiniTurbo && throttle >= 0) {
    const miniAccel = Math.min(spec.accelMs2 * 1.55, spec.accelMs2 * 1.05 + Math.max(0, targetMax - kart.speedMs) * 2.0);
    kart.speedMs = Math.min(targetMax, kart.speedMs + miniAccel * dt);
  } else if (throttle > 0.05) {
    const accelFactor = 1.18 - Math.max(0, kart.speedMs / (targetMax * 1.12)) * 0.50;
    kart.speedMs = Math.min(targetMax, kart.speedMs + spec.accelMs2 * throttle * accelFactor * dt);
  } else {
    // 滑行自然阻力
    const drag = 7.5 * dt;
    if (Math.abs(kart.speedMs) <= drag) kart.speedMs = 0;
    else kart.speedMs -= Math.sign(kart.speedMs) * drag;
  }
}

export function stepYawRate(kart, spec, throttle, correcting, dt) {
  // 非线性渐进转向 + 可控漂移弧线（腾空时柔和保留空中惯性）
  const contactSteer = kart.touchingWall && Math.abs(throttle) > 0.05 ? 0.5 : 0;
  const speedRatio = Math.min(1, Math.max(contactSteer, Math.abs(kart.speedMs) / 8.5));
  const reverseSign = kart.speedMs >= -0.2 ? 1 : -1;
  const airSteerScale = kart.airborne ? 0.62 : 1.0;
  let yawRate = 0;
  if (kart.driftDir !== 0) {
    // 同打切弯心 (1.0)，松手优雅中弧 (0.54)，反打顺滑拉直控线 (0.08)
    const driftBlend = kart.driftDir * 0.54 + kart.steer * 0.46;
    yawRate = driftBlend * spec.driftTurnRateRad * speedRatio * airSteerScale;
  } else {
    const absS = Math.abs(kart.steer);
    const shapedSteer = Math.sign(kart.steer) * (0.55 * absS + 0.45 * absS * absS);
    const highSpeedDamp = 1 - Math.min(0.28, Math.max(0, (kart.speedMs - 14) / 36));
    yawRate = shapedSteer * spec.turnRateRad * highSpeedDamp * speedRatio * reverseSign * airSteerScale;
  }
  const astra = kart.vehicle === 'astra';
  const counter = Math.max(0, -kart.steer * kart.driftDir);
  if (astra) {
    const responseHz = kart.airborne ? 4 : correcting || counter > .2 ? 29 : 19;
    kart.yawRate += (yawRate - kart.yawRate) * -Math.expm1(-dt * responseHz);
  } else kart.yawRate = yawRate;
}

export function applyAstraGrip(kart, fx, fz, throttle, dt, traction = 1, isMiniTurbo = false) {
  const counter = Math.max(0, -kart.steer * kart.driftDir);
  // 车身坐标下分开处理牵引与侧向力，反打和出弯回正时恢复横向抓地。
  const sideSpeed = -fz * kart.vx + fx * kart.vz;
  const along = fx * kart.vx + fz * kart.vz;
  const lateralGrip = kart.driftDir ? 3.65 + 4.8*counter : isMiniTurbo ? 19 : throttle < 0 ? 10.8 : 13;
  const side = sideSpeed * Math.exp(-dt * (kart.airborne ? 1.1 : lateralGrip * traction));
  const longitudinal = along + (kart.speedMs - along) * -Math.expm1(-dt * (kart.airborne ? 3 : 24));
  kart.vx = fx * longitudinal - fz * side;
  kart.vz = fz * longitudinal + fx * side;
}
