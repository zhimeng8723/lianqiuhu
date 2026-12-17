import { Matrix4, Quaternion, Vector3 } from 'three';

import { DISTRICT_RADIUS } from './district-layout.js';

export const DEFAULT_RADIUS = DISTRICT_RADIUS;
const DEG = Math.PI / 180;
const EPSILON = 1e-10;

/** Latitude/longitude are only authoring coordinates; runtime headings are vectors. */
export function dir(lat, lon) {
  const a = lat * DEG, b = lon * DEG;
  return new Vector3(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b));
}

export function latLon(value) {
  const n = value.clone().normalize();
  return { lat: Math.asin(Math.max(-1, Math.min(1, n.y))) / DEG, lon: Math.atan2(n.x, n.z) / DEG };
}

export function sphereTangent(normal, preferred = new Vector3(0, 0, -1)) {
  const n = normal.clone().normalize();
  const result = preferred.clone().addScaledVector(n, -preferred.dot(n));
  if (result.lengthSq() < EPSILON) {
    const reference = Math.abs(n.x) < .8 ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1);
    result.copy(reference).addScaledVector(n, -reference.dot(n));
  }
  return result.normalize();
}
export const tangent = sphereTangent;

export function northAt(normal) { return sphereTangent(normal, new Vector3(0, 1, 0)); }
export function eastAt(normal) { return new Vector3().crossVectors(northAt(normal), normal).normalize(); }

/** Transport a heading through the same rotation that moves between surface normals. */
export function parallelTransport(vector, fromNormal, toNormal) {
  const from = fromNormal.clone().normalize(), to = toNormal.clone().normalize();
  const rotation = new Quaternion();
  if (from.dot(to) < -1 + EPSILON) rotation.setFromAxisAngle(sphereTangent(from, vector), Math.PI);
  else rotation.setFromUnitVectors(from, to);
  return sphereTangent(to, vector.clone().applyQuaternion(rotation));
}

export function advanceOnSphere(normal, forward, direction, distance, radius = DEFAULT_RADIUS) {
  if (!(radius > 0) || !Number.isFinite(radius) || !Number.isFinite(distance)) throw new Error('Invalid sphere movement.');
  const n = normal.clone().normalize(), travel = sphereTangent(n, direction);
  const rotation = new Quaternion().setFromAxisAngle(new Vector3().crossVectors(n, travel).normalize(), distance / radius);
  const nextNormal = n.applyQuaternion(rotation).normalize();
  return {
    normal: nextNormal,
    forward: sphereTangent(nextNormal, forward.clone().applyQuaternion(rotation)),
    direction: sphereTangent(nextNormal, travel.applyQuaternion(rotation)),
  };
}

export function turnHeading(forward, target, normal, amount) {
  const projected = sphereTangent(normal, target);
  const angle = Math.atan2(new Vector3().crossVectors(forward, projected).dot(normal), forward.dot(projected));
  return sphereTangent(normal, forward.clone().applyAxisAngle(normal, angle * Math.max(0, Math.min(1, amount))));
}

/** Avatar local +Y is up, local +Z is its face, exactly as in the existing VRMs. */
export function sphereOrientation(normal, forward) {
  const up = normal.clone().normalize(), face = sphereTangent(up, forward);
  const right = new Vector3().crossVectors(up, face).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(right, up, face));
}

export function frameAtNormal(normal, forward = northAt(normal), radius = DEFAULT_RADIUS) {
  const up = normal.clone().normalize(), face = sphereTangent(up, forward);
  const origin = up.clone().multiplyScalar(radius);
  const matrix = new Matrix4().makeRotationFromQuaternion(sphereOrientation(up, face)).setPosition(origin);
  return { origin, position: origin, up, normal: up, forward: face, right: new Vector3().crossVectors(up, face).normalize(), matrix, inverse: matrix.clone().invert(), quaternion: sphereOrientation(up, face) };
}

export function frameAt(lat, lon, bearing = 0, radius = DEFAULT_RADIUS) {
  const normal = dir(lat, lon);
  const forward = northAt(normal).multiplyScalar(Math.cos(bearing)).addScaledVector(eastAt(normal), Math.sin(bearing));
  return frameAtNormal(normal, forward, radius);
}

export function arcDistance(a, b, radius = DEFAULT_RADIUS) {
  return Math.acos(Math.max(-1, Math.min(1, a.clone().normalize().dot(b.clone().normalize())))) * radius;
}

export function slerp(a, b, amount) {
  const start = a.clone().normalize(), end = b.clone().normalize();
  const angle = Math.acos(Math.max(-1, Math.min(1, start.dot(end))));
  if (angle < 1e-8) return start;
  if (Math.PI - angle < 1e-7) return start.applyAxisAngle(sphereTangent(start), Math.PI * amount).normalize();
  const sin = Math.sin(angle);
  return start.multiplyScalar(Math.sin((1 - amount) * angle) / sin).addScaledVector(end, Math.sin(amount * angle) / sin).normalize();
}

export function offsetDir(normal, east, north, radius = DEFAULT_RADIUS) {
  const distance = Math.hypot(east, north);
  if (distance < EPSILON) return normal.clone().normalize();
  const direction = eastAt(normal).multiplyScalar(east).addScaledVector(northAt(normal), north).normalize();
  return advanceOnSphere(normal, direction, direction, distance, radius).normal;
}
export const offsetNormal = offsetDir;
