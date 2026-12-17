import { hasLineOfSight, raycastWalls, surfaceAt } from './map.js';
import { FLASH, GRENADE, SMOKE } from './weapons.js';

export const SMOKE_RADIUS_M = 7.2;
export const FLASH_TICKS = 70;
const SMOKE_TICKS = 160;
const FUSE_TICKS = 24;
const GRAVITY_MPS2 = 20;
const FLOOR_CLEARANCE_M = 0.12;
const WALL_CLEARANCE_M = 0.1;
const PREVIEW_STEP_TICKS = 3;
export const THROW_PREVIEW_POINTS = FUSE_TICKS / PREVIEW_STEP_TICKS;

function launch(player, [dx, dy, dz], tick) {
  return {
    weaponId: player.weapon, ownerId: player.id,
    x: player.x, y: player.y + (player.crouch ? 1.18 : 1.56), z: player.z,
    vx: dx * 17, vy: 3 + dy * 16, vz: dz * 17,
    until: tick + FUSE_TICKS, smoking: false,
  };
}

export function throwUtility(world, player, direction) {
  world.throwables.push(launch(player, direction, world.tick));
}

export function previewThrow(player, direction, dt, terrain, terrainRaycast) {
  const t = launch(player, direction, 0);
  const points = [];
  for (let tick = 1; tick <= FUSE_TICKS; tick++) {
    advance(t, dt, terrain, terrainRaycast);
    if (t.stopped || tick % PREVIEW_STEP_TICKS === 0) points.push([t.x, t.y, t.z]);
    if (t.stopped) break;
  }
  return points;
}

export function stepThrowables(world, dt, terrainRaycast, hit) {
  for (const t of world.throwables) {
    if (t.smoking) continue;
    if (world.tick < t.until) {
      if (!t.stopped) advance(t, dt, world.terrain, terrainRaycast);
      continue;
    }

    world.events.push({ type: 'utility', weaponId: t.weaponId, x: t.x, y: t.y, z: t.z });
    if (t.weaponId === SMOKE) {
      t.smoking = true;
      t.until = world.tick + SMOKE_TICKS;
      continue;
    }

    const owner = world.players[t.ownerId];
    for (const player of world.players) {
      if (!player.alive) continue;
      const eyeY = player.y + (player.crouch ? 1.18 : 1.56);
      const distance = Math.hypot(t.x - player.x, t.y - eyeY, t.z - player.z);
      const radius = t.weaponId === GRENADE ? 5 : 12;
      if (distance >= radius ||
          !hasLineOfSight(t.x, t.y, t.z, player.x, eyeY, player.z, world.terrain, terrainRaycast)) continue;
      if (t.weaponId === GRENADE && player.team !== owner.team) {
        hit(owner, player, 80 * (1 - distance / radius));
      } else if (t.weaponId === FLASH) {
        const facing = (Math.sin(player.yaw) * (t.x - player.x) - Math.cos(player.yaw) * (t.z - player.z)) / Math.max(1, distance);
        const duration = FLASH_TICKS * (facing > 0.2 ? 1 : 0.3) * (1 - distance / radius);
        player.flashUntil = Math.max(player.flashUntil, world.tick + Math.ceil(duration));
      }
    }
  }
  world.throwables = world.throwables.filter(t => t.until > world.tick);
}

function advance(t, dt, terrain, terrainRaycast) {
  t.vy -= GRAVITY_MPS2 * dt;
  let remaining = dt;
  for (let contacts = 0; contacts < 3 && remaining > 0.001; contacts++) {
    const dx = t.vx * remaining, dy = t.vy * remaining, dz = t.vz * remaining;
    const distance = Math.hypot(dx, dy, dz);
    if (distance < 0.001) return;
    const normal = [0, 0, 0];
    const travel = raycastWalls(t.x, t.y, t.z, dx / distance, dy / distance, dz / distance,
      distance, terrain, terrainRaycast, normal);
    const wallFraction = travel < distance ? Math.max(0, travel - WALL_CLEARANCE_M) / distance : 1;
    const endY = t.y + dy * wallFraction;
    const floor = typeof terrain?.surface === 'function'
      ? surfaceAt(t.x + dx * wallFraction, t.z + dz * wallFraction, endY, terrain) : 0;
    const floorY = floor === null ? -Infinity : floor + FLOOR_CLEARANCE_M;
    const hitsFloor = dy < 0 && endY <= floorY;
    const fraction = hitsFloor ? Math.max(0, (floorY - t.y) / dy) : wallFraction;
    t.x += dx * fraction;
    t.y += dy * fraction;
    t.z += dz * fraction;
    if (hitsFloor) {
      t.y = floorY;
      normal[0] = normal[2] = 0;
      normal[1] = 1;
    } else if (wallFraction === 1) {
      return;
    } else if (!normal.some(Boolean)) {
      // 地形替身只提供距离时，沿主要来向反弹。
      if (Math.abs(dx) > Math.abs(dz)) normal[0] = -Math.sign(dx);
      else if (dz) normal[2] = -Math.sign(dz);
      else normal[1] = -Math.sign(dy);
    }

    const [nx, ny, nz] = normal;
    const dot = t.vx * nx + t.vy * ny + t.vz * nz;
    const floorBounce = ny > 0.65;
    const tangent = floorBounce ? 0.64 : 0.82;
    const restitution = floorBounce ? 0.36 : 0.54;
    t.vx = t.vx * tangent - (tangent + restitution) * dot * nx;
    t.vy = t.vy * tangent - (tangent + restitution) * dot * ny;
    t.vz = t.vz * tangent - (tangent + restitution) * dot * nz;
    if (floorBounce && t.vy < 1.45) {
      t.stopped = true;
      return;
    }
    remaining *= 1 - fraction;
  }
}

export function smokeObscures(throwables, from, to) {
  const dx = to.x - from.x, dz = to.z - from.z;
  const lengthSquared = dx * dx + dz * dz;
  return throwables.some(t => {
    if (!t.smoking) return false;
    const offset = lengthSquared ? ((t.x - from.x) * dx + (t.z - from.z) * dz) / lengthSquared : 0;
    const u = Math.max(0, Math.min(1, offset));
    return Math.hypot(t.x - from.x - dx * u, t.y - from.y - 1.2 - (to.y - from.y) * u,
      t.z - from.z - dz * u) < SMOKE_RADIUS_M;
  });
}
