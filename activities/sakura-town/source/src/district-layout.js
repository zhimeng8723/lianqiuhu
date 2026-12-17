export const DISTRICT_RADIUS = 600;
export const DISTRICT_SCALE = .62;
export const DISTRICT_BOUNDS = [485, 599, 900, 833];
export const WALK_BOUNDS = [515, 665, 883, 820];
export const SPAWN_POINT = [597, 704];
export const CANDLE_POINT = [602, 704];
export const PHOTO_POINT = [651, 757];
export const TRAIL_POINT = [769, 760];
export const FOX_COURT = [809, 762];
export const PUZZLE_COURTS = { chimes: [625, 706], water: [678, 761], stars: [741, 762] };
export const LAMP_POINTS = {
  tutorial: [608, 704], 'river-1': [646, 700], 'river-2': [670, 703],
  'market-1': [627, 754], 'market-2': [719, 759], 'garden-1': [786, 756], shrine: [700, 705],
};

export const toCampus = ([x, z]) => [(x - 900) * .86, (z - 580) * .86];
export const toPlan = (x, z) => [x / .86 + 900, z / .86 + 580];
const [originX, originZ] = toCampus([710, 736]);

export function normalAt(x, z) {
  const a = (x - originX) * DISTRICT_SCALE, b = (originZ - z) * DISTRICT_SCALE;
  const length = Math.hypot(a, b, DISTRICT_RADIUS);
  return [a / length, b / length, DISTRICT_RADIUS / length];
}

export function campusAt(normal) {
  const scale = DISTRICT_RADIUS / (normal.z * DISTRICT_SCALE);
  return [originX + normal.x * scale, originZ - normal.y * scale];
}

export function mapAnchor(point) {
  const [x, y, z] = normalAt(...toCampus(point));
  const degrees = 180 / Math.PI;
  return { lat: Math.asin(y) * degrees, lon: Math.atan2(x, z) * degrees };
}

export const mapRadius = height => DISTRICT_RADIUS + (height - 5.7) * DISTRICT_SCALE;
