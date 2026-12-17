import { Vector3 } from 'three';

// Budgets apply to scene pixels; the final canvas also respects display density.
export function renderProfile(quality, coarse) {
  if (quality === 'low') return { pixelBudget: 900000, shadowSize: 1024 };
  if (quality === 'standard') return { pixelBudget: 4600000, shadowSize: 2048 };
  return coarse
    ? { pixelBudget: 2100000, shadowSize: 1024 }
    : { pixelBudget: 8300000, shadowSize: 2048 };
}

export function renderResolution(width, height, dpr, pixelBudget, forceScale) {
  const density = Math.max(1, Math.min(dpr || 1, 2));
  const desired = forceScale || Math.max(1.5, density);
  const scale = Math.min(desired, Math.sqrt(pixelBudget / (width * height)));
  return {
    scale,
    outputScale: Math.min(density, scale),
    width: Math.max(2, Math.floor(width * scale)),
    height: Math.max(2, Math.floor(height * scale)),
  };
}

const sunOffset = new Vector3(-28, 42, 25);
const lightDirection = sunOffset.clone().normalize();
const lightRight = new Vector3().crossVectors(new Vector3(0, 1, 0), lightDirection).normalize();
const lightUp = new Vector3().crossVectors(lightDirection, lightRight);

// Move coverage in whole shadow texels, keeping scenery shadows fixed in world space.
export function positionSunShadow(sun, center) {
  const camera = sun.shadow.camera;
  const stepX = (camera.right - camera.left) / sun.shadow.mapSize.x;
  const stepY = (camera.top - camera.bottom) / sun.shadow.mapSize.y;
  const x = center.dot(lightRight), y = center.dot(lightUp);
  sun.target.position.copy(center)
    .addScaledVector(lightRight, Math.round(x / stepX) * stepX - x)
    .addScaledVector(lightUp, Math.round(y / stepY) * stepY - y);
  sun.position.copy(sun.target.position).add(sunOffset);
}

export function setShadowResolution(sun, size) {
  if (sun.shadow.mapSize.x === size && sun.shadow.mapSize.y === size) return;
  sun.shadow.mapSize.set(size, size);
  // Three allocates the map only once; a quality switch needs a fresh target.
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  sun.shadow.needsUpdate = true;
}

// A transported tangent keeps the local sun stable as we circle the planet.
export function positionPlanetSun(sun, center, normal, forward) {
  const right = new Vector3().crossVectors(normal, forward).normalize();
  const offset = normal.clone().multiplyScalar(42).addScaledVector(forward, 22).addScaledVector(right, -28);
  sun.target.position.copy(center); sun.position.copy(center).add(offset); sun.shadow.camera.up.copy(normal);
}
