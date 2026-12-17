import { DISTRICT_RADIUS, PUZZLE_COURTS, mapAnchor } from '../district-layout.js';
import { Vector3 } from 'three';
import { dir, latLon, sphereTangent, sphereOrientation } from '../sphere.js';

export function districtPoint(center, x, z) {
  const normal = dir(center.lat, center.lon), forward = sphereTangent(normal, new Vector3(0, 1, 0));
  const right = new Vector3(1, 0, 0).applyQuaternion(sphereOrientation(normal, forward));
  const tangent = right.multiplyScalar(x).addScaledVector(forward, z), length = tangent.length();
  return latLon(length ? normal.multiplyScalar(Math.cos(length / DISTRICT_RADIUS)).addScaledVector(tangent, Math.sin(length / DISTRICT_RADIUS) / length) : normal);
}
export const PUZZLE_DISTRICTS = Object.freeze([
  { id: 'chimes', name: '风铃竹庭', ...mapAnchor(PUZZLE_COURTS.chimes) },
  { id: 'water', name: '山茶水庭', ...mapAnchor(PUZZLE_COURTS.water) },
  { id: 'stars', name: '星见石园', ...mapAnchor(PUZZLE_COURTS.stars) },
].map(Object.freeze));
const centers = Object.fromEntries(PUZZLE_DISTRICTS.map(item => [item.id, item]));
const point = (id, district, label, x, z, height = 1.1) => Object.freeze({ id, district, label, ...districtPoint(centers[district], x, z), height });
export const PUZZLE_POINTS = Object.freeze([
  point('chimes-clue', 'chimes', '阅读风铃短笺', 0, -4),
  point('chime-moon', 'chimes', '敲响月纹风铃', -2.5, 0, 1.5),
  point('chime-leaf', 'chimes', '敲响叶纹风铃', 0, 0, 1.5),
  point('chime-flower', 'chimes', '敲响花纹风铃', 2.5, 0, 1.5),
  point('water-clue', 'water', '阅读水庭石刻', 2.8, 5),
  point('water-a', 'water', '转动上游水槽', -2.6, 2, .6),
  point('water-b', 'water', '转动转角水槽', -2.6, -.6, .6),
  point('water-c', 'water', '转动池边水槽', 0, -.6, .6),
  point('stars-clue', 'stars', '阅读星图石碑', 0, 5.5),
  point('stars-outer', 'stars', '转动外层星盘', -3.2, 1.5),
  point('stars-middle', 'stars', '转动中层星盘', 0, 1.5),
  point('stars-inner', 'stars', '转动内层星盘', 3.2, 1.5),
]);
export const CHIME_SEQUENCE = Object.freeze(['leaf', 'moon', 'flower']);
// Seven spring candles supply every lamp after the free tutorial light.
export const PUZZLE_REWARDS = Object.freeze({ chimes: 3, water: 2, stars: 2 });
export const WATER_INITIAL = Object.freeze([0, 1, 0]);
export const WATER_ANSWER = Object.freeze([2, 0, 2]);
export const STAR_SYMBOLS = Object.freeze(['月', '星', '花', '日']);
export const STAR_ANSWER = Object.freeze([1, 3, 2]);
