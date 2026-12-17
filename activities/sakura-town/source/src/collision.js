import { Raycaster, Vector3 } from 'three';
import { DEFAULT_RADIUS, advanceOnSphere, arcDistance, parallelTransport, sphereTangent } from './sphere.js';

const EPSILON = 1e-8;

/** Exact arc coordinates in a footprint's tangent chart, avoiding antipodal false hits. */
function localPoint(normal, footprint, radius) {
  const up = footprint.normal;
  const dot = Math.max(-1, Math.min(1, normal.dot(up)));
  if (dot < .35) return null;
  const angle = Math.acos(dot), distance = angle * radius;
  const heading = sphereTangent(up, footprint.forward);
  const right = new Vector3().crossVectors(up, heading).normalize();
  const tangent = normal.clone().addScaledVector(up, -dot);
  if (tangent.lengthSq() < EPSILON) return { x: 0, z: 0, right, heading };
  tangent.normalize();
  return { x: distance * tangent.dot(right), z: distance * tangent.dot(heading), right, heading };
}

function contactAt(normal, footprint, playerRadius, radius) {
  if (footprint.contact) return footprint.contact(normal, playerRadius);
  const p = localPoint(normal, footprint, radius);
  if (!p) return null;
  let nx, nz;
  if (Number.isFinite(footprint.radius)) {
    const separation = Math.hypot(p.x, p.z), limit = footprint.radius + playerRadius;
    if (separation >= limit - EPSILON) return null;
    if (separation > EPSILON) { nx = p.x / separation; nz = p.z / separation; }
    else { nx = 1; nz = 0; }
  } else {
    const halfX = footprint.width / 2, halfZ = footprint.depth / 2;
    const nearestX = Math.max(-halfX, Math.min(halfX, p.x));
    const nearestZ = Math.max(-halfZ, Math.min(halfZ, p.z));
    const dx = p.x - nearestX, dz = p.z - nearestZ;
    const separation = Math.hypot(dx, dz);
    if (separation >= playerRadius - EPSILON) return null;
    if (separation > EPSILON) { nx = dx / separation; nz = dz / separation; }
    else if (halfX - Math.abs(p.x) < halfZ - Math.abs(p.z)) { nx = Math.sign(p.x) || 1; nz = 0; }
    else { nx = 0; nz = Math.sign(p.z) || 1; }
  }
  return p.right.multiplyScalar(nx).addScaledVector(p.heading, nz).normalize();
}

export function collidesOnSphere(normal, footprints, playerRadius = .28, radius = DEFAULT_RADIUS) {
  return footprints.some(footprint => contactAt(normal, footprint, playerRadius, radius));
}

/** Pure movement: input vectors are not mutated. Collision resolution slides in local charts. */
export function moveOnSphere(normal, forward, direction, distance, footprints = [], options = {}) {
  const radius = options.radius ?? DEFAULT_RADIUS, playerRadius = options.playerRadius ?? .28;
  const sampleRadius = options.sampleRadius ?? (() => radius);
  if (!Number.isFinite(distance) || !(radius > 0)) throw new Error('Invalid sphere movement.');
  let current = normal.clone().normalize(), face = sphereTangent(current, forward);
  let travel = sphereTangent(current, direction);
  if (distance < 0) travel.negate();
  const steps = Math.max(1, Math.ceil(Math.abs(distance) / .12)), stepDistance = Math.abs(distance) / steps;
  let actual = 0;
  for (let i = 0; i < steps && stepDistance > EPSILON; i++) {
    let next = advanceOnSphere(current, face, travel, stepDistance, radius);
    const contacts = footprints.map(footprint => contactAt(next.normal, footprint, playerRadius, radius)).filter(Boolean);
    if (contacts.length) {
      const slide = travel.clone();
      for (const atNext of contacts) {
        const outward = parallelTransport(atNext, next.normal, current);
        const inward = slide.dot(outward);
        if (inward < 0) slide.addScaledVector(outward, -inward);
      }
      const amount = slide.length();
      if (amount < 1e-5) continue;
      next = advanceOnSphere(current, face, slide.multiplyScalar(1 / amount), stepDistance * amount, radius);
      if (collidesOnSphere(next.normal, footprints, playerRadius, radius)) continue;
    }
    actual += arcDistance(current, next.normal, radius);
    travel = parallelTransport(travel, current, next.normal);
    current = next.normal; face = next.forward;
  }
  const ground = sampleRadius(current);
  return { normal: current, forward: face, direction: travel, distance: actual, position: current.clone().multiplyScalar(Number.isFinite(ground) ? ground : radius) };
}

const lineRay = new Raycaster();
export function hasLineOfSight(from, to, obstacles = [], margin = .12) {
  const delta = to.clone().sub(from), distance = delta.length();
  if (distance <= margin * 2) return true;
  lineRay.set(from, delta.multiplyScalar(1 / distance));
  lineRay.near = margin; lineRay.far = distance - margin;
  return lineRay.intersectObjects(obstacles, true).length === 0;
}
