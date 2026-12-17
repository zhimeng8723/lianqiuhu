export function polygonBounds(polygon) {
  const xs = polygon.map(point => point[0]);
  const zs = polygon.map(point => point[1]);
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs) };
}

export function insidePolygon(x, z, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, az] = polygon[i];
    const [bx, bz] = polygon[j];
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) {
      inside = !inside;
    }
  }
  return inside;
}

export function insideArena(x, z, boundary) {
  return insidePolygon(x, z, boundary);
}

export function nearObjective(player, objective, radius) {
  return Math.abs(player.y - objective.y) < 1.6 && Math.hypot(player.x - objective.x, player.z - objective.z) <= radius;
}

export function surfaceAt(x, z, currentY = 0, terrain = null) {
  if (terrain && typeof terrain.surface === 'function') {
    const y = terrain.surface(x, z, currentY);
    if (y !== null && y !== undefined && Number.isFinite(y)) return y;
    return null;
  }
  return currentY;
}

export function collidesSolid(x, y, z, radius = 0.42, height = 1.72, terrain = null, boundary) {
  if (!insideArena(x, z, boundary)) return true;
  if (terrain?.cover && collidesCover(terrain.cover, x, y, z, radius, height)) return true;
  if (terrain && typeof terrain.buildingAt === 'function') {
    if (terrain.buildingAt(x, z, radius, y)) return true;
  }
  return false;
}

export function collidesCover(cover, x, y, z, radius, height) {
  return cover.some(({ min, max }) => y < max[1] && y + height > min[1] &&
    x + radius > min[0] && x - radius < max[0] && z + radius > min[2] && z - radius < max[2]);
}

// 分轴移动并贴合 G 区真实地面起伏与台阶
export function moveActor(actor, dx, dz, terrain = null, boundary, radius = 0.42) {
  const height = actor.crouch ? 1.28 : 1.72;
  if (dx) {
    const nx = actor.x + dx;
    const ny = surfaceAt(nx, actor.z, actor.y, terrain);
    if (ny !== null && ny > 0.2 && ny - actor.y <= 0.68 && !collidesSolid(nx, Math.max(actor.y, ny), actor.z, radius, height, terrain, boundary)) {
      actor.x = nx;
      if (actor.vy <= 0 && Math.abs(ny - actor.y) <= 0.68) actor.y = ny;
    }
  }
  if (dz) {
    const nz = actor.z + dz;
    const ny = surfaceAt(actor.x, nz, actor.y, terrain);
    if (ny !== null && ny > 0.2 && ny - actor.y <= 0.68 && !collidesSolid(actor.x, Math.max(actor.y, ny), nz, radius, height, terrain, boundary)) {
      actor.z = nz;
      if (actor.vy <= 0 && Math.abs(ny - actor.y) <= 0.68) actor.y = ny;
    }
  }
}

export function raycastCover(cover, origin, direction, maxDist, normal) {
  let hitDist = maxDist;
  for (const { min, max } of cover) {
    let entry = 0, exit = hitDist;
    let entryAxis = -1;
    for (let axis = 0; axis < 3; axis++) {
      const delta = direction[axis], start = origin[axis];
      if (Math.abs(delta) < 1e-8) {
        if (start < min[axis] || start > max[axis]) exit = -1;
      } else {
        const a = (min[axis] - start) / delta, b = (max[axis] - start) / delta;
        const axisEntry = Math.min(a, b);
        if (axisEntry >= entry) {
          entry = axisEntry;
          entryAxis = axis;
        }
        exit = Math.min(exit, Math.max(a, b));
      }
      if (entry > exit) break;
    }
    if (entry <= exit) {
      hitDist = entry;
      if (normal && entryAxis >= 0) {
        normal.fill(0);
        normal[entryAxis] = -Math.sign(direction[entryAxis]);
      }
    }
  }
  return hitDist;
}

export function raycastWalls(ox, oy, oz, dx, dy, dz, maxDist = 85, terrain = null, terrainRaycast = null, normal) {
  let hitDist = terrain?.cover?.length ? raycastCover(terrain.cover, [ox, oy, oz], [dx, dy, dz], maxDist, normal) : maxDist;

  // 2. 精确 3D 渲染网格射线（浏览器端）
  if (typeof terrainRaycast === 'function') {
    const meshNormal = normal && [0, 0, 0];
    const d3 = terrainRaycast(ox, oy, oz, dx, dy, dz, hitDist, meshNormal);
    if (d3 !== null && d3 < hitDist) {
      hitDist = d3;
      if (normal) [normal[0], normal[1], normal[2]] = meshNormal;
    }
    return hitDist;
  }

  // 3. 轻量步进地形/建筑检测（Node 端与 Bot 视线复用）
  if (terrain && typeof terrain.buildingAt === 'function') {
    const step = normal ? 0.15 : 0.75;
    for (let d = normal ? step : 0.6; d < hitDist; d += step) {
      const px = ox + dx * d;
      const py = oy + dy * d;
      const pz = oz + dz * d;
      if (terrain.buildingAt(px, pz, 0.22, py)) {
        normal?.fill(0);
        return d;
      }
      const ground = !normal && terrain.surface?.(px, pz, py);
      if (typeof ground === 'number' && py < ground) {
        return d;
      }
    }
  }
  return hitDist;
}

export function hasLineOfSight(ax, ay, az, bx, by, bz, terrain = null, terrainRaycast = null) {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const dist = Math.hypot(dx, dy, dz);
  if (dist < 0.05) return true;
  const wallDist = raycastWalls(ax, ay, az, dx / dist, dy / dist, dz / dist, dist, terrain, terrainRaycast);
  return wallDist >= dist - 0.3;
}

export function siteAt(x, y, z, sites) {
  for (const site of sites) {
    if (Math.hypot(x - site.x, z - site.z) <= site.radius && Math.abs(y - site.y) < 2.2) return site;
  }
  return null;
}
