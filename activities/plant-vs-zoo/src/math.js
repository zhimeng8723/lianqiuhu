export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const EYE_HEIGHT = 1.62;
export function muzzleFor(player) {
  return {
    x: player.x + Math.sin(player.yaw) * .48 - Math.cos(player.yaw) * .28,
    y: (player.y || 0) + EYE_HEIGHT - .2,
    z: player.z + Math.cos(player.yaw) * .48 + Math.sin(player.yaw) * .28
  };
}
export function direction(x, z) {
  const d = Math.hypot(x, z);
  return d > 1e-6 ? {
    x: x / d,
    z: z / d
  } : {
    x: 0,
    z: 0
  };
}
export function angleDelta(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}
export function seeded(seed = 2026) {
  return () => {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
// Earliest intersection of a swept point and a sphere, including initial overlap.
export function segmentSphere(a, b, c, radius) {
  const dx = b.x - a.x,
    dy = (b.y || 0) - (a.y || 0),
    dz = b.z - a.z;
  const ox = a.x - c.x,
    oy = (a.y || 0) - (c.y || 0),
    oz = a.z - c.z;
  const cc = ox * ox + oy * oy + oz * oz - radius * radius;
  if (cc <= 0) return 0;
  const aa = dx * dx + dy * dy + dz * dz;
  if (aa < 1e-10) return null;
  const bb = ox * dx + oy * dy + oz * dz;
  const disc = bb * bb - aa * cc;
  if (disc < 0) return null;
  const t = (-bb - Math.sqrt(disc)) / aa;
  return t >= 0 && t <= 1 ? t : null;
}
