const signedUnit = value => Math.max(-1, Math.min(1, value));

// 悬架三个自由度用阻尼弹簧跟随载荷。分步积分也覆盖直接以 20 Hz 调用的工具。
function spring(kart, key, velocity, target, frequency, dt) {
  const steps = Math.ceil(dt * 120), h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const a = (target - kart[key]) * frequency ** 2 - 1.36 * frequency * kart[velocity];
    kart[velocity] += a*h;
    kart[key] += kart[velocity]*h;
  }
}

export function resetChassis(kart) {
  kart.yawRate = kart.spin = kart.pitch = kart.roll = kart.lift = 0;
  kart.pitchRate = kart.rollRate = kart.liftRate = 0;
  kart.impactSec = kart.impactYawRate = 0;
  kart.draft = 0;
  kart.gear = 1;
  kart.rev = 0;
}

export function stepSuspension(kart, pitch, roll, lift, dt) {
  spring(kart, 'pitch', 'pitchRate', pitch, 21, dt);
  spring(kart, 'roll', 'rollRate', roll, 19, dt);
  spring(kart, 'lift', 'liftRate', lift, 33, dt);
}

export function stepChassis(kart, previousSpeed, roadHalf, dt, slopeRad = 0) {
  const speed = kart.speedMs;
  if (kart.vehicle === 'astra') {
    const accel = signedUnit((speed - previousSpeed) / (dt * 24));
    const side = signedUnit(speed * kart.yawRate / 32);
    const kerb = !kart.airborne && Math.abs(Math.abs(kart.lateral) + .93 - roadHalf + .35) < .32;
    const bump = kerb ? .023 * Math.sin(kart.trackS*4) : 0;
    const dip = .064 * Math.sin(Math.PI * Math.min(1, kart.landingBounceSec/.24));
    const pitch = kart.airborne ? signedUnit(kart.vy / 6)*.106 : accel*.042 + signedUnit(slopeRad/.12)*.12;
    stepSuspension(kart, pitch, side*.061 + bump*Math.sign(kart.lateral),
      bump - dip + .025 * Math.min(1,kart.hopSec/.07), dt);
    // 保留完整转数，低帧率回放时车轮也不会被最短弧插值反转。
    kart.spin += speed*dt/.34;
  }
  stepTransmission(kart);
}

export function stepTransmission(kart) {
  const speed = kart.speedMs;
  if (kart.vehicle === 'scooter') {
    kart.rev = Math.min(1, Math.abs(speed)/31);
  } else {
    while (speed > 10 + (kart.gear-1)*7 && kart.gear < 5) kart.gear++;
    while (speed < 1 + (kart.gear-1)*7 && kart.gear > 1) kart.gear--;
    kart.rev = Math.min(1, kart.gear === 1 ? Math.abs(speed)/10 : .52+(speed-3-(kart.gear-1)*7)*.068);
  }
}

// 只在同方向、相近高度、前车正后方产生尾流。进出尾流均平滑过渡。
export function updateDraft(kart, others, dt) {
  const sin = Math.sin(kart.yaw), cos = Math.cos(kart.yaw);
  const following = kart.speedMs > 10 && !kart.airborne && others.some(other => {
    if (other === kart || other.finished || other.speedMs < 8 || Math.abs(kart.y-other.y) > 1.6 ||
        Math.cos(other.yaw-kart.yaw) < .88) return false;
    const x = other.x-kart.x, z = other.z-kart.z;
    const gap = x*sin-z*cos;
    return gap > 3.4 && gap < 19 && Math.abs(x*cos+z*sin) < 1.25+gap*.04;
  });
  kart.draft += (Number(following)-kart.draft) * -Math.expm1(-dt*(following ? 2.8 : 4.4));
}

export const LAUNCH_WINDOW_MS = 360;

export function launchKart(kart, leadMs) {
  if (!(leadMs >= 0 && leadMs <= LAUNCH_WINDOW_MS)) return false;
  kart.boostRemainingSec = 1.08;
  kart.boostKickSec = .44;
  return true;
}
