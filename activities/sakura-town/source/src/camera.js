import { Raycaster, Vector3 } from 'three';
import { parallelTransport, sphereTangent } from './sphere.js';

const ease = (dt, rate) => 1 - Math.exp(-Math.max(0, dt) * rate);
const limits = { minDistance: 3, maxDistance: 12, minPitch: .14, maxPitch: 1.15 };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/** A transported orbit keeps the horizon steady even at the poles and back hemisphere. */
export function createFollowCamera(camera) {
  let previousNormal = new Vector3(0, 0, 1), backward = new Vector3(0, -1, 0);
  const settings = { distance: 4.2, pitch: .30 };
  let walkDistance = settings.distance, walkPitch = settings.pitch;
  let walkBoom = settings.distance, reportedBoom = settings.distance, ready = false;
  const ray = new Raycaster(), focus = new Vector3(), viewForward = new Vector3();
  const api = {
    get forward() { return viewForward; },
    get distance() { return settings.distance; },
    get boom() { return reportedBoom; },
    reset(normal, forward) {
      previousNormal.copy(normal).normalize(); backward.copy(sphereTangent(normal, forward)).negate();
      viewForward.copy(backward).negate(); ready = false;
    },
    orbit(dx, dy) {
      if (!Number.isFinite(dx) || !Number.isFinite(dy)) return;
      backward.applyAxisAngle(previousNormal, -dx);
      backward.copy(sphereTangent(previousNormal, backward));
      settings.pitch = clamp(settings.pitch + dy, limits.minPitch, limits.maxPitch);
    },
    zoom(delta) {
      if (!Number.isFinite(delta)) return;
      settings.distance = clamp(settings.distance + delta, limits.minDistance, limits.maxDistance);
    },
    update(dt, player, obstacles = []) {
      const normal = player.normal;
      backward.copy(parallelTransport(backward, previousNormal, normal));
      previousNormal.copy(normal);
      focus.copy(player.position).addScaledVector(normal, 1.12);
      const blend = ready ? ease(dt, 8) : 1;
      walkDistance += (settings.distance - walkDistance) * blend;
      walkPitch += (settings.pitch - walkPitch) * blend;
      const rayDirection = backward.clone().multiplyScalar(Math.cos(walkPitch)).addScaledVector(normal, Math.sin(walkPitch)).normalize();
      ray.set(focus, rayDirection); ray.near = .02; ray.far = walkDistance + .24;
      const hit = ray.intersectObjects(obstacles, true)[0];
      const desired = hit ? Math.max(.12, Math.min(walkDistance, hit.distance - .24)) : walkDistance;
      walkBoom = !ready || desired < walkBoom ? desired : walkBoom + (desired - walkBoom) * blend;
      // Do not interpolate through obstacles when a camera boom has just retracted.
      camera.position.copy(focus).addScaledVector(rayDirection, walkBoom);
      camera.up.copy(normal); camera.lookAt(focus);
      // Movement and the compass follow the visible screen while orbiting.
      viewForward.copy(sphereTangent(normal, camera.getWorldDirection(viewForward)));
      reportedBoom = camera.position.distanceTo(focus);
      ready = true;
      return camera.position;
    },
  };
  return api;
}
