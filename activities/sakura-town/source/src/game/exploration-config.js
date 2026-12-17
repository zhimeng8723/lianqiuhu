import { DISTRICT_RADIUS, FOX_COURT, PHOTO_POINT, TRAIL_POINT, mapAnchor } from '../district-layout.js';
import { Vector3 } from 'three';
import { dir, latLon, sphereTangent, sphereOrientation } from '../sphere.js';

export const HIDDEN_SHRINE = Object.freeze(mapAnchor(FOX_COURT));
// One radial frame authors the courtyard, interaction anchors and its real gate.
export function shrinePoint(x, z) {
  const normal = dir(HIDDEN_SHRINE.lat, HIDDEN_SHRINE.lon);
  const forward = sphereTangent(normal, new Vector3(0, 1, 0));
  const right = new Vector3(1, 0, 0).applyQuaternion(sphereOrientation(normal, forward));
  const tangent = right.multiplyScalar(x).addScaledVector(forward, z), length = tangent.length();
  return latLon(length ? normal.multiplyScalar(Math.cos(length / DISTRICT_RADIUS)).addScaledVector(tangent, Math.sin(length / DISTRICT_RADIUS) / length) : normal);
}
export const EXPLORATION_LAMP = 'garden-2';
export const FOX_ANSWER = Object.freeze([2, 1]);
export const FOX_DIRECTIONS = Object.freeze(['林口', '溪流', '古樱', '山石']);
export const EXPLORATION_POINTS = Object.freeze([
  { id: 'photo', label: '查看旧照片', ...mapAnchor(PHOTO_POINT), height: 1.15 },
  { id: 'trail', label: '辨认双生樱', ...mapAnchor(TRAIL_POINT), height: 1.1 },
  { id: 'fox-left', label: '转动左石狐', ...shrinePoint(-2, 1.5), height: 1 },
  { id: 'fox-right', label: '转动右石狐', ...shrinePoint(2, 1.5), height: 1 },
  { id: 'mural', label: '查看复色墙绘', ...shrinePoint(0, -3.3), height: 1.35 },
  { id: 'gate', label: '打开竹篱侧门', ...shrinePoint(5.4, 0), height: 1.1 },
].map(point => Object.freeze(point)));
export const HIDDEN_LAMP_POINT = Object.freeze(shrinePoint(0, -.8));
