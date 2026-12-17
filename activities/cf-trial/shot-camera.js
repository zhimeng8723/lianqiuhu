import { getWeapon } from './weapons.js';
import { MOTION, createImpulse } from './viewmodel-motion.js';

export function createShotCamera() {
  const pitch = createImpulse(), yaw = createImpulse(), fov = createImpulse();
  let pitchLimit = 0, yawLimit = 0;
  let hitPunchFov = 0, flinchPitch = 0;
  let lastWeapon = -1;

  function reset() {
    pitch.reset();
    yaw.reset();
    fov.reset();
    hitPunchFov = flinchPitch = 0;
    lastWeapon = -1;
  }

  function triggerRecoil(weaponId, scoped) {
    const w = getWeapon(weaponId);
    const motion = MOTION[weaponId];
    if (!motion) return;
    if (lastWeapon !== weaponId) {
      pitch.reset();
      yaw.reset();
      fov.reset();
      lastWeapon = weaponId;
    }
    const mult = scoped ? w.adsRecoilMult * 0.76 : 1;
    pitchLimit = w.recoilPitch * 1.65 * mult;
    yawLimit = w.recoilYaw * mult;
    // 镜头先响应，重心移动由独立的持枪动画承担。
    pitch.kick(w.recoilPitch * mult * 0.78, motion.peak * 0.86);
    yaw.kick((Math.random() - 0.5) * w.recoilYaw * mult, motion.peak * 1.12);
    fov.kick(w.fovKick * mult * 0.74, 0.023);
  }

  function triggerHitPunch(hitCode) {
    hitPunchFov = [0, -0.36, -0.78, -1.1, -1.45][hitCode] ?? 0;
  }

  function triggerDamageFlinch() {
    flinchPitch = Math.min(0.026, flinchPitch + 0.013);
  }

  function update(now, dt) {
    hitPunchFov *= Math.exp(-20 * dt);
    flinchPitch *= Math.exp(-16 * dt);
    return {
      yaw: Math.max(-yawLimit, Math.min(yawLimit, yaw.step(dt))),
      pitch: Math.min(pitchLimit, pitch.step(dt)) + flinchPitch,
      fov: Math.min(3.2, fov.step(dt)) + hitPunchFov,
    };
  }

  return { triggerRecoil, triggerHitPunch, triggerDamageFlinch, update, reset };
}
