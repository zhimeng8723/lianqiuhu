// 仅驱动表现层。角度为弧度，峰值时间为秒，位移使用视图模型的局部单位。
export const MOTION = [
  { peak: 0.026, travel: 0.039, rise: 0.079, roll: 0.037, flashMs: 39, adsSec: 0.13 },
  { peak: 0.042, travel: 0.052, rise: 0.068, roll: 0.029, flashMs: 54, adsSec: 0.18 },
  { peak: 0.031, travel: 0.038, rise: 0.047, roll: 0.018, flashMs: 42, adsSec: 0.155 },
  { peak: 0.056, travel: 0.078, rise: 0.095, roll: 0.036, flashMs: 68, adsSec: 0.21 },
  { peak: 0.032, travel: 0.031, rise: 0.118, roll: 0.024, flashMs: 38, adsSec: 0.12 },
  { peak: 0.049, travel: 0.049, rise: 0.164, roll: 0.039, flashMs: 55, adsSec: 0.15 },
];

// 临界阻尼弹簧的解析解，峰值和回落速度不随渲染帧率变化。
export function createImpulse() {
  let value = 0, velocity = 0, rate = 1;
  return {
    kick(amplitude, peakSec) {
      rate = 1 / peakSec;
      velocity += amplitude * Math.E * rate;
    },
    step(dt) {
      const decay = Math.exp(-rate * dt);
      const c = velocity + rate * value;
      value = (value + c * dt) * decay;
      velocity = (velocity - rate * c * dt) * decay;
      return value;
    },
    reset() { value = velocity = 0; },
  };
}

export function smoothWindow(t, start, end) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return u * u * (3 - 2 * u);
}

export function reloadPose(t) {
  // 与换弹声的拔出、拍入和收尾三个节拍同步。
  const tilt = smoothWindow(t, 0, 0.18) - smoothWindow(t, 0.69, 1);
  const reach = smoothWindow(t, 0, 0.12) - smoothWindow(t, 0.58, 0.84);
  const drop = smoothWindow(t, 0.12, 0.32) - smoothWindow(t, 0.36, 0.54);
  const seat = smoothWindow(t, 0.50, 0.54) - smoothWindow(t, 0.54, 0.63);
  const pull = smoothWindow(t, 0.78, 0.89) - smoothWindow(t, 0.89, 0.96);
  return { tilt, reach, drop, seat, pull };
}

// 一次发射只选一次角度和大小，后续帧沿同一轮廓消散。
export function flashEnvelope(elapsedMs, durationMs) {
  if (elapsedMs < 0 || elapsedMs >= durationMs) return 0;
  return 1 - smoothWindow(elapsedMs / durationMs, 0.12, 1);
}
